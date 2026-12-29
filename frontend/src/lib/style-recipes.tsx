import { dynamic, type ComponentProps, type JSX, type ValidComponent } from "@solidjs/web"
import { createContext, createMemo, useContext, type Accessor, type Component } from "solid-js"
import { cn } from "tailwind-variants"
import { split } from "~/lib/props"

type Recipe<P extends object = Record<string, unknown>> = {
  (props?: P): Record<string, CallableFunction>
  variantKeys: ReadonlyArray<keyof P & string>
}

type SlotlessRecipe<P extends object = {}> = {
  (props?: P): string
  variantKeys?: ReadonlyArray<keyof P & string>
}

type PolymorphicProps<T extends ValidComponent, P = ComponentProps<T>> = {
  [K in keyof P]: P[K]
}

type Slot<R extends Recipe> = keyof ReturnType<R>
type SlotRecipe<R extends Recipe> = Record<Slot<R>, CallableFunction>
type VariantProps<R extends Recipe> = Parameters<R>[0]

export type ValidRootComponent<TTag extends ValidComponent, TComponentProps> = (
  props: ComponentProps<TTag> & TComponentProps,
) => JSX.Element

export const createStyleContext = <R extends Recipe>(recipe: R) => {
  const StyleContext = createContext<Accessor<SlotRecipe<R>> | null>(null)

  const withProvider = <T extends ValidComponent>(Component: T, slot?: string) => {
    // Resolve the wrapped component once
    const Comp: Component<any> = dynamic(() => Component, { static: true })

    const StyledComponent = (props: PolymorphicProps<T> & VariantProps<R>) => {
      const [componentProps, variantProps] = split(props, ["class", ...recipe.variantKeys])
      const styles = createMemo(() => recipe(variantProps) as SlotRecipe<R>)

      return (
        <StyleContext value={styles}>
          <Comp {...componentProps} class={cn(styles()?.[slot ?? ""]?.(), props.class)} />
        </StyleContext>
      )
    }
    return StyledComponent
  }

  const withContext = <T extends ValidComponent>(Component: T, slot?: string): T => {
    if (!slot) return Component
    const Comp: Component<any> = dynamic(() => Component, { static: true })
    const StyledComponent = (props: PolymorphicProps<T>) => {
      const styles = useContext(StyleContext)
      return <Comp {...props} class={cn(styles?.()?.[slot]?.(), props.class)} />
    }
    return StyledComponent as T
  }

  return {
    /** Wrap the root component with this function to provide his children with access to the component's variants. */
    withProvider,
    /** Wrap a component with this function to get access to the root component's variants. */
    withContext,
  }
}

/** Wrap a component to apply the styles of a recipe. */
export function withRecipe<T extends ValidComponent, P extends object>(
  Component: T,
  recipe: SlotlessRecipe<P>,
): ValidRootComponent<T, Omit<P, "class" | "className">>
export function withRecipe<T extends ValidComponent, P extends object>(
  Component: T,
  recipe: Recipe<P>,
  slot: string,
): ValidRootComponent<T, Omit<P, "class" | "className">>
export function withRecipe<T extends ValidComponent>(
  Component: T,
  recipe: Recipe<Record<string, unknown>> | SlotlessRecipe<Record<string, unknown>>,
  slot?: string,
): any {
  // Resolve the wrapped component once
  const Comp: Component<any> = dynamic(() => Component, { static: true })

  const StyledComponent = (props: PolymorphicProps<T> & Record<string, unknown>) => {
    const [componentProps, variantProps] = split(props, ["class", ...(recipe.variantKeys ?? [])])
    const styles = createMemo(() => {
      const result = recipe(variantProps) as Record<string, CallableFunction> | string
      return slot ? (result as Record<string, CallableFunction>)[slot]?.() : (result as string)
    })

    return <Comp {...componentProps} class={cn(styles(), props.class)} />
  }
  return StyledComponent
}

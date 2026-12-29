import { tv } from "tailwind-variants/lite"
import { withRecipe } from "~/lib/style-recipes"

export const button = tv({
  base: "text-xs inline-flex justify-center items-center gap-2 rounded-[10px] border outline-none font-medium transition-all focus-visible:ring",
  defaultVariants: { variant: "base", theme: "neutral", size: "md", shape: "rectangle" },
  variants: {
    variant: {
      base: "text-on-base bg-base-200/70 border-on-base/15 hover:bg-base-100/70 active:bg-base-100/60 hover:border-on-base/20 focus-visible:border-on-base/20 focus-visible:ring-on-base/10 [&:where(:disabled,[data-disabled])]:border-on-base/10! [&:where(:disabled,[data-disabled])]:bg-transparent! [&:where(:disabled,[data-disabled])]:text-on-base/50!",
      solid:
        "[&:where(:disabled,[data-disabled])]:bg-neutral/20! [&:where(:disabled,[data-disabled])]:text-on-base/50!",
      subtle:
        "[&:where(:disabled,[data-disabled])]:bg-neutral/5! [&:where(:disabled,[data-disabled])]:text-on-base/50!",
      ghost:
        "border-transparent bg-transparent text-on-base hover:bg-neutral/5 active:bg-neutral/3 focus-visible:border-on-base/20 focus-visible:ring-on-base/10 [&:where(:disabled,[data-disabled])]:bg-transparent! [&:where(:disabled,[data-disabled])]:text-on-base/50!",
      link: "border-transparent h-min! px-0!",
    },
    theme: {
      neutral: "",
      accent: "",
      error: "",
    },
    size: {
      sm: "h-8 px-2",
      md: "h-9 px-3",
      lg: "h-10 px-4",
    },
    shape: {
      rectangle: "",
      rounded: "rounded-full",
      square: "px-0! aspect-square",
      circle: "px-0! aspect-square rounded-full",
    },
  },
  compoundVariants: [
    // Solid
    {
      variant: "solid",
      theme: "neutral",
      class:
        "bg-neutral text-on-neutral border-base-200/10 hover:bg-neutral/90 active:bg-neutral/80 focus-visible:ring-on-base/20",
    },
    {
      variant: "solid",
      theme: "accent",
      class:
        "bg-accent border-on-accent/10 text-on-accent hover:bg-accent/90 active:bg-accent/80 focus-visible:ring-accent/20",
    },
    {
      variant: "solid",
      theme: "error",
      class:
        "bg-error border-on-error/10 text-on-error hover:bg-error/90 active:bg-error/80 focus-visible:ring-error/20",
    },
    // Subtle
    {
      variant: "subtle",
      theme: "neutral",
      class:
        "border-transparent bg-neutral/5 text-on-base hover:bg-neutral/7.5 active:bg-neutral/5 focus-visible:border-on-base/15 focus-visible:ring-on-base/10",
    },
    {
      variant: "subtle",
      theme: "accent",
      class:
        "border-transparent bg-accent/15 text-accent hover:bg-accent/20 active:bg-accent/15 focus-visible:border-accent/15 focus-visible:ring-accent/10",
    },
    {
      variant: "subtle",
      theme: "error",
      class:
        "border-transparent bg-error/15 text-error hover:bg-error/20 active:bg-error/15 focus-visible:border-error/15 focus-visible:ring-error/10",
    },
    // Link
    {
      variant: "link",
      theme: "neutral",
      class:
        "text-on-base hover:text-on-base/80 active:text-on-base/70 focus-visible:border-on-base/20 focus-visible:ring-on-base/10 [&:where(:disabled,[data-disabled])]:bg-transparent! [&:where(:disabled,[data-disabled])]:text-on-base/50!",
    },
    {
      variant: "link",
      theme: "accent",
      class:
        "text-accent hover:text-accent/80 active:text-accent/70 focus-visible:border-accent/20 focus-visible:ring-accent/10 [&:where(:disabled,[data-disabled])]:bg-transparent! [&:where(:disabled,[data-disabled])]:text-accent/50!",
    },
    {
      variant: "link",
      theme: "error",
      class:
        "text-error hover:text-error/80 active:text-error/70 focus-visible:border-error/20 focus-visible:ring-error/10 [&:where(:disabled,[data-disabled])]:bg-transparent! [&:where(:disabled,[data-disabled])]:text-error/50!",
    },
  ],
})

export const buttonGroup = () =>
  "flex *:not-first:rounded-l-none *:not-last:rounded-r-none *:not-first:border-l-0 *:not-last:border-r-0 *:not-last:relative *:not-last:after:[content:''] *:not-last:after:w-px *:not-last:after:h-6 *:not-last:after:bg-on-base/10 *:not-last:after:absolute-center-y *:not-last:after:right-0"

export const Button = Object.assign(withRecipe("button", button), {
  Group: withRecipe("div", buttonGroup),
})

import { tv } from "tailwind-variants/lite"
import { createStyleContext } from "~/lib/style-recipes"

export const panel = tv({
  defaultVariants: { variant: "base" },
  slots: {
    root: "flex flex-col rounded-xl border border-transparent overflow-hidden",
    item: "p-4 not-last:border-b border-transparent",
  },
  variants: {
    variant: {
      base: {
        root: "bg-base-200 border-on-base/20 dark:border-on-base/10",
        item: "border-on-base/20 dark:border-on-base/10",
      },
      outline: {
        root: "border-on-base/10",
        item: "border-on-base/10",
      },
      subtle: {
        root: "space-y-0.5",
        item: "bg-base-200 rounded-xs",
      },
    },
  },
})

const { withProvider, withContext } = createStyleContext(panel)

export const Panel = Object.assign(withProvider("div", "root"), {
  Item: withContext("div", "item"),
})

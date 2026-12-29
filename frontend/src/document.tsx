import { HydrationScript } from "@solidjs/web"
import type { ParentProps } from "solid-js"

export default function Document(props: ParentProps) {
  return (
    <html lang="en" class="h-screen overscroll-none">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>wails-solid-starter</title>
        <HydrationScript />
      </head>
      <body class="size-full bg-transparent">{props.children}</body>
    </html>
  )
}

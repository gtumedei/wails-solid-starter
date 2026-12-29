import { createMemo } from "solid-js"
import Counter from "~/components/counter"
import { CounterProvider } from "~/lib/counter-store"
import { AppService } from "~bindings"

export default function SecondaryWindow() {
  const userConfigDir = createMemo(async () => AppService.UserConfigDir())

  return (
    <div class="h-full flex flex-col pt-appbar p-6">
      <div
        class="absolute top-0 inset-x-0 h-appbar flex justify-center items-center z-9999"
        style="--wails-draggable:drag"
      >
        <p class="text-sm font-medium">Secondary Window</p>
      </div>
      <div class="flex flex-col items-center gap-6 m-auto">
        <CounterProvider>
          <Counter />
        </CounterProvider>
        <p class="text-center text-xs opacity-50">
          The counter is synchronized between the two app windows and persisted to
          <br />
          {userConfigDir()}
        </p>
      </div>
    </div>
  )
}

import { createAsync } from "@solidjs/router"
import Counter from "~/components/counter"
import { CounterProvider } from "~/lib/counter-store"
import { AppService } from "~bindings"

const SecondaryWindow = () => {
  const userConfigDir = createAsync(async () => AppService.UserConfigDir())

  return (
    <div class="h-full flex flex-col pt-13 p-6 dark:text-white">
      <div
        class="absolute top-0 inset-x-0 h-13 flex justify-center items-center z-9999"
        style="--wails-draggable:drag"
      >
        <p class="text-sm font-medium">Secondary Window</p>
      </div>
      <div class="flex flex-col items-center m-auto">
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

export default SecondaryWindow

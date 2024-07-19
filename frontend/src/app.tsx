import { createSignal } from "solid-js"
import { render } from "solid-js/web"
import TablerFlame from "~icons/tabler/flame"
import TablerHandFinger from "~icons/tabler/hand-finger"
import * as command from "~wailsjs/go/bindings/Command"

import "~/assets/styles/main.css"
import "~/assets/styles/tailwind.css"

const App = () => {
  const [workdir, setWorkdir] = createSignal("")

  const getPwd = async () => {
    const res = await command.Run("pwd")
    setWorkdir(res)
  }

  return (
    <div class="h-full flex flex-col pt-10 p-6 dark:text-white">
      <div
        class="absolute top-0 inset-x-0 h-10 flex justify-center items-center z-[9999]"
        style="--wails-draggable:drag"
      />
      <div class="flex flex-col items-center text-center m-auto">
        <div class="flex items-center mb-12">
          <span class="font-bold text-4xl">
            Wails + <span class="text-blue-400">Solid</span> =
          </span>{" "}
          <TablerFlame class="inline text-4xl text-red-500 dark:text-red-400" />
        </div>
        <button
          class="text-sm font-medium px-4 py-2 bg-blue-400 rounded-md shadow mb-6 focus:ring ring-blue-400/40 outline-none"
          onClick={getPwd}
        >
          Get current workdir <TablerHandFinger class="inline rotate-180" />
        </button>
        <div class="text-sm font-mono h-6">{workdir() ?? "-"}</div>
      </div>
    </div>
  )
}

render(() => <App />, document.getElementById("root") as HTMLElement)

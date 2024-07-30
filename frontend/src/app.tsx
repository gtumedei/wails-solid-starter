import { createEffect, createSignal } from "solid-js"
import { render } from "solid-js/web"
import TablerFlame from "~icons/tabler/flame"
import * as command from "~wailsjs/go/bindings/Command"
import * as dialog from "~wailsjs/go/bindings/Dialog"
import * as runtime from "~wailsjs/runtime"

import "~/assets/styles/main.css"
import "~/assets/styles/tailwind.css"

const App = () => {
  const [isRunning, setIsRunning] = createSignal(false)
  const [out, setOut] = createSignal("")

  const runPwd = async () => {
    const cmd = "pwd"
    setOut((v) => (v != "" ? `${v}\n\n---\n\n${cmd}`.trim() : cmd))
    const res = await command.Run(cmd)
    setOut((v) => `${v}\n${res}`.trim())
  }

  const runPing = async () => {
    const cmd = "ping -c 4 8.8.8.8"
    setOut((v) => (v != "" ? `${v}\n\n---\n\n${cmd}`.trim() : cmd))
    // Setup event listeners
    runtime.EventsOn("ping:output", (data) => {
      setOut((v) => `${v}\n${data.line}`.trim())
    })
    // Run command
    setIsRunning(true)
    await command.RunLongLived("ping", cmd)
    setIsRunning(false)
    // Cleanup event listeners
    runtime.EventsOff("ping:output")
  }

  let outputPre!: HTMLPreElement
  createEffect(() => {
    if (out() == "") return
    outputPre.scrollTop = outputPre.scrollHeight
  })

  const showDialog = async () => {
    setOut((v) => (v != "" ? `${v}\n\n---\n\nDialog`.trim() : "Dialog"))
    const res = await dialog.Message({
      Type: "question",
      Title: "wails-solid-starter",
      Message: "Do you like the Wails and Solid combo?",
      Buttons: ["Yes", "No"],
      DefaultButton: "Yes",
      CancelButton: "No",
    })
    setOut((v) => `${v}\n${res}`)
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
        <div class="flex gap-2">
          <button
            class="text-sm font-medium px-4 py-2 bg-blue-400 disabled:bg-neutral-400 dark:disabled:bg-neutral-600 rounded-md shadow mb-6 focus:ring ring-blue-400/40 outline-none"
            onClick={runPwd}
            disabled={isRunning()}
          >
            pwd
          </button>
          <button
            class="text-sm font-medium px-4 py-2 bg-blue-400 rounded-md shadow mb-6 focus:ring ring-blue-400/40 outline-none"
            onClick={runPing}
          >
            ping
          </button>
          <button
            class="text-sm font-medium px-4 py-2 bg-blue-400 rounded-md shadow mb-6 focus:ring ring-blue-400/40 outline-none"
            onClick={() => setOut("")}
          >
            Clear
          </button>
          <button
            class="text-sm font-medium px-4 py-2 bg-blue-400 rounded-md shadow mb-6 focus:ring ring-blue-400/40 outline-none"
            onClick={showDialog}
          >
            Dialog
          </button>
        </div>
        <div class="h-32 w-[32rem] bg-black/10 dark:bg-white/10 rounded-lg border border-black/10 dark:border-white/10 overflow-hidden">
          <pre ref={outputPre} class="max-h-full px-3 py-2 text-sm text-left overflow-auto">
            {out() != "" ? (
              out()
            ) : (
              <span class="text-black/50 dark:text-white/50">Command output will appear here</span>
            )}
          </pre>
        </div>
      </div>
    </div>
  )
}

render(() => <App />, document.getElementById("root") as HTMLElement)

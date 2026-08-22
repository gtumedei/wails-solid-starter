import { createAsync } from "@solidjs/router"
import { Events } from "@wailsio/runtime"
import { createEffect, createSignal } from "solid-js"
import Counter from "~/components/counter"
import { CounterProvider } from "~/lib/counter-store"
import { AppService, CommandService } from "~bindings"
import TablerFlame from "~icons/tabler/flame"

const MainWindow = () => {
  const [isRunning, setIsRunning] = createSignal(false)
  const [out, setOut] = createSignal("")

  const appendOutput = (value: string, separator = false) => {
    setOut((v) => {
      if (v == "") return value
      if (separator) return `${v}\n\n---\n\n${value}`.trim()
      return `${v}\n${value}`.trim()
    })
  }

  const appInfo = createAsync(async () => {
    const [os, homeDir, configDir, downloadsDir] = await Promise.all([
      AppService.OS(),
      AppService.UserHomeDir(),
      AppService.UserConfigDir(),
      AppService.UserDownloadsDir(),
    ])
    return { os, homeDir, configDir, downloadsDir }
  })

  const runPwd = async () => {
    const cmd = "pwd"
    appendOutput(cmd, true)
    const res = await CommandService.Run(cmd)
    appendOutput(res)
  }

  const runPing = async () => {
    const cmd = "ping -c 4 8.8.8.8"
    appendOutput(cmd, true)
    // Setup event listeners
    Events.On("ping:output", ({ data }) => {
      appendOutput(data.line)
    })
    // Run command
    setIsRunning(true)
    await CommandService.RunLongLived("ping", cmd)
    setIsRunning(false)
    // Cleanup event listeners
    Events.Off("ping:output")
  }

  let outputPre!: HTMLPreElement
  createEffect(() => {
    if (out() == "") return
    outputPre.scrollTop = outputPre.scrollHeight
  })

  const [time, setTime] = createSignal("")
  Events.On("time", (time) => setTime(time.data))

  Events.On("file-drop", (files) => appendOutput(files.data.join("\n"), true))

  return (
    <div class="h-full flex flex-col pt-13 p-6 dark:text-white">
      <div
        class="absolute top-0 inset-x-0 h-13 flex justify-center items-center z-9999"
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
            class="h-9 text-sm font-medium px-4 bg-blue-400 disabled:bg-neutral-400 dark:disabled:bg-neutral-600 rounded-md shadow mb-6 focus:ring ring-blue-400/40 outline-none"
            onClick={runPwd}
            disabled={isRunning()}
          >
            pwd
          </button>
          <button
            class="h-9 text-sm font-medium px-4 bg-blue-400 rounded-md shadow mb-6 focus:ring ring-blue-400/40 outline-none"
            onClick={runPing}
          >
            ping
          </button>
          <button
            class="h-9 text-sm font-medium px-4 bg-blue-400 rounded-md shadow mb-6 focus:ring ring-blue-400/40 outline-none"
            onClick={() => setOut("")}
          >
            Clear
          </button>
          <button
            class="h-9 text-sm font-medium px-4 bg-blue-400 rounded-md shadow mb-6 focus:ring ring-blue-400/40 outline-none"
            onClick={() => AppService.ShowSecondaryWindow()}
          >
            Secondary Window
          </button>
          <CounterProvider>
            <Counter />
          </CounterProvider>
        </div>
        <div
          class="h-64 w-lg bg-black/10 dark:bg-white/10 rounded-lg border border-black/10 dark:border-white/10 overflow-hidden [&.file-drop-target-active]:border-blue-400 transition-colors"
          data-file-drop-target
        >
          <pre ref={outputPre} class="h-full max-h-full px-3 py-2 text-sm text-left overflow-auto">
            {JSON.stringify(appInfo(), null, 2)}
            {"\n\n\n---\n\n"}
            {out() != "" ? (
              out()
            ) : (
              <span class="text-black/50 dark:text-white/50">Command output will appear here</span>
            )}
          </pre>
        </div>
        <div class="w-lg text-xs mt-1.5 opacity-50">
          <p>{time() || "-"}</p>
        </div>
      </div>
    </div>
  )
}

export default MainWindow

import { Events } from "@wailsio/runtime"
import { createEffect, createMemo, createSignal } from "solid-js"
import Counter from "~/components/counter"
import { Button } from "~/components/ui/button"
import { Panel } from "~/components/ui/panel"
import { CounterProvider } from "~/lib/counter-store"
import { AppService, CommandService } from "~bindings"
import LucideFlame from "~icons/lucide/flame"

export default function MainWindow() {
  const [isRunning, setIsRunning] = createSignal(false)
  const [out, setOut] = createSignal("")

  const appendOutput = (value: string, separator = false) => {
    setOut((v) => {
      if (v == "") return value
      if (separator) return `${v}\n\n---\n\n${value}`.trim()
      return `${v}\n${value}`.trim()
    })
  }

  const appInfo = createMemo(async () => {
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
  createEffect(out, (out) => {
    if (out == "") return
    outputPre.scrollTop = outputPre.scrollHeight
  })

  const [time, setTime] = createSignal("")
  Events.On("time", (time) => setTime(time.data))

  Events.On("file-drop", (files) => appendOutput(files.data?.join("\n") ?? "", true))

  return (
    <div class="h-full flex flex-col pt-appbar p-6">
      <div
        class="absolute top-0 inset-x-0 h-appbar flex justify-center items-center z-9999"
        style="--wails-draggable:drag"
      />
      <div class="flex flex-col items-center text-center m-auto">
        <div class="flex items-center mb-12">
          <span class="font-bold text-4xl">
            Wails + <span class="text-accent">Solid</span> =
          </span>{" "}
          <LucideFlame class="inline text-4xl text-red-500 dark:text-red-400" />
        </div>
        <Panel>
          <Panel.Item class="flex gap-2">
            <Button onClick={runPwd} disabled={isRunning()}>
              pwd
            </Button>
            <Button onClick={runPing}>ping</Button>
            <Button onClick={() => setOut("")}>Clear</Button>
            <Button class="mr-auto" onClick={() => AppService.ShowSecondaryWindow()}>
              Secondary Window
            </Button>
            <CounterProvider>
              <Counter />
            </CounterProvider>
          </Panel.Item>
          <Panel.Item class="h-64 w-lg p-0 overflow-hidden [&.file-drop-target-active]:border-accent transition-colors">
            <pre ref={outputPre} class="h-full max-h-full p-4 text-sm text-left overflow-auto">
              {JSON.stringify(appInfo(), null, 2)}
              {"\n\n\n---\n\n"}
              {out() != "" ? (
                out()
              ) : (
                <span class="text-black/50 dark:text-white/50">
                  Command output will appear here
                </span>
              )}
            </pre>
          </Panel.Item>
        </Panel>
        <div class="w-lg text-xs mt-1.5 opacity-50">
          <p>{time() || "-"}</p>
        </div>
      </div>
    </div>
  )
}

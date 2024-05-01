import { render } from "solid-js/web"
import { Button } from "~/components/ui/button"
import { Input } from "~/components/ui/input"
import TablerFlame from "~icons/tabler/flame"
import TablerHandFinger from "~icons/tabler/hand-finger"

import "@park-ui/tailwind-plugin/preset.css"
import "~/assets/styles/main.css"
import "~/assets/styles/tailwind.css"

const App = () => {
  let input!: HTMLInputElement

  const greet = () => {
    console.log(`Hello, ${input.value}`)
  }

  return (
    <div class="h-full flex flex-col pt-10 p-6">
      <div
        class="absolute top-0 inset-x-0 h-10 flex justify-center items-center z-[9999]"
        style="--wails-draggable:drag"
      />
      <div class="flex flex-col items-center text-center m-auto">
        <div class="flex items-center mb-12">
          <span class="font-bold text-4xl">
            Wails + <span class="text-[--colors-my-accent-10]">Solid</span> =
          </span>{" "}
          <TablerFlame class="inline text-4xl text-red-500 dark:text-red-400" />
        </div>
        <div class="flex flex-col items-start">
          <label class="text-sm font-medium mb-2">
            Please enter your name below <TablerHandFinger class="inline rotate-180" />
          </label>
          <div class="flex text-left gap-2">
            <Input ref={input} type="text" class="min-w-64" />
            <Button onClick={greet}>Greet</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

render(() => <App />, document.getElementById("root") as HTMLElement)

import { render } from "solid-js/web"
import TablerRocket from "~icons/tabler/rocket"

import "@park-ui/tailwind-plugin/preset.css"
import "~/assets/styles/main.css"
import "~/assets/styles/tailwind.css"
import { Button } from "~/components/ui/button"
import { Input } from "~/components/ui/input"

const App = () => {
  const greet = () => console.log("hello")

  return (
    <div class="h-full flex flex-col pt-10 p-6">
      <div
        class="absolute top-0 inset-x-0 h-10 flex justify-center items-center z-[9999]"
        style="--wails-draggable:drag"
      />
      <TablerRocket />
      <div class="result" id="result">
        Please enter your name below 👇
      </div>
      <div class="input-box" id="input">
        <Input type="text" />
        <Button onClick={greet}>Greet</Button>
      </div>
    </div>
  )
}

render(() => <App />, document.getElementById("root") as HTMLElement)

import { render } from "solid-js/web"

import "~/assets/styles/tailwind.css"
import "~/assets/styles/main.css"

const App = () => {
  const greet = () => console.log("hello")

  return (
    <div class="h-full flex flex-col pt-10">
      <div
        class="absolute top-0 inset-x-0 h-10 flex justify-center items-center z-[9999]"
        style="--wails-draggable:drag"
      />
      <div class="result" id="result">
        Please enter your name below 👇
      </div>
      <div class="input-box" id="input">
        <input class="input" id="name" type="text" autocomplete="off" />
        <button class="btn" onClick={greet}>
          Greet
        </button>
      </div>
    </div>
  )
}

render(() => <App />, document.getElementById("root") as HTMLElement)

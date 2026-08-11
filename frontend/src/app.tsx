import { HashRouter, Route } from "@solidjs/router"
import { render } from "solid-js/web"
import MainWindow from "~/windows/main-window"
import SecondaryWindow from "~/windows/secondary-window"

import "~/assets/global.css"

const Routes = () => {
  return (
    <HashRouter>
      <Route path="/" component={MainWindow} />
      <Route path="/secondary" component={SecondaryWindow} />
    </HashRouter>
  )
}

render(() => <Routes />, document.getElementById("root") as HTMLElement)

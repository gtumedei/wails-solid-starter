import { Route, Router } from "@solidjs/router"
import { render } from "solid-js/web"
import MainWindow from "~/windows/main-window"
import SecondaryWindow from "~/windows/secondary-window"

import "~/assets/global.css"

const Routes = () => {
  return (
    <Router>
      <Route path="/" component={MainWindow} />
      <Route path="/secondary" component={SecondaryWindow} />
    </Router>
  )
}

render(() => <Routes />, document.getElementById("root") as HTMLElement)

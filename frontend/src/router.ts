import { createRouter, hashHistory } from "@solidjs/router"
import MainWindow from "~/windows/main-window"
import SecondaryWindow from "~/windows/secondary-window"

export const Router = createRouter({
  history: hashHistory(),
  routes: [
    { path: "/", component: MainWindow },
    { path: "/secondary", component: SecondaryWindow },
  ],
})

export const { paths } = Router

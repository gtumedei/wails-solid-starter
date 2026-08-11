import { createStore } from "solid-js/store"
import { create } from "~/lib/context"
import fileStore, { withSideEffect } from "~/lib/file-store"

const COUNTER_STORE = "counter"

export const [CounterProvider, useCounter] = create(() => {
  const defaults = { count: 0 }
  const [store, _setStore] = createStore(defaults)
  const setStore = withSideEffect(_setStore, () => fileStore.write(COUNTER_STORE, store))

  const count = () => store.count
  const increment = () => setStore("count", (v) => v + 1)
  const decrement = () => setStore("count", (v) => v - 1)

  const init = async () => {
    _setStore(await fileStore.init(COUNTER_STORE, defaults))
    fileStore.onStoreUpdate(COUNTER_STORE, (content) => _setStore(JSON.parse(content)))
  }
  init()

  return { count, increment, decrement }
})

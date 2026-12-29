// TODO: this can probably be improved with Solid v2

import { createStore } from "solid-js"
import { create } from "~/lib/context"
import fileStore, { withSideEffect } from "~/lib/file-store"

const COUNTER_STORE = "counter"

export const [CounterProvider, useCounter] = create(() => {
  const defaults = { count: 0 }
  const [store, _setStore] = createStore(async () => {
    return await fileStore.init(COUNTER_STORE, defaults)
  })
  const setStore = withSideEffect(_setStore, () => fileStore.write(COUNTER_STORE, store))

  const count = () => store.count
  const increment = () =>
    setStore((draft) => {
      draft.count++
    })
  const decrement = () =>
    setStore((draft) => {
      draft.count--
    })

  fileStore.onStoreUpdate(COUNTER_STORE, (content) => _setStore(() => JSON.parse(content)))

  return { count, increment, decrement }
})

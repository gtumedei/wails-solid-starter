import { Events } from "@wailsio/runtime"
import { snapshot } from "solid-js"
import { FileStoreService } from "~bindings"

// Used to avoid a write-update-write loop
const ORIGIN = crypto.randomUUID()

const init = async <T>(name: string, defaultValue: T) => {
  await FileStoreService.Create(name, JSON.stringify(defaultValue, null, 2))
  return await read<T>(name)
}

const read = async <T>(name: string) => JSON.parse(await FileStoreService.Read(name)) as T

const write = async <T>(name: string, value: T) =>
  await FileStoreService.Write(name, JSON.stringify(snapshot(value), null, 2), ORIGIN)

const readKey = async <T>(name: string, key: string) =>
  JSON.parse(await FileStoreService.ReadKey(name, key)) as T

const writeKey = async <T>(name: string, key: string, value: T) =>
  await FileStoreService.WriteKey(name, key, JSON.stringify(snapshot(value)), ORIGIN)

const onStoreUpdate = (name: string, cb: (content: string) => void) =>
  Events.On(`filestore:store:${name}`, (e) => {
    const payload = e.data as { content: string; origin: string }
    if (payload.origin === ORIGIN) return // it's our own write, already applied
    cb(payload.content)
  })

const onKeyUpdate = (name: string, key: string, cb: (value: string) => void) =>
  Events.On(`filestore:key:${name}:${key}`, (e) => {
    const payload = e.data as { value: string; origin: string }
    // Discard the update if the origin matches the current client
    if (payload.origin === ORIGIN) return
    cb(payload.value)
  })

export const withSideEffect = <T extends (...args: any[]) => any>(fn: T, effect: () => void) =>
  ((...args: Parameters<T>): ReturnType<T> => {
    const ret = fn(...args)
    effect()
    return ret
  }) as T

const fileStore = { init, read, write, readKey, writeKey, onStoreUpdate, onKeyUpdate }
export default fileStore

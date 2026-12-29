import { omit } from "solid-js"

type KeyGroup<T> = readonly (keyof T)[]

/** The rest first, followed by one `Pick` per key group (in order). */
export type Split<T, G extends readonly KeyGroup<T>[]> = [
  Omit<T, G[number][number]>,
  ...{ [I in keyof G]: Pick<T, Extract<G[I], KeyGroup<T>>[number]> },
]

export function split<T extends object, const G extends readonly KeyGroup<T>[]>(
  props: T,
  ...groups: G
): Split<T, G> {
  const picked = groups.map((keys) => pick(props, keys))
  const rest = omit(props, ...(groups.flat() as (keyof T)[]))
  return [rest, ...picked] as unknown as Split<T, G>
}

function pick<T extends object>(props: T, keys: readonly PropertyKey[]): object {
  const allowed = new Set<PropertyKey>(keys)
  const has = (k: PropertyKey) => allowed.has(k) && k in props
  return new Proxy(
    {},
    {
      get: (_, k) => (allowed.has(k) ? (props as any)[k] : undefined),
      has: (_, k) => has(k),
      ownKeys: () => Reflect.ownKeys(props).filter((k) => allowed.has(k)),
      getOwnPropertyDescriptor: (_, k) =>
        has(k) ? { enumerable: true, configurable: true, get: () => (props as any)[k] } : undefined,
    },
  )
}

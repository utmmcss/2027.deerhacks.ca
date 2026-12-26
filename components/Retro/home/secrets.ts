import { useSyncExternalStore } from 'react'

// The hidden commands found on this device, for the Recycle Bin. Kept as a JSON list of names.
const KEY = 'deerhacks-secret-commands'
const listeners = new Set<() => void>()
/** Used when the browser blocks storage; it then lasts until the page is reloaded. */
let memory = '[]'

const read = () => {
  try {
    return window.localStorage.getItem(KEY) ?? memory
  } catch {
    return memory
  }
}

const parse = (raw: string): string[] => {
  try {
    const list: unknown = JSON.parse(raw)
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

export const rememberSecrets = (names: string[]) => {
  const found = parse(read())
  const added = names.filter((n) => !found.includes(n))
  if (!added.length) return
  memory = JSON.stringify([...found, ...added])
  try {
    window.localStorage.setItem(KEY, memory)
  } catch {
    // Storage is blocked or full.
  }
  listeners.forEach((notify) => notify())
}

const subscribe = (notify: () => void) => {
  listeners.add(notify)
  // Another tab found one.
  window.addEventListener('storage', notify)
  return () => {
    listeners.delete(notify)
    window.removeEventListener('storage', notify)
  }
}

/** Names of the commands and variations found so far, oldest first. */
export const useFoundSecrets = () => parse(useSyncExternalStore(subscribe, read, () => '[]'))

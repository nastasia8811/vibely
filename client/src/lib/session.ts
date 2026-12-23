import { useSyncExternalStore } from 'react'

const KEY = 'vibely.token'
const listeners = new Set<() => void>()

export const getToken = () => localStorage.getItem(KEY)

export function setToken(token: string | null) {
  if (token) localStorage.setItem(KEY, token)
  else localStorage.removeItem(KEY)
  listeners.forEach(notify => notify())
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  window.addEventListener('storage', notify)
  return () => {
    listeners.delete(notify)
    window.removeEventListener('storage', notify)
  }
}

export const useToken = () => useSyncExternalStore(subscribe, getToken, () => undefined)

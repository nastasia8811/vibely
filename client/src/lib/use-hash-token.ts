import { useSyncExternalStore } from 'react'

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}

const readToken = () => new URLSearchParams(window.location.hash.slice(1)).get('token')

export const useHashToken = () => useSyncExternalStore(subscribe, readToken, () => undefined)

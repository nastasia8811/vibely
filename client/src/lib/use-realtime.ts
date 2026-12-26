import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useEffectEvent } from 'react'
import { io } from 'socket.io-client'
import type { Socket } from 'socket.io-client'
import type { ServerEvents } from '@vibely/shared'
import { API_URL } from './api'
import { MESSAGES_KEY } from './messages'
import { useAddToFeed } from './posts'

export function useRealtime(token: string | null | undefined) {
  const queryClient = useQueryClient()
  const addToFeed = useAddToFeed()

  const onPost = useEffectEvent(addToFeed)
  const onMessage = useEffectEvent(() => queryClient.invalidateQueries({ queryKey: MESSAGES_KEY }))
  const onReconnect = useEffectEvent(() => queryClient.invalidateQueries())

  useEffect(() => {
    if (!token) return

    const socket: Socket<ServerEvents> = io(API_URL, {
      transports: ['websocket'],
      auth: { token },
    })
    socket.on('post:new', post => onPost(post))
    socket.on('message:new', () => onMessage())
    socket.io.on('reconnect', () => onReconnect())

    return () => {
      socket.disconnect()
    }
  }, [token])
}

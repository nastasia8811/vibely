import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ConversationView, MessageView, Page, SendMessageInput } from '@vibely/shared'
import { api } from './api'

export const MESSAGES_KEY = ['messages']
const LIST_KEY = [...MESSAGES_KEY, 'list']

export const useConversations = () =>
  useQuery({ queryKey: LIST_KEY, queryFn: () => api<ConversationView[]>('/messages') })

export const useConversation = (username: string) =>
  useInfiniteQuery({
    queryKey: [...MESSAGES_KEY, 'with', username],
    queryFn: ({ pageParam }) => {
      const query = pageParam ? `?${new URLSearchParams({ cursor: pageParam })}` : ''
      return api<Page<MessageView>>(`/messages/${username}${query}`)
    },
    initialPageParam: null as string | null,
    getNextPageParam: lastPage => lastPage.nextCursor,
  })

export function useSendMessage(username: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: SendMessageInput) =>
      api<MessageView>(`/messages/${username}`, 'POST', input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MESSAGES_KEY }),
  })
}

export function useMarkAsRead(username: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => api(`/messages/${username}/read`, 'POST'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: LIST_KEY }),
  })
}

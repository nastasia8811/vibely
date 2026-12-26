import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { UpdateProfileInput, UserPreview, UserProfile } from '@vibely/shared'
import { api } from './api'

export type ProfileImage = 'avatar' | 'header'

export const updateProfile = (input: UpdateProfileInput) => api('/users/me', 'PATCH', input)

export const useProfile = (username: string) =>
  useQuery({
    queryKey: ['users', 'profile', username],
    queryFn: () => api<UserProfile>(`/users/${username}`),
  })

export const useUserSearch = (search: string) =>
  useQuery({
    queryKey: ['users', 'search', search],
    queryFn: () => api<UserPreview[]>(`/users?${new URLSearchParams({ search })}`),
  })

export const useFollowing = () =>
  useQuery({
    queryKey: ['users', 'following'],
    queryFn: () => api<UserPreview[]>('/users/me/following'),
  })

export function useToggleFollow(username: string, isFollowing: boolean) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => api(`/users/${username}/follow`, isFollowing ? 'DELETE' : 'PUT'),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        queryClient.invalidateQueries({ queryKey: ['posts', 'feed'] }),
      ]),
  })
}

export function useUpdateImage(image: ProfileImage) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData()
      form.set('image', file)
      return api(`/users/me/${image}`, 'PUT', form)
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

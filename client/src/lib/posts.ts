import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { InfiniteData, QueryKey } from '@tanstack/react-query'
import type { Page, PostView } from '@vibely/shared'
import { api } from './api'

type PostPages = InfiniteData<Page<PostView>, string | null>

const FEED_KEY = ['posts', 'feed']
const FAVORITES_KEY = ['posts', 'favorites']

function usePosts(queryKey: QueryKey, path: string, params?: Record<string, string>) {
  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => {
      const query = new URLSearchParams(params)
      if (pageParam) query.set('cursor', pageParam)
      return api<Page<PostView>>(`${path}?${query}`)
    },
    initialPageParam: null as string | null,
    getNextPageParam: lastPage => lastPage.nextCursor,
  })
}

export const useFeed = () => usePosts(FEED_KEY, '/posts/feed')
export const useFavorites = () => usePosts(FAVORITES_KEY, '/posts/favorites')
export const useUserPosts = (username: string) =>
  usePosts(['posts', 'user', username], `/users/${username}/posts`)
export const usePostSearch = (search: string) =>
  usePosts(['posts', 'search', search], '/posts', { search })

export function useAddToFeed() {
  const queryClient = useQueryClient()

  return (post: PostView) =>
    queryClient.setQueryData<PostPages>(FEED_KEY, data => {
      const isKnown = data?.pages.some(page => page.items.some(item => item.id === post.id))
      if (!data || isKnown) return data

      const [first, ...rest] = data.pages
      return { ...data, pages: [{ ...first, items: [post, ...first.items] }, ...rest] }
    })
}

export function useCreatePost() {
  const queryClient = useQueryClient()
  const addToFeed = useAddToFeed()

  return useMutation({
    mutationFn: (form: FormData) => api<PostView>('/posts', 'POST', form),
    onSuccess: post => {
      addToFeed(post)
      return queryClient.invalidateQueries({ queryKey: ['posts', 'user', post.author.username] })
    },
  })
}

export function useDeletePost(id: string) {
  const updatePosts = useUpdatePosts()

  return useMutation({
    mutationFn: () => api(`/posts/${id}`, 'DELETE'),
    onSuccess: () => updatePosts(posts => posts.filter(post => post.id !== id)),
  })
}

export function useToggleLike({ id, isLiked }: PostView) {
  const queryClient = useQueryClient()
  const updatePosts = useUpdatePosts()

  const setLiked = (liked: boolean) =>
    updatePosts(posts =>
      posts.map(post =>
        post.id === id
          ? { ...post, isLiked: liked, likesCount: post.likesCount + (liked ? 1 : -1) }
          : post
      )
    )

  return useMutation({
    mutationFn: () => api(`/posts/${id}/like`, isLiked ? 'DELETE' : 'PUT'),
    onMutate: () => setLiked(!isLiked),
    onError: () => setLiked(isLiked),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: FAVORITES_KEY }),
  })
}

function useUpdatePosts() {
  const queryClient = useQueryClient()

  return (update: (posts: PostView[]) => PostView[]) => {
    queryClient.setQueriesData<PostPages>(
      { queryKey: ['posts'] },
      data =>
        data && {
          ...data,
          pages: data.pages.map(page => ({ ...page, items: update(page.items) })),
        }
    )
  }
}

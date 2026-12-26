import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { InfiniteData } from '@tanstack/react-query'
import type { CreatePostInput, Page, PostView } from '@vibely/shared'
import { api } from './api'

type Feed = InfiniteData<Page<PostView>, string | null>

const FEED_KEY = ['feed']

export function useFeed() {
  return useInfiniteQuery({
    queryKey: FEED_KEY,
    queryFn: ({ pageParam }) => {
      const query = pageParam ? `?cursor=${encodeURIComponent(pageParam)}` : ''
      return api<Page<PostView>>(`/posts/feed${query}`)
    },
    initialPageParam: null as string | null,
    getNextPageParam: lastPage => lastPage.nextCursor,
  })
}

export function useCreatePost() {
  const updateFeed = useUpdateFeed()
  return useMutation({
    mutationFn: (input: CreatePostInput) => api<PostView>('/posts', 'POST', input),
    onSuccess: post => updateFeed((items, index) => (index === 0 ? [post, ...items] : items)),
  })
}

export function useDeletePost(id: string) {
  const updateFeed = useUpdateFeed()
  return useMutation({
    mutationFn: () => api(`/posts/${id}`, 'DELETE'),
    onSuccess: () => updateFeed(items => items.filter(post => post.id !== id)),
  })
}

function useUpdateFeed() {
  const queryClient = useQueryClient()

  return (update: (items: PostView[], pageIndex: number) => PostView[]) =>
    queryClient.setQueryData<Feed>(
      FEED_KEY,
      feed =>
        feed && {
          ...feed,
          pages: feed.pages.map((page, index) => ({ ...page, items: update(page.items, index) })),
        }
    )
}

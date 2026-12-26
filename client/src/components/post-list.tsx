'use client'

import { AnimatePresence, motion } from 'motion/react'
import type { useFeed } from '@/lib/posts'
import { LoadError } from './load-error'
import { PostCard } from './post-card'

interface PostListProps {
  query: ReturnType<typeof useFeed>
  emptyText: string
}

export function PostList({ query, emptyText }: PostListProps) {
  const { data, error, isPending, isFetchingNextPage, hasNextPage, fetchNextPage, refetch } = query

  if (isPending) return <p role='status'>Loading posts</p>
  if (!data) return <LoadError error={error} retry={() => void refetch()} />

  const posts = data.pages.flatMap(page => page.items)
  if (!posts.length) return <p className='text-muted'>{emptyText}</p>

  return (
    <>
      <ul>
        <AnimatePresence initial={false}>
          {posts.map(post => (
            <motion.li
              key={post.id}
              layout='position'
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.3 }}
            >
              <PostCard post={post} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {hasNextPage && (
        <motion.p
          key={data.pages.length}
          role='status'
          onViewportEnter={() => fetchNextPage()}
          viewport={{ margin: '200px' }}
          className='h-16 py-5 text-center text-muted'
        >
          {isFetchingNextPage && 'Loading more'}
        </motion.p>
      )}
    </>
  )
}

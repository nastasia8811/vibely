'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useFeed } from '@/lib/posts'
import { FormError } from './auth-page'
import { Button } from './button'
import { PostCard } from './post-card'

export function PostFeed() {
  const { data, error, isPending, isFetchingNextPage, hasNextPage, fetchNextPage, refetch } =
    useFeed()

  if (isPending) return <p role='status'>Loading posts</p>

  if (!data) {
    return (
      <div className='flex flex-col items-start gap-4'>
        <FormError error={error} />
        <Button onClick={() => refetch()}>Try again</Button>
      </div>
    )
  }

  const posts = data.pages.flatMap(page => page.items)
  if (!posts.length) return <p className='text-muted'>No posts yet. Write the first one.</p>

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

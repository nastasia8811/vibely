'use client'

import { PageTitle } from '@/components/page-title'
import { PostComposer } from '@/components/post-composer'
import { PostList } from '@/components/post-list'
import { useFeed } from '@/lib/posts'

export default function FeedPage() {
  return (
    <div className='flex flex-col gap-4'>
      <PageTitle>Feed</PageTitle>
      <PostComposer />
      <PostList
        query={useFeed()}
        emptyText='No posts yet. Write the first one, or search for people to follow.'
      />
    </div>
  )
}

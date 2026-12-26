'use client'

import { PageTitle } from '@/components/page-title'
import { PostList } from '@/components/post-list'
import { useFavorites } from '@/lib/posts'

export default function FavoritesPage() {
  return (
    <div className='flex flex-col gap-4'>
      <PageTitle>Favorites</PageTitle>
      <PostList
        query={useFavorites()}
        emptyText='Nothing here yet. Press the heart under a post to keep it.'
      />
    </div>
  )
}

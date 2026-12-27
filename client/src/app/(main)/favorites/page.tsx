'use client'

import { useRouter } from 'next/navigation'
import { PageTitle } from '@/components/page-title'
import { PostComposer } from '@/components/post-composer'
import { PostList } from '@/components/post-list'
import { useFavorites } from '@/lib/posts'

export default function FavoritesPage() {
  const router = useRouter()

  return (
    <div className='flex flex-col gap-4'>
      <PageTitle>Favorites</PageTitle>
      <PostComposer onPosted={() => router.push('/')} />
      <PostList
        query={useFavorites()}
        emptyText='Nothing here yet. Press the heart under a post to keep it.'
      />
    </div>
  )
}

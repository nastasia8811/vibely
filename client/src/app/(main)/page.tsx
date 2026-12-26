import { PostComposer } from '@/components/post-composer'
import { PostFeed } from '@/components/post-feed'

export default function FeedPage() {
  return (
    <div className='flex flex-col gap-4'>
      <h1 className='font-display text-2xl font-semibold'>Feed</h1>
      <PostComposer />
      <PostFeed />
    </div>
  )
}

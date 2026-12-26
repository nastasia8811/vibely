import type { PostView } from '@vibely/shared'
import { motion } from 'motion/react'
import { useToggleLike } from '@/lib/posts'

export function LikeButton({ post }: { post: PostView }) {
  const { isLiked, likesCount } = post
  const toggleLike = useToggleLike(post)

  return (
    <motion.button
      onClick={() => toggleLike.mutate()}
      disabled={toggleLike.isPending}
      whileTap={{ scale: 0.85 }}
      aria-label='Add to favorites'
      aria-pressed={isLiked}
      className={`flex items-center gap-1.5 hover:text-berry ${isLiked ? 'text-berry' : ''}`}
    >
      <svg
        viewBox='0 0 24 24'
        aria-hidden
        className='size-5'
        fill={isLiked ? 'currentColor' : 'none'}
        stroke='currentColor'
        strokeWidth={2}
        strokeLinejoin='round'
      >
        <path d='M12 20.5 4.2 12.6a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1Z' />
      </svg>
      {likesCount > 0 && likesCount}
    </motion.button>
  )
}

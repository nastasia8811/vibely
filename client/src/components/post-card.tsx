'use client'

import Image from 'next/image'
import type { PostView } from '@vibely/shared'
import { useMe } from '@/lib/auth'
import { formatDate } from '@/lib/format-date'
import { useDeletePost } from '@/lib/posts'
import { FormError } from './auth-page'
import { Avatar } from './avatar'

export function PostCard({ post }: { post: PostView }) {
  const { id, text, imageUrl, createdAt, author } = post
  const { data: me } = useMe()
  const deletePost = useDeletePost(id)

  function handleDelete() {
    if (window.confirm('Delete this post?')) deletePost.mutate()
  }

  return (
    <article className='flex gap-3 border-b border-line py-5'>
      <Avatar name={author.displayName} />
      <div className='min-w-0 flex-1'>
        <header className='flex flex-wrap items-baseline gap-x-2'>
          <span className='font-semibold'>{author.displayName}</span>
          <span className='text-muted'>@{author.username}</span>
          <time
            dateTime={createdAt}
            title={new Date(createdAt).toLocaleString('en')}
            className='ml-auto text-sm text-muted'
          >
            {formatDate(createdAt)}
          </time>
        </header>
        <p className='mt-1 wrap-anywhere whitespace-pre-wrap'>{text}</p>
        {imageUrl && (
          <Image
            src={imageUrl}
            alt=''
            width={1200}
            height={800}
            sizes='(max-width: 672px) 100vw, 600px'
            className='mt-3 h-auto max-h-120 w-full rounded-2xl bg-mist object-cover'
          />
        )}
        {me?.id === author.id && (
          <button
            onClick={handleDelete}
            disabled={deletePost.isPending}
            className='mt-2 text-sm text-muted hover:text-berry hover:underline'
          >
            Delete
          </button>
        )}
        <FormError error={deletePost.error} />
      </div>
    </article>
  )
}

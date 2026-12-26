'use client'

import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { useCreatePost } from '@/lib/posts'
import { FormError } from './auth-page'
import { Button } from './button'

const MAX_LENGTH = 280

export function PostComposer() {
  const [text, setText] = useState('')
  const createPost = useCreatePost()
  const left = MAX_LENGTH - text.trim().length
  const canPost = left >= 0 && left < MAX_LENGTH

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (canPost) createPost.mutate({ text }, { onSuccess: () => setText('') })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className='rounded-2xl bg-mist p-4 focus-within:ring-2 focus-within:ring-aqua'
    >
      <textarea
        value={text}
        onChange={event => setText(event.target.value)}
        aria-label='New post'
        placeholder='What is going on?'
        rows={3}
        className='field-sizing-content min-h-20 w-full resize-none bg-transparent text-lg placeholder:text-muted focus-visible:outline-0'
      />
      <FormError error={createPost.error} />
      <div className='mt-2 flex items-center justify-end gap-4'>
        <span className={left < 0 ? 'font-semibold text-berry' : 'text-muted'}>
          {left < 0 ? `${-left} over the limit` : `${left} left`}
        </span>
        <Button isPending={createPost.isPending} aria-disabled={!canPost}>
          Post
        </Button>
      </div>
    </form>
  )
}

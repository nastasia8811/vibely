'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { ChangeEvent, SubmitEvent } from 'react'
import { IMAGE_TYPES, MAX_IMAGE_SIZE } from '@vibely/shared'
import { useCreatePost } from '@/lib/posts'
import { FormError } from './auth-page'
import { Button } from './button'

const MAX_LENGTH = 280

export function PostComposer() {
  const [text, setText] = useState('')
  const [image, setImage] = useState<{ file: File; preview: string } | null>(null)
  const createPost = useCreatePost()
  const left = MAX_LENGTH - text.trim().length
  const isTooBig = !!image && image.file.size > MAX_IMAGE_SIZE
  const canPost = left >= 0 && left < MAX_LENGTH && !isTooBig

  function changeImage(file?: File) {
    if (image) URL.revokeObjectURL(image.preview)
    setImage(file ? { file, preview: URL.createObjectURL(file) } : null)
  }

  function handleFile({ target }: ChangeEvent<HTMLInputElement>) {
    const file = target.files?.[0]
    if (file) changeImage(file)
    target.value = ''
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canPost) return

    const form = new FormData()
    form.set('text', text)
    if (image) form.set('image', image.file)

    createPost.mutate(form, {
      onSuccess: () => {
        setText('')
        changeImage()
      },
    })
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
      {image && (
        <div className='relative mb-3'>
          <Image
            src={image.preview}
            alt='Selected photo'
            width={1200}
            height={800}
            unoptimized
            className='h-auto max-h-80 w-full rounded-xl object-cover'
          />
          <button
            type='button'
            onClick={() => changeImage()}
            className='absolute top-2 right-2 rounded-full bg-white px-3 py-1 text-sm font-semibold text-berry'
          >
            Remove photo
          </button>
        </div>
      )}
      {isTooBig && (
        <p role='alert' className='font-semibold text-berry'>
          This photo is larger than 4 MB. Choose a smaller one.
        </p>
      )}
      <FormError error={createPost.error} />
      <div className='mt-2 flex items-center gap-4'>
        <label className='mr-auto cursor-pointer rounded-full font-semibold text-berry hover:underline has-focus-visible:outline-2'>
          Add photo
          <input
            type='file'
            accept={IMAGE_TYPES.join(',')}
            onChange={handleFile}
            className='sr-only'
          />
        </label>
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

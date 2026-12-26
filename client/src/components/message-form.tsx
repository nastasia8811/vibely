import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { useSendMessage } from '@/lib/messages'
import { FormError } from './auth-page'
import { Button } from './button'

export function MessageForm({ username }: { username: string }) {
  const [text, setText] = useState('')
  const sendMessage = useSendMessage(username)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!text.trim() || sendMessage.isPending) return
    sendMessage.mutate({ text }, { onSuccess: () => setText('') })
  }

  return (
    <form onSubmit={handleSubmit} className='flex flex-col gap-2'>
      <FormError error={sendMessage.error} />
      <div className='flex gap-3'>
        <input
          value={text}
          onChange={event => setText(event.target.value)}
          maxLength={1000}
          autoComplete='off'
          aria-label='Message'
          placeholder='Write a message'
          className='h-12 min-w-0 flex-1 rounded-full border border-line bg-mist px-5'
        />
        <Button isPending={sendMessage.isPending}>Send</Button>
      </div>
    </form>
  )
}

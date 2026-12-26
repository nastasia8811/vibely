'use client'

import { motion } from 'motion/react'
import { useEffect } from 'react'
import { formatDate } from '@/lib/format-date'
import { useConversation, useMarkAsRead } from '@/lib/messages'
import { useProfile } from '@/lib/users'
import { LoadError } from './load-error'
import { MessageForm } from './message-form'
import { UserLink } from './user-link'

export function Conversation({ username }: { username: string }) {
  const partner = useProfile(username)
  const conversation = useConversation(username)
  const { mutate: markAsRead } = useMarkAsRead(username)

  const messages = conversation.data?.pages.flatMap(page => page.items) ?? []
  const lastReceivedId = messages.find(({ sender }) => sender.username === username)?.id

  useEffect(() => {
    if (lastReceivedId) markAsRead()
  }, [lastReceivedId, markAsRead])

  const error = partner.error ?? conversation.error
  if (error) return <LoadError error={error} retry={() => void conversation.refetch()} />
  if (!partner.data || !conversation.data) return <p role='status'>Loading messages</p>

  return (
    <section className='flex h-[calc(100dvh-10.5rem)] flex-col gap-4'>
      <UserLink user={partner.data} />
      <ol
        aria-label='Messages, newest first'
        className='flex flex-1 flex-col-reverse gap-2 overflow-y-auto rounded-2xl bg-mist p-4'
      >
        {messages.map(({ id, text, createdAt, sender }) => (
          <li
            key={id}
            className={`max-w-[80%] rounded-2xl px-4 py-2 ${
              sender.username === username ? 'self-start bg-white' : 'self-end bg-berry text-white'
            }`}
          >
            <p className='wrap-anywhere whitespace-pre-wrap'>{text}</p>
            <time dateTime={createdAt} className='text-xs opacity-80'>
              {formatDate(createdAt)}
            </time>
          </li>
        ))}
        {!messages.length && (
          <li className='m-auto text-muted'>Say hello to {partner.data.displayName}.</li>
        )}
        {conversation.hasNextPage && (
          <motion.li
            key={conversation.data.pages.length}
            role='status'
            onViewportEnter={() => conversation.fetchNextPage()}
            className='py-2 text-center text-muted'
          >
            Loading older messages
          </motion.li>
        )}
      </ol>
      <MessageForm username={username} />
    </section>
  )
}

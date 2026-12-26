'use client'

import Link from 'next/link'
import type { ConversationView } from '@vibely/shared'
import { Avatar } from '@/components/avatar'
import { LoadError } from '@/components/load-error'
import { PageTitle } from '@/components/page-title'
import { formatDate } from '@/lib/format-date'
import { useConversations } from '@/lib/messages'

export default function MessagesPage() {
  const { data: conversations, error, isPending, refetch } = useConversations()

  return (
    <div className='flex flex-col gap-4'>
      <PageTitle>Messages</PageTitle>
      {isPending && <p role='status'>Loading messages</p>}
      {error && <LoadError error={error} retry={() => void refetch()} />}
      {conversations?.length === 0 && (
        <p className='text-muted'>No messages yet. Open a profile and press Message.</p>
      )}
      <ul>
        {conversations?.map(conversation => (
          <li key={conversation.user.id}>
            <ConversationLink {...conversation} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function ConversationLink({ user, lastMessage, unreadCount }: ConversationView) {
  const isMine = lastMessage.recipient.id === user.id

  return (
    <Link
      href={`/messages/${user.username}`}
      className='flex items-center gap-3 border-b border-line py-4 hover:bg-mist'
    >
      <Avatar user={user} />
      <span className='min-w-0 flex-1'>
        <span className='flex items-baseline justify-between gap-3'>
          <span className='truncate font-semibold'>{user.displayName}</span>
          <time dateTime={lastMessage.createdAt} className='shrink-0 text-sm text-muted'>
            {formatDate(lastMessage.createdAt)}
          </time>
        </span>
        <span className='flex items-center justify-between gap-3'>
          <span className={`truncate ${unreadCount ? 'font-semibold' : 'text-muted'}`}>
            {isMine && 'You: '}
            {lastMessage.text}
          </span>
          {unreadCount > 0 && (
            <span className='rounded-full bg-berry px-2 text-sm text-white'>
              {unreadCount}
              <span className='sr-only'> unread</span>
            </span>
          )}
        </span>
      </span>
    </Link>
  )
}

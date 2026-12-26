import Link from 'next/link'
import type { UserPreview } from '@vibely/shared'
import { Avatar } from './avatar'

export function UserLink({ user }: { user: UserPreview }) {
  return (
    <Link href={`/users/${user.username}`} className='group flex min-w-0 items-center gap-3'>
      <Avatar user={user} />
      <span className='min-w-0'>
        <span className='block truncate font-semibold group-hover:underline'>
          {user.displayName}
        </span>
        <span className='block truncate text-muted'>@{user.username}</span>
      </span>
    </Link>
  )
}

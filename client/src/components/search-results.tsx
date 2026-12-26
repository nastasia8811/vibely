'use client'

import { usePostSearch } from '@/lib/posts'
import { useUserSearch } from '@/lib/users'
import { LoadError } from './load-error'
import { PostList } from './post-list'
import { UserLink } from './user-link'

export function SearchResults({ search }: { search: string }) {
  return (
    <>
      <section className='flex flex-col gap-3'>
        <h2 className='text-lg font-semibold'>People</h2>
        <PeopleResults search={search} />
      </section>
      <section>
        <h2 className='text-lg font-semibold'>Posts</h2>
        <PostList query={usePostSearch(search)} emptyText='No posts found.' />
      </section>
    </>
  )
}

function PeopleResults({ search }: { search: string }) {
  const { data: users, error, isPending, refetch } = useUserSearch(search)

  if (isPending) return <p role='status'>Loading people</p>
  if (!users) return <LoadError error={error} retry={() => void refetch()} />
  if (!users.length) return <p className='text-muted'>No people found.</p>

  return (
    <ul className='flex flex-col gap-4'>
      {users.map(user => (
        <li key={user.id}>
          <UserLink user={user} />
        </li>
      ))}
    </ul>
  )
}

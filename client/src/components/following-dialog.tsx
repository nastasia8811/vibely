import { useFollowing } from '@/lib/users'
import { FollowButton } from './follow-button'
import { LoadError } from './load-error'
import { UserLink } from './user-link'

function openOnMount(dialog: HTMLDialogElement | null) {
  if (dialog && !dialog.open) dialog.showModal()
}

export function FollowingDialog({ onClose }: { onClose: () => void }) {
  return (
    <dialog
      ref={openOnMount}
      onClose={onClose}
      aria-labelledby='following-title'
      className='m-auto max-h-[80dvh] w-[min(28rem,calc(100%-2rem))] rounded-2xl p-6 text-ink backdrop:bg-ink/50'
    >
      <header className='mb-5 flex items-center justify-between'>
        <h2 id='following-title' className='font-display text-xl font-semibold'>
          Following
        </h2>
        <button onClick={onClose} className='font-semibold text-berry hover:underline'>
          Close
        </button>
      </header>
      <FollowingList />
    </dialog>
  )
}

function FollowingList() {
  const { data: users, error, isPending, refetch } = useFollowing()

  if (isPending) return <p role='status'>Loading people</p>
  if (!users) return <LoadError error={error} retry={() => void refetch()} />
  if (!users.length) return <p className='text-muted'>You don&apos;t follow anyone yet.</p>

  return (
    <ul className='flex flex-col gap-4'>
      {users.map(user => (
        <li key={user.id} className='flex items-center justify-between gap-3'>
          <UserLink user={user} />
          <FollowButton username={user.username} isFollowing />
        </li>
      ))}
    </ul>
  )
}

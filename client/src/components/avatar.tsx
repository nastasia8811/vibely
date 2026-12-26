import Image from 'next/image'
import type { UserPreview } from '@vibely/shared'

interface AvatarProps {
  user: Pick<UserPreview, 'displayName' | 'avatarUrl'>
  className?: string
}

export function Avatar({ user, className = 'size-11 text-lg' }: AvatarProps) {
  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-aqua font-display font-bold text-berry ${className}`}
    >
      {user.avatarUrl ? (
        <Image src={user.avatarUrl} alt='' fill sizes='112px' className='object-cover' />
      ) : (
        user.displayName.charAt(0).toUpperCase()
      )}
    </span>
  )
}

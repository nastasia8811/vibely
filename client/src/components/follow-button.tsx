import { useToggleFollow } from '@/lib/users'
import { Button } from './button'

interface FollowButtonProps {
  username: string
  isFollowing: boolean
}

export function FollowButton({ username, isFollowing }: FollowButtonProps) {
  const toggleFollow = useToggleFollow(username, isFollowing)

  return (
    <Button
      type='button'
      variant={isFollowing ? 'secondary' : 'primary'}
      isPending={toggleFollow.isPending}
      onClick={() => toggleFollow.mutate()}
    >
      {isFollowing ? 'Unfollow' : 'Follow'}
    </Button>
  )
}

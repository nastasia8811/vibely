import { Profile } from '@/components/profile'

export default async function ProfilePage({ params }: PageProps<'/users/[username]'>) {
  const { username } = await params
  return <Profile key={username} username={username.toLowerCase()} />
}

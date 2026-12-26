import { Conversation } from '@/components/conversation'

export default async function ConversationPage({ params }: PageProps<'/messages/[username]'>) {
  const { username } = await params
  return <Conversation key={username} username={username.toLowerCase()} />
}

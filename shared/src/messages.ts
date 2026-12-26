import { z } from 'zod'
import type { UserPreview } from './posts.js'

export const sendMessageSchema = z.strictObject({
  text: z.string().trim().min(1, 'Write something first').max(1000),
})

export type SendMessageInput = z.infer<typeof sendMessageSchema>

export interface MessageView {
  id: string
  text: string
  createdAt: string
  sender: UserPreview
  recipient: UserPreview
}

export interface ConversationView {
  user: UserPreview
  lastMessage: MessageView
  unreadCount: number
}

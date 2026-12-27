import type { ConversationView, MessageView, Page, SendMessageInput } from '@vibely/shared'
import { UserResponseDto } from '../../users/dto/user.dto.js'

export class SendMessageDto implements SendMessageInput {
  text: string
}

export class MessageResponseDto implements MessageView {
  id: string
  text: string
  createdAt: string
  sender: UserResponseDto
  recipient: UserResponseDto
}

export class MessagePageResponseDto implements Page<MessageView> {
  items: MessageResponseDto[]
  nextCursor: string | null
}

export class ConversationResponseDto implements ConversationView {
  user: UserResponseDto
  lastMessage: MessageResponseDto
  unreadCount: number
}

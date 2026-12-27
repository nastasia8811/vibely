import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { IsNull, Repository } from 'typeorm'
import { AppError } from '../common/app-error.js'
import type { PageDto } from '../common/dto/page.dto.js'
import { Message } from '../database/entities/index.js'
import type { User } from '../database/entities/index.js'
import { toPage } from '../database/to-page.js'
import { RealtimeGateway } from '../realtime/realtime.gateway.js'
import { toUserDto } from '../users/to-user-dto.js'
import { UsersService } from '../users/users.service.js'
import type {
  ConversationResponseDto,
  MessagePageResponseDto,
  MessageResponseDto,
  SendMessageDto,
} from './dto/message.dto.js'

const PAGE_SIZE = 30

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message) private readonly messages: Repository<Message>,
    private readonly users: UsersService,
    private readonly realtime: RealtimeGateway
  ) {}

  async send(sender: User, username: string, { text }: SendMessageDto) {
    const recipient = await this.users.getByUsername(username)
    if (sender.id === recipient.id) {
      throw new AppError('BAD_REQUEST', "You can't message yourself")
    }

    const message = this.toDto(await this.messages.save({ sender, recipient, text }))
    this.realtime.send([sender.id, recipient.id], 'message:new', message)
    return message
  }

  async getConversations(userId: string): Promise<ConversationResponseDto[]> {
    const [lastMessages, unreadCounts] = await Promise.all([
      this.findLastMessages(userId),
      this.countUnread(userId),
    ])

    return lastMessages
      .toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(message => {
        const user = message.senderId === userId ? message.recipient : message.sender
        return {
          user: toUserDto(user),
          lastMessage: this.toDto(message),
          unreadCount: unreadCounts.get(user.id) ?? 0,
        }
      })
  }

  async getConversation(
    userId: string,
    username: string,
    { cursor }: PageDto
  ): Promise<MessagePageResponseDto> {
    const { id: partnerId } = await this.users.getByUsername(username)
    const query = this.createQuery()
      .where(
        `((message.senderId = :userId AND message.recipientId = :partnerId)
          OR (message.senderId = :partnerId AND message.recipientId = :userId))`,
        { userId, partnerId }
      )
      .orderBy('message.createdAt', 'DESC')
      .addOrderBy('message.id', 'DESC')
      .limit(PAGE_SIZE + 1)

    if (cursor) query.andWhere('(message.createdAt, message.id) < (:createdAt, :id)', cursor)

    const messages = await query.getMany()
    return toPage(
      messages.map(message => this.toDto(message)),
      PAGE_SIZE
    )
  }

  async markAsRead(userId: string, username: string) {
    const { id: senderId } = await this.users.getByUsername(username)
    await this.messages.update(
      { senderId, recipientId: userId, readAt: IsNull() },
      { readAt: new Date() }
    )
  }

  private createQuery() {
    return this.messages
      .createQueryBuilder('message')
      .innerJoinAndSelect('message.sender', 'sender')
      .innerJoinAndSelect('message.recipient', 'recipient')
  }

  private findLastMessages(userId: string) {
    const pair = [
      'LEAST(message.senderId, message.recipientId)',
      'GREATEST(message.senderId, message.recipientId)',
    ] as const

    return this.createQuery()
      .distinctOn([...pair])
      .where('(message.senderId = :userId OR message.recipientId = :userId)', { userId })
      .orderBy(pair[0])
      .addOrderBy(pair[1])
      .addOrderBy('message.createdAt', 'DESC')
      .getMany()
  }

  private async countUnread(userId: string) {
    const rows = await this.messages
      .createQueryBuilder('message')
      .select('message.senderId', 'senderId')
      .addSelect('COUNT(*)::int', 'count')
      .where({ recipientId: userId, readAt: IsNull() })
      .groupBy('message.senderId')
      .getRawMany<{ senderId: string; count: number }>()

    return new Map(rows.map(({ senderId, count }) => [senderId, count]))
  }

  private toDto({ id, text, createdAt, sender, recipient }: Message): MessageResponseDto {
    return {
      id,
      text,
      createdAt: createdAt.toISOString(),
      sender: toUserDto(sender),
      recipient: toUserDto(recipient),
    }
  }
}

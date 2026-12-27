import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common'
import { pageSchema, sendMessageSchema } from '@vibely/shared'
import { CurrentUser } from '../auth/decorators.js'
import { PageDto } from '../common/dto/page.dto.js'
import type { User } from '../database/entities/index.js'
import {
  ConversationResponseDto,
  MessagePageResponseDto,
  MessageResponseDto,
  SendMessageDto,
} from './dto/message.dto.js'
import { MessagesService } from './messages.service.js'

@Controller('messages')
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  getConversations(@CurrentUser() user: User): Promise<ConversationResponseDto[]> {
    return this.messages.getConversations(user.id)
  }

  @Get(':username')
  getConversation(
    @CurrentUser() user: User,
    @Param('username') username: string,
    @Query({ schema: pageSchema }) page: PageDto
  ): Promise<MessagePageResponseDto> {
    return this.messages.getConversation(user.id, username, page)
  }

  @Post(':username')
  send(
    @CurrentUser() user: User,
    @Param('username') username: string,
    @Body({ schema: sendMessageSchema }) dto: SendMessageDto
  ): Promise<MessageResponseDto> {
    return this.messages.send(user, username, dto)
  }

  @Post(':username/read')
  @HttpCode(204)
  markAsRead(@CurrentUser() user: User, @Param('username') username: string) {
    return this.messages.markAsRead(user.id, username)
  }
}

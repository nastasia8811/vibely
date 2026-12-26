import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common'
import { pageSchema, sendMessageSchema } from '@vibely/shared'
import type { PageInput, SendMessageInput } from '@vibely/shared'
import { CurrentUser } from '../auth/decorators.js'
import type { User } from '../database/entities/index.js'
import { MessagesService } from './messages.service.js'

@Controller('messages')
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  getConversations(@CurrentUser() user: User) {
    return this.messages.getConversations(user.id)
  }

  @Get(':username')
  getConversation(
    @CurrentUser() user: User,
    @Param('username') username: string,
    @Query({ schema: pageSchema }) page: PageInput
  ) {
    return this.messages.getConversation(user.id, username, page)
  }

  @Post(':username')
  send(
    @CurrentUser() user: User,
    @Param('username') username: string,
    @Body({ schema: sendMessageSchema }) input: SendMessageInput
  ) {
    return this.messages.send(user, username, input)
  }

  @Post(':username/read')
  @HttpCode(204)
  markAsRead(@CurrentUser() user: User, @Param('username') username: string) {
    return this.messages.markAsRead(user.id, username)
  }
}

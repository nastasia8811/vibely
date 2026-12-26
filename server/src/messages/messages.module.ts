import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Message } from '../database/entities/index.js'
import { RealtimeModule } from '../realtime/realtime.module.js'
import { UsersModule } from '../users/users.module.js'
import { MessagesController } from './messages.controller.js'
import { MessagesService } from './messages.service.js'

@Module({
  imports: [TypeOrmModule.forFeature([Message]), UsersModule, RealtimeModule],
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}

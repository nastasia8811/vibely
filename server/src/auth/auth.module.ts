import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { EmailToken, User } from '../database/entities/index.js'
import { MailService } from '../mail/mail.service.js'
import { AuthController } from './auth.controller.js'
import { AuthService } from './auth.service.js'
import { EmailTokensService } from './email-tokens.service.js'

@Module({
  imports: [TypeOrmModule.forFeature([User, EmailToken])],
  controllers: [AuthController],
  providers: [AuthService, EmailTokensService, MailService],
})
export class AuthModule {}

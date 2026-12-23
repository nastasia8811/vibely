import { Module } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { APP_GUARD } from '@nestjs/core'
import { JwtModule } from '@nestjs/jwt'
import { ThrottlerModule } from '@nestjs/throttler'
import { TypeOrmModule } from '@nestjs/typeorm'
import type { Env } from '../config/env.js'
import { EmailToken, User } from '../database/entities/index.js'
import { MailService } from '../mail/mail.service.js'
import { RedisThrottlerStorage } from '../redis/throttler.storage.js'
import { AuthController } from './auth.controller.js'
import { AuthGuard } from './auth.guard.js'
import { AuthService } from './auth.service.js'
import { EmailTokensService } from './email-tokens.service.js'
import { RevokedTokensService } from './revoked-tokens.service.js'

@Module({
  imports: [
    TypeOrmModule.forFeature([User, EmailToken]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        secret: config.get('JWT_SECRET', { infer: true }),
      }),
    }),
    ThrottlerModule.forRootAsync({
      inject: [RedisThrottlerStorage],
      useFactory: (storage: RedisThrottlerStorage) => ({
        throttlers: [{ ttl: 60_000, limit: 10 }],
        errorMessage: 'Too many attempts, try again in a minute',
        storage,
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    EmailTokensService,
    MailService,
    RevokedTokensService,
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
})
export class AuthModule {}

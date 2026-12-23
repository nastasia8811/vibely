import { Body, Controller, Get, Header, HttpCode, Post, Req, UseGuards } from '@nestjs/common'
import { SkipThrottle, ThrottlerGuard } from '@nestjs/throttler'
import {
  emailSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  tokenSchema,
} from '@vibely/shared'
import type {
  EmailInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  TokenInput,
} from '@vibely/shared'
import type { Request } from 'express'
import type { User } from '../database/entities/index.js'
import { AuthService } from './auth.service.js'
import { CurrentUser, Public } from './decorators.js'
import { RevokedTokensService } from './revoked-tokens.service.js'

@Controller('auth')
@UseGuards(ThrottlerGuard)
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly revokedTokens: RevokedTokensService
  ) {}

  @Public()
  @Post('register')
  register(@Body({ schema: registerSchema }) input: RegisterInput) {
    return this.auth.register(input)
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  login(@Body({ schema: loginSchema }) input: LoginInput) {
    return this.auth.login(input)
  }

  @SkipThrottle()
  @Post('logout')
  @HttpCode(204)
  @Header('Clear-Site-Data', '"cookies"')
  logout(@Req() { tokenPayload }: Request) {
    return this.revokedTokens.revoke(tokenPayload)
  }

  @SkipThrottle()
  @Get('me')
  me(@CurrentUser() user: User) {
    const { id, email, username, displayName, avatarUrl, headerUrl } = user
    return { id, email, username, displayName, avatarUrl, headerUrl }
  }

  @Public()
  @Post('verify-email')
  @HttpCode(204)
  verifyEmail(@Body({ schema: tokenSchema }) { token }: TokenInput) {
    return this.auth.verifyEmail(token)
  }

  @Public()
  @Post('resend-verification')
  @HttpCode(204)
  resendVerification(@Body({ schema: emailSchema }) { email }: EmailInput) {
    return this.auth.resendVerification(email)
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(204)
  forgotPassword(@Body({ schema: emailSchema }) { email }: EmailInput) {
    return this.auth.forgotPassword(email)
  }

  @Public()
  @Post('reset-password')
  @HttpCode(204)
  resetPassword(@Body({ schema: resetPasswordSchema }) input: ResetPasswordInput) {
    return this.auth.resetPassword(input)
  }
}

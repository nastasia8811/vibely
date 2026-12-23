import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common'
import { emailSchema, loginSchema, registerSchema, tokenSchema } from '@vibely/shared'
import type { EmailInput, LoginInput, RegisterInput, TokenInput } from '@vibely/shared'
import type { User } from '../database/entities/index.js'
import { AuthService } from './auth.service.js'
import { CurrentUser, Public } from './decorators.js'

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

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
}

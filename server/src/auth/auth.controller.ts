import { Body, Controller, HttpCode, Post } from '@nestjs/common'
import { emailSchema, registerSchema, tokenSchema } from '@vibely/shared'
import type { EmailInput, RegisterInput, TokenInput } from '@vibely/shared'
import { AuthService } from './auth.service.js'

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body({ schema: registerSchema }) input: RegisterInput) {
    return this.auth.register(input)
  }

  @Post('verify-email')
  @HttpCode(204)
  verifyEmail(@Body({ schema: tokenSchema }) { token }: TokenInput) {
    return this.auth.verifyEmail(token)
  }

  @Post('resend-verification')
  @HttpCode(204)
  resendVerification(@Body({ schema: emailSchema }) { email }: EmailInput) {
    return this.auth.resendVerification(email)
  }
}

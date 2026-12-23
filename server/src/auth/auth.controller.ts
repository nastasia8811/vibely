import { Body, Controller, Post } from '@nestjs/common'
import { registerSchema } from '@vibely/shared'
import type { RegisterInput } from '@vibely/shared'
import { AuthService } from './auth.service.js'

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body({ schema: registerSchema }) input: RegisterInput) {
    return this.auth.register(input)
  }
}

import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import type { RegisterInput } from '@vibely/shared'
import { hash } from 'argon2'
import { QueryFailedError, Repository } from 'typeorm'
import { AppError } from '../common/app-error.js'
import { User } from '../database/entities/index.js'
import { MailService } from '../mail/mail.service.js'
import { EmailTokensService } from './email-tokens.service.js'

const UNIQUE_VIOLATION = '23505'

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly emailTokens: EmailTokensService,
    private readonly mail: MailService
  ) {}

  async register(input: RegisterInput) {
    const user = await this.createUser(input)
    await this.sendVerification(user)
    return { id: user.id, username: user.username }
  }

  async verifyEmail(token: string) {
    const userId = await this.emailTokens.consume(token, 'verify')
    await this.users.update(userId, { emailVerified: true })
  }

  async resendVerification(email: string) {
    const user = await this.users.findOneBy({ email, emailVerified: false })
    if (user) await this.sendVerification(user)
  }

  private async sendVerification({ id, email }: Pick<User, 'id' | 'email'>) {
    const token = await this.emailTokens.create(id, 'verify')
    await this.mail.sendVerification(email, token)
  }

  private async createUser({ password, ...profile }: RegisterInput) {
    const passwordHash = await hash(password)

    try {
      return await this.users.save({ ...profile, passwordHash })
    } catch (error) {
      if (error instanceof QueryFailedError && error.driverError.code === UNIQUE_VIOLATION) {
        throw new AppError('CONFLICT', 'Email or username is already taken')
      }
      throw error
    }
  }
}

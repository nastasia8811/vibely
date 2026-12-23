import { randomUUID } from 'node:crypto'
import { Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { InjectRepository } from '@nestjs/typeorm'
import type { LoginInput, RegisterInput, ResetPasswordInput } from '@vibely/shared'
import { hash, verify } from 'argon2'
import { QueryFailedError, Repository } from 'typeorm'
import { AppError } from '../common/app-error.js'
import { User } from '../database/entities/index.js'
import { MailService } from '../mail/mail.service.js'
import { EmailTokensService } from './email-tokens.service.js'

const UNIQUE_VIOLATION = '23505'
const DUMMY_HASH = await hash('no-such-user')

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly emailTokens: EmailTokensService,
    private readonly mail: MailService,
    private readonly jwt: JwtService
  ) {}

  async register(input: RegisterInput) {
    const user = await this.createUser(input)
    await this.sendVerification(user)
    return { id: user.id, username: user.username }
  }

  async login({ login, password, rememberMe }: LoginInput) {
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :login OR user.username = :login', { login })
      .getOne()

    const isValid = await verify(user?.passwordHash ?? DUMMY_HASH, password)
    if (!user || !isValid) throw new AppError('UNAUTHORIZED', 'Wrong login or password')
    if (!user.emailVerified) throw new AppError('FORBIDDEN', 'Confirm your email first')

    const payload = { sub: user.id, version: user.tokenVersion }
    const token = await this.jwt.signAsync(payload, {
      expiresIn: rememberMe ? '30d' : '7d',
      jwtid: randomUUID(),
    })
    return { token }
  }

  async verifyEmail(token: string) {
    const userId = await this.emailTokens.consume(token, 'verify')
    await this.users.update(userId, { emailVerified: true })
  }

  async resendVerification(email: string) {
    const user = await this.users.findOneBy({ email, emailVerified: false })
    if (user) await this.sendVerification(user)
  }

  async forgotPassword(email: string) {
    const user = await this.users.findOneBy({ email })
    if (!user) return

    const token = await this.emailTokens.create(user.id, 'reset')
    await this.mail.sendPasswordReset(user.email, token)
  }

  async resetPassword({ token, password }: ResetPasswordInput) {
    const userId = await this.emailTokens.consume(token, 'reset')
    await this.users.update(userId, {
      passwordHash: await hash(password),
      emailVerified: true,
      tokenVersion: () => '"tokenVersion" + 1',
    })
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

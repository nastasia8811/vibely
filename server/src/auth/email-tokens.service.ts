import { createHash, randomBytes } from 'node:crypto'
import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { IsNull, MoreThan, Repository } from 'typeorm'
import { AppError } from '../common/app-error.js'
import { EmailToken } from '../database/entities/index.js'
import type { EmailTokenType } from '../database/entities/email-token.entity.js'

const HOUR = 60 * 60 * 1000
const LIFETIME: Record<EmailTokenType, number> = { verify: 24 * HOUR, reset: HOUR }

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')

@Injectable()
export class EmailTokensService {
  constructor(@InjectRepository(EmailToken) private readonly tokens: Repository<EmailToken>) {}

  async create(userId: string, type: EmailTokenType) {
    const token = randomBytes(32).toString('base64url')
    const expiresAt = new Date(Date.now() + LIFETIME[type])

    await this.tokens.delete({ userId, type })
    await this.tokens.insert({ userId, type, tokenHash: sha256(token), expiresAt })
    return token
  }

  async consume(token: string, type: EmailTokenType) {
    const tokenHash = sha256(token)
    const { affected } = await this.tokens.update(
      { tokenHash, type, usedAt: IsNull(), expiresAt: MoreThan(new Date()) },
      { usedAt: new Date() }
    )
    if (!affected) throw new AppError('BAD_REQUEST', 'The link is invalid or has expired')

    const { userId } = await this.tokens.findOneByOrFail({ tokenHash })
    return userId
  }
}

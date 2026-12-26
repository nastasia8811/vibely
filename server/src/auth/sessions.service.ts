import { randomUUID } from 'node:crypto'
import { Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { User } from '../database/entities/index.js'
import { RedisService } from '../redis/redis.service.js'

export interface TokenPayload {
  sub: string
  version: number
  jti: string
  exp: number
}

@Injectable()
export class SessionsService {
  constructor(
    private readonly jwt: JwtService,
    private readonly redis: RedisService,
    @InjectRepository(User) private readonly users: Repository<User>
  ) {}

  createToken(user: User, rememberMe: boolean) {
    return this.jwt.signAsync(
      { sub: user.id, version: user.tokenVersion },
      { expiresIn: rememberMe ? '30d' : '7d', jwtid: randomUUID() }
    )
  }

  async findByToken(token: string) {
    const payload = await this.jwt.verifyAsync<TokenPayload>(token).catch(() => null)
    if (!payload) return null

    const [user, isRevoked] = await Promise.all([
      this.users.findOneBy({ id: payload.sub }),
      this.redis.exists(`revoked:${payload.jti}`),
    ])
    if (!user || isRevoked || user.tokenVersion !== payload.version) return null

    return { user, tokenPayload: payload }
  }

  async revoke({ jti, exp }: TokenPayload) {
    await this.redis.set(`revoked:${jti}`, '1', 'EXAT', exp)
  }
}

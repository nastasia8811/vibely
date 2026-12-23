import { Injectable } from '@nestjs/common'
import { RedisService } from '../redis/redis.service.js'
import type { TokenPayload } from './auth.guard.js'

@Injectable()
export class RevokedTokensService {
  constructor(private readonly redis: RedisService) {}

  async revoke({ jti, exp }: TokenPayload) {
    await this.redis.set(`revoked:${jti}`, '1', 'EXAT', exp)
  }

  async isRevoked({ jti }: TokenPayload) {
    return (await this.redis.exists(`revoked:${jti}`)) === 1
  }
}

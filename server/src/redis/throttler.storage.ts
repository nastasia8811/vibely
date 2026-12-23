import { Injectable } from '@nestjs/common'
import type { ThrottlerStorage } from '@nestjs/throttler'
import { RedisService } from './redis.service.js'

@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage {
  constructor(private readonly redis: RedisService) {}

  async increment(key: string, ttl: number, limit: number) {
    const redisKey = `throttle:${key}`
    const totalHits = await this.redis.incr(redisKey)

    let msLeft = await this.redis.pttl(redisKey)
    if (msLeft < 0) {
      await this.redis.pexpire(redisKey, ttl)
      msLeft = ttl
    }

    const timeToExpire = Math.ceil(msLeft / 1000)
    return {
      totalHits,
      timeToExpire,
      isBlocked: totalHits > limit,
      timeToBlockExpire: timeToExpire,
    }
  }
}

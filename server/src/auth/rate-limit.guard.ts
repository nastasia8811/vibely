import { Injectable } from '@nestjs/common'
import type { CanActivate, ExecutionContext } from '@nestjs/common'
import type { Request } from 'express'
import { AppError } from '../common/app-error.js'
import { RedisService } from '../redis/redis.service.js'

const MAX_ATTEMPTS = 10
const WINDOW_SECONDS = 60

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private readonly redis: RedisService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>()
    if (request.user) return true

    const key = `rate:${context.getHandler().name}:${request.ip}`
    const attempts = await this.redis.incr(key)
    await this.redis.expire(key, WINDOW_SECONDS, 'NX')

    if (attempts > MAX_ATTEMPTS) {
      throw new AppError('TOO_MANY_REQUESTS', 'Too many attempts, try again in a minute')
    }
    return true
  }
}

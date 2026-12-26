import { Injectable, Logger } from '@nestjs/common'
import type { OnApplicationShutdown } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Redis } from 'ioredis'
import type { Env } from '../config/env.js'

@Injectable()
export class RedisService extends Redis implements OnApplicationShutdown {
  private readonly logger = new Logger('Redis')
  private subscriber?: Redis

  constructor(config: ConfigService<Env, true>) {
    super(config.get('REDIS_URL', { infer: true }), { maxRetriesPerRequest: 3 })
    this.logErrors(this)
  }

  createSubscriber() {
    this.subscriber = this.duplicate()
    this.logErrors(this.subscriber)
    return this.subscriber
  }

  async onApplicationShutdown() {
    await Promise.all([this.subscriber?.quit(), this.quit()])
  }

  private logErrors(client: Redis) {
    client.on('error', error => this.logger.error(error.message))
  }
}

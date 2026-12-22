import { randomUUID } from 'node:crypto'
import { Injectable, Logger } from '@nestjs/common'
import type { NestMiddleware } from '@nestjs/common'
import type { NextFunction, Request, Response } from 'express'

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP')

  use(req: Request, res: Response, next: NextFunction) {
    const requestId = randomUUID()
    const startedAt = Date.now()

    req.requestId = requestId
    res.setHeader('X-Request-Id', requestId)

    res.on('finish', () => {
      const path = req.originalUrl.split('?')[0]
      const ms = Date.now() - startedAt
      this.logger.log(`${requestId} ${req.method} ${path} ${res.statusCode} ${ms}ms`)
    })

    next()
  }
}

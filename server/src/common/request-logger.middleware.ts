import { randomUUID } from 'node:crypto'
import { Logger } from '@nestjs/common'
import type { NextFunction, Request, Response } from 'express'

const logger = new Logger('HTTP')

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const requestId = randomUUID()
  const startedAt = Date.now()

  req.requestId = requestId
  res.setHeader('X-Request-Id', requestId)

  res.on('finish', () => {
    const path = req.originalUrl.split('?')[0]
    const ms = Date.now() - startedAt
    logger.log(`${requestId} ${req.method} ${path} ${res.statusCode} ${ms}ms`)
  })

  next()
}

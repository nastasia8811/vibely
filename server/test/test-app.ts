import { randomBytes } from 'node:crypto'
import type { LoggerService } from '@nestjs/common'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { Test } from '@nestjs/testing'
import { hash } from 'argon2'
import request from 'supertest'
import { DataSource, In } from 'typeorm'
import { AppModule } from '../src/app.module.js'
import { SessionsService } from '../src/auth/sessions.service.js'
import { requestLogger } from '../src/common/request-logger.middleware.js'
import { User } from '../src/database/entities/index.js'

export const PASSWORD = 'test-password-1'

export async function createTestApp(logger: LoggerService | false = false) {
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile()
  const app = module.createNestApplication<NestExpressApplication>()
  app.useLogger(logger)
  app.use(requestLogger)
  await app.init()

  const users = app.get(DataSource).getRepository(User)
  const createdIds: string[] = []

  async function createUser(prefix: string) {
    const username = `${prefix}_${randomBytes(4).toString('hex')}`
    const user = await users.save({
      email: `${username}@example.com`,
      username,
      displayName: prefix,
      passwordHash: await hash(PASSWORD),
      emailVerified: true,
    })
    createdIds.push(user.id)

    const token = await app.get(SessionsService).createToken(user, false)

    const agent = request.agent(app.getHttpServer()).set('Authorization', `Bearer ${token}`)
    return { username, agent }
  }

  async function close() {
    await users.delete({ id: In(createdIds) })
    await app.close()
  }

  return { server: app.getHttpServer(), createUser, close }
}

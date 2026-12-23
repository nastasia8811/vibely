import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { ConfigService } from '@nestjs/config'
import { AppModule } from './app.module.js'
import { requestLogger } from './common/request-logger.middleware.js'
import type { Env } from './config/env.js'

process.on('uncaughtException', error => {
  new Logger('Process').error(error.stack)
  process.exit(1)
})

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.use(requestLogger)

  const config = app.get<ConfigService<Env, true>>(ConfigService)
  await app.listen(config.get('PORT', { infer: true }))
}
await bootstrap()

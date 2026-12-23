import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { ConfigService } from '@nestjs/config'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { AppModule } from './app.module.js'
import { requestLogger } from './common/request-logger.middleware.js'
import type { Env } from './config/env.js'

process.on('uncaughtException', error => {
  new Logger('Process').error(error.stack)
  process.exit(1)
})

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule)
  app.set('trust proxy', 1)
  app.use(requestLogger)

  const config = app.get<ConfigService<Env, true>>(ConfigService)
  app.enableCors({ origin: config.get('CLIENT_URL', { infer: true }), credentials: true })
  await app.listen(config.get('PORT', { infer: true }))
}
void bootstrap()

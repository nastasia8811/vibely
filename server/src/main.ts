import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { ConfigService } from '@nestjs/config'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { contentSecurityPolicy, referrerPolicy, xContentTypeOptions, xFrameOptions } from 'helmet'
import { AppModule } from './app.module.js'
import { requestLogger } from './common/request-logger.middleware.js'
import type { Env } from './config/env.js'
import { setupSwagger } from './setup-swagger.js'

process.on('uncaughtException', error => {
  new Logger('Process').error(error.stack)
  process.exit(1)
})

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule)
  app.enableShutdownHooks()
  app.set('trust proxy', 1)
  app.disable('x-powered-by')
  app.use(requestLogger)
  app.use(contentSecurityPolicy(), referrerPolicy(), xContentTypeOptions(), xFrameOptions())

  const config = app.get<ConfigService<Env, true>>(ConfigService)
  app.enableCors({ origin: config.get('CLIENT_URL', { infer: true }), credentials: true })
  setupSwagger(app)
  await app.listen(config.get('PORT', { infer: true }))
}
void bootstrap()

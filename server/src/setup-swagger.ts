import { createRequire } from 'node:module'
import { dirname } from 'node:path'
import type { INestApplication } from '@nestjs/common'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'

const require = createRequire(import.meta.url)

const SWAGGER_FILES = {
  styles: require.resolve('swagger-ui-dist/swagger-ui.css'),
  bundle: require.resolve('swagger-ui-dist/swagger-ui-bundle.js'),
  preset: require.resolve('swagger-ui-dist/swagger-ui-standalone-preset.js'),
}

export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Vibely API')
    .setVersion('1.0')
    .addBearerAuth()
    .addSecurityRequirements('bearer')
    .build()

  SwaggerModule.setup('api-docs', app, () => SwaggerModule.createDocument(app, config), {
    customSwaggerUiPath: dirname(SWAGGER_FILES.styles),
  })
}

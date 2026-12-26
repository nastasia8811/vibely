import { Module, StandardSchemaValidationPipe } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { APP_FILTER, APP_PIPE } from '@nestjs/core'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AppController } from './app.controller.js'
import { AppService } from './app.service.js'
import { AuthModule } from './auth/auth.module.js'
import { AllExceptionsFilter } from './common/all-exceptions.filter.js'
import { envSchema } from './config/env.js'
import type { Env } from './config/env.js'
import { buildDataSourceOptions } from './database/data-source-options.js'
import { MessagesModule } from './messages/messages.module.js'
import { PostsModule } from './posts/posts.module.js'
import { RedisModule } from './redis/redis.module.js'
import { UsersModule } from './users/users.module.js'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) =>
        buildDataSourceOptions(config.get('DATABASE_URL', { infer: true })),
    }),
    RedisModule,
    AuthModule,
    UsersModule,
    PostsModule,
    MessagesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_PIPE, useClass: StandardSchemaValidationPipe },
  ],
})
export class AppModule {}

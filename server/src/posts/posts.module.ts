import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Follow, Post, PostLike } from '../database/entities/index.js'
import { RealtimeModule } from '../realtime/realtime.module.js'
import { StorageModule } from '../storage/storage.module.js'
import { LikesService } from './likes.service.js'
import { PostsController } from './posts.controller.js'
import { PostsService } from './posts.service.js'

@Module({
  imports: [TypeOrmModule.forFeature([Post, PostLike, Follow]), StorageModule, RealtimeModule],
  controllers: [PostsController],
  providers: [PostsService, LikesService],
})
export class PostsModule {}

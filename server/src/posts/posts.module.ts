import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Post } from '../database/entities/index.js'
import { StorageService } from '../storage/storage.service.js'
import { PostsController } from './posts.controller.js'
import { PostsService } from './posts.service.js'

@Module({
  imports: [TypeOrmModule.forFeature([Post])],
  controllers: [PostsController],
  providers: [PostsService, StorageService],
})
export class PostsModule {}

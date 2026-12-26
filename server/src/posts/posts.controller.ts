import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common'
import { createPostSchema, pageSchema } from '@vibely/shared'
import type { CreatePostInput, PageInput } from '@vibely/shared'
import { CurrentUser } from '../auth/decorators.js'
import type { User } from '../database/entities/index.js'
import { PostsService } from './posts.service.js'

@Controller('posts')
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @Post()
  create(@CurrentUser() user: User, @Body({ schema: createPostSchema }) input: CreatePostInput) {
    return this.posts.create(user, input)
  }

  @Get('feed')
  getFeed(@CurrentUser() user: User, @Query({ schema: pageSchema }) page: PageInput) {
    return this.posts.getFeed(user.id, page)
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.posts.remove(user.id, id)
  }
}

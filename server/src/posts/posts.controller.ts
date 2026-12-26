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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common'
import { createPostSchema, pageSchema } from '@vibely/shared'
import type { CreatePostInput, PageInput } from '@vibely/shared'
import { CurrentUser } from '../auth/decorators.js'
import type { User } from '../database/entities/index.js'
import { imageInterceptor, imagePipe } from '../storage/image-upload.js'
import { PostsService } from './posts.service.js'

@Controller('posts')
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @Post()
  @UseInterceptors(imageInterceptor('image'))
  create(
    @CurrentUser() user: User,
    @Body({ schema: createPostSchema }) input: CreatePostInput,
    @UploadedFile(imagePipe) image?: Express.Multer.File
  ) {
    return this.posts.create(user, input, image)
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

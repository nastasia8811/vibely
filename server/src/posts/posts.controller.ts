import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common'
import { createPostSchema, pageSchema, postSearchSchema } from '@vibely/shared'
import { CurrentUser } from '../auth/decorators.js'
import { PageDto } from '../common/dto/page.dto.js'
import type { User } from '../database/entities/index.js'
import { imageInterceptor, optionalImage } from '../storage/image-upload.js'
import {
  CreatePostDto,
  PostPageResponseDto,
  PostResponseDto,
  SearchPostsDto,
} from './dto/post.dto.js'
import { LikesService } from './likes.service.js'
import { PostsService } from './posts.service.js'

@Controller()
export class PostsController {
  constructor(
    private readonly posts: PostsService,
    private readonly likes: LikesService
  ) {}

  @Post('posts')
  @UseInterceptors(imageInterceptor())
  create(
    @CurrentUser() user: User,
    @Body({ schema: createPostSchema }) dto: CreatePostDto,
    @UploadedFile(optionalImage) image?: Express.Multer.File
  ): Promise<PostResponseDto> {
    return this.posts.create(user, dto, image)
  }

  @Get('posts')
  search(
    @CurrentUser() user: User,
    @Query({ schema: postSearchSchema }) dto: SearchPostsDto
  ): Promise<PostPageResponseDto> {
    return this.posts.search(user.id, dto)
  }

  @Get('posts/feed')
  getFeed(
    @CurrentUser() user: User,
    @Query({ schema: pageSchema }) page: PageDto
  ): Promise<PostPageResponseDto> {
    return this.posts.getFeed(user.id, page)
  }

  @Get('posts/favorites')
  getFavorites(
    @CurrentUser() user: User,
    @Query({ schema: pageSchema }) page: PageDto
  ): Promise<PostPageResponseDto> {
    return this.posts.getFavorites(user.id, page)
  }

  @Get('users/:username/posts')
  getByAuthor(
    @CurrentUser() user: User,
    @Param('username') username: string,
    @Query({ schema: pageSchema }) page: PageDto
  ): Promise<PostPageResponseDto> {
    return this.posts.getByAuthor(user.id, username, page)
  }

  @Delete('posts/:id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.posts.remove(user.id, id)
  }

  @Put('posts/:id/like')
  @HttpCode(204)
  like(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.likes.like(user.id, id)
  }

  @Delete('posts/:id/like')
  @HttpCode(204)
  unlike(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.likes.unlike(user.id, id)
  }
}

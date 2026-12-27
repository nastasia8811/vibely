import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common'
import { searchSchema, updateProfileSchema } from '@vibely/shared'
import { CurrentUser } from '../auth/decorators.js'
import type { User } from '../database/entities/index.js'
import { imageInterceptor, requiredImage } from '../storage/image-upload.js'
import {
  ProfileResponseDto,
  SearchUsersDto,
  UpdateProfileDto,
  UserResponseDto,
} from './dto/user.dto.js'
import { FollowsService } from './follows.service.js'
import { UsersService } from './users.service.js'

@Controller('users')
export class UsersController {
  constructor(
    private readonly users: UsersService,
    private readonly follows: FollowsService
  ) {}

  @Get()
  search(@Query({ schema: searchSchema }) { search }: SearchUsersDto): Promise<UserResponseDto[]> {
    return this.users.search(search)
  }

  @Get('me/following')
  getFollowing(@CurrentUser() user: User): Promise<UserResponseDto[]> {
    return this.follows.getFollowing(user.id)
  }

  @Patch('me')
  @HttpCode(204)
  update(@CurrentUser() user: User, @Body({ schema: updateProfileSchema }) dto: UpdateProfileDto) {
    return this.users.update(user.id, dto)
  }

  @Put('me/avatar')
  @HttpCode(204)
  @UseInterceptors(imageInterceptor())
  updateAvatar(@CurrentUser() user: User, @UploadedFile(requiredImage) image: Express.Multer.File) {
    return this.users.updateImage(user, 'avatarUrl', image)
  }

  @Put('me/header')
  @HttpCode(204)
  @UseInterceptors(imageInterceptor())
  updateHeader(@CurrentUser() user: User, @UploadedFile(requiredImage) image: Express.Multer.File) {
    return this.users.updateImage(user, 'headerUrl', image)
  }

  @Get(':username')
  getProfile(
    @CurrentUser() user: User,
    @Param('username') username: string
  ): Promise<ProfileResponseDto> {
    return this.users.getProfile(user.id, username)
  }

  @Put(':username/follow')
  @HttpCode(204)
  follow(@CurrentUser() user: User, @Param('username') username: string) {
    return this.follows.follow(user.id, username)
  }

  @Delete(':username/follow')
  @HttpCode(204)
  unfollow(@CurrentUser() user: User, @Param('username') username: string) {
    return this.follows.unfollow(user.id, username)
  }
}

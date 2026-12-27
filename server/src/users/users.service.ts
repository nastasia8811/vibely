import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { ILike, Repository } from 'typeorm'
import { AppError } from '../common/app-error.js'
import { Follow, User } from '../database/entities/index.js'
import { isUniqueViolation } from '../database/postgres-errors.js'
import { toLikePattern } from '../database/to-like-pattern.js'
import { StorageService } from '../storage/storage.service.js'
import type { ProfileResponseDto, UpdateProfileDto, UserResponseDto } from './dto/user.dto.js'
import { toUserDto } from './to-user-dto.js'

const SEARCH_LIMIT = 20

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Follow) private readonly follows: Repository<Follow>,
    private readonly storage: StorageService
  ) {}

  async getByUsername(username: string) {
    const user = await this.users.findOneBy({ username: username.toLowerCase() })
    if (!user) throw new AppError('NOT_FOUND', 'User not found')
    return user
  }

  async getProfile(viewerId: string, username: string): Promise<ProfileResponseDto> {
    const user = await this.getByUsername(username)
    const [followersCount, followingCount, isFollowing] = await Promise.all([
      this.follows.countBy({ followingId: user.id }),
      this.follows.countBy({ followerId: user.id }),
      this.follows.existsBy({ followerId: viewerId, followingId: user.id }),
    ])

    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      headerUrl: user.headerUrl,
      createdAt: user.createdAt.toISOString(),
      followersCount,
      followingCount,
      isFollowing,
    }
  }

  async search(search: string): Promise<UserResponseDto[]> {
    const pattern = ILike(toLikePattern(search))
    const users = await this.users.find({
      where: [
        { username: pattern, emailVerified: true },
        { displayName: pattern, emailVerified: true },
      ],
      order: { username: 'ASC' },
      take: SEARCH_LIMIT,
    })
    return users.map(toUserDto)
  }

  async update(userId: string, dto: UpdateProfileDto) {
    try {
      await this.users.update(userId, dto)
    } catch (error) {
      if (isUniqueViolation(error)) throw new AppError('CONFLICT', 'Username is already taken')
      throw error
    }
  }

  async updateImage(user: User, field: 'avatarUrl' | 'headerUrl', image: Express.Multer.File) {
    const url = await this.storage.upload('profiles', image)
    await this.users.update(user.id, { [field]: url })

    const oldUrl = user[field]
    if (oldUrl) await this.storage.remove(oldUrl)
  }
}

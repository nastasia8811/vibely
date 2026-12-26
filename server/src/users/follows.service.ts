import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { AppError } from '../common/app-error.js'
import { Follow } from '../database/entities/index.js'
import { toUserPreview } from './to-user-preview.js'
import { UsersService } from './users.service.js'

@Injectable()
export class FollowsService {
  constructor(
    @InjectRepository(Follow) private readonly follows: Repository<Follow>,
    private readonly users: UsersService
  ) {}

  async follow(followerId: string, username: string) {
    const { id: followingId } = await this.users.getByUsername(username)
    if (followerId === followingId) throw new AppError('BAD_REQUEST', "You can't follow yourself")

    await this.follows.upsert({ followerId, followingId }, ['followerId', 'followingId'])
  }

  async unfollow(followerId: string, username: string) {
    const { id: followingId } = await this.users.getByUsername(username)
    await this.follows.delete({ followerId, followingId })
  }

  async getFollowing(followerId: string) {
    const follows = await this.follows.find({
      where: { followerId },
      relations: { following: true },
      order: { createdAt: 'DESC' },
    })
    return follows.map(follow => toUserPreview(follow.following))
  }
}

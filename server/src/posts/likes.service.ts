import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { In, Repository } from 'typeorm'
import { AppError } from '../common/app-error.js'
import { Post, PostLike } from '../database/entities/index.js'

export interface LikeInfo {
  likesCount: number
  isLiked: boolean
}

@Injectable()
export class LikesService {
  constructor(
    @InjectRepository(PostLike) private readonly likes: Repository<PostLike>,
    @InjectRepository(Post) private readonly posts: Repository<Post>
  ) {}

  async like(userId: string, postId: string) {
    if (!(await this.posts.existsBy({ id: postId }))) {
      throw new AppError('NOT_FOUND', 'Post not found')
    }
    await this.likes.upsert({ userId, postId }, ['userId', 'postId'])
  }

  async unlike(userId: string, postId: string) {
    await this.likes.delete({ userId, postId })
  }

  async getInfo(userId: string, postIds: string[]) {
    const rows = await this.likes
      .createQueryBuilder('like')
      .select('like.postId', 'postId')
      .addSelect('COUNT(*)::int', 'likesCount')
      .addSelect('BOOL_OR(like.userId = :userId)', 'isLiked')
      .where({ postId: In(postIds) })
      .setParameters({ userId })
      .groupBy('like.postId')
      .getRawMany<LikeInfo & { postId: string }>()

    return new Map<string, LikeInfo>(rows.map(row => [row.postId, row]))
  }
}

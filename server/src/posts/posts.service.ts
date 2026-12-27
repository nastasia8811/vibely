import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import type { SelectQueryBuilder } from 'typeorm'
import { AppError } from '../common/app-error.js'
import type { PageDto } from '../common/dto/page.dto.js'
import { Follow, Post, PostLike } from '../database/entities/index.js'
import type { User } from '../database/entities/index.js'
import { toLikePattern } from '../database/to-like-pattern.js'
import { toPage } from '../database/to-page.js'
import { RealtimeGateway } from '../realtime/realtime.gateway.js'
import { StorageService } from '../storage/storage.service.js'
import { toUserDto } from '../users/to-user-dto.js'
import type {
  CreatePostDto,
  PostPageResponseDto,
  PostResponseDto,
  SearchPostsDto,
} from './dto/post.dto.js'
import { LikesService } from './likes.service.js'
import type { LikeInfo } from './likes.service.js'

const PAGE_SIZE = 10
const NO_LIKES: LikeInfo = { likesCount: 0, isLiked: false }

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post) private readonly posts: Repository<Post>,
    @InjectRepository(Follow) private readonly follows: Repository<Follow>,
    private readonly likes: LikesService,
    private readonly storage: StorageService,
    private readonly realtime: RealtimeGateway
  ) {}

  async create(author: User, { text }: CreatePostDto, image?: Express.Multer.File) {
    const imageUrl = image ? await this.storage.upload('posts', image) : null
    const post = this.toDto(await this.posts.save({ author, text, imageUrl }))

    const followers = await this.follows.findBy({ followingId: author.id })
    const readerIds = [author.id, ...followers.map(follow => follow.followerId)]
    this.realtime.send(readerIds, 'post:new', post)
    return post
  }

  async remove(userId: string, postId: string) {
    const post = await this.posts.findOneBy({ id: postId })
    if (!post) throw new AppError('NOT_FOUND', 'Post not found')
    if (post.authorId !== userId) throw new AppError('FORBIDDEN', 'You can delete only your posts')

    await this.posts.delete(postId)
    if (post.imageUrl) await this.storage.remove(post.imageUrl)
  }

  getFeed(userId: string, { cursor }: PageDto) {
    const query = this.createQuery()
      .leftJoin(
        Follow,
        'follow',
        'follow.followingId = post.authorId AND follow.followerId = :userId'
      )
      .where('(post.authorId = :userId OR follow.followerId IS NOT NULL)', { userId })

    return this.getPage(query, userId, cursor)
  }

  getFavorites(userId: string, { cursor }: PageDto) {
    const query = this.createQuery().innerJoin(
      PostLike,
      'favorite',
      'favorite.postId = post.id AND favorite.userId = :userId',
      { userId }
    )

    return this.getPage(query, userId, cursor)
  }

  getByAuthor(userId: string, username: string, { cursor }: PageDto) {
    const query = this.createQuery().where('author.username = :username', {
      username: username.toLowerCase(),
    })

    return this.getPage(query, userId, cursor)
  }

  search(userId: string, { search, cursor }: SearchPostsDto) {
    const query = this.createQuery().where(
      '(post.text ILIKE :pattern OR author.username ILIKE :pattern OR author.displayName ILIKE :pattern)',
      { pattern: toLikePattern(search) }
    )

    return this.getPage(query, userId, cursor)
  }

  private createQuery() {
    return this.posts
      .createQueryBuilder('post')
      .innerJoinAndSelect('post.author', 'author')
      .orderBy('post.createdAt', 'DESC')
      .addOrderBy('post.id', 'DESC')
      .limit(PAGE_SIZE + 1)
  }

  private async getPage(
    query: SelectQueryBuilder<Post>,
    userId: string,
    cursor: PageDto['cursor']
  ): Promise<PostPageResponseDto> {
    if (cursor) query.andWhere('(post.createdAt, post.id) < (:createdAt, :id)', cursor)

    const posts = await query.getMany()
    const postIds = posts.map(post => post.id)
    const likes = await this.likes.getInfo(userId, postIds)

    return toPage(
      posts.map(post => this.toDto(post, likes.get(post.id))),
      PAGE_SIZE
    )
  }

  private toDto(post: Post, { likesCount, isLiked } = NO_LIKES): PostResponseDto {
    const { id, text, imageUrl, createdAt, author } = post
    return {
      id,
      text,
      imageUrl,
      createdAt: createdAt.toISOString(),
      author: toUserDto(author),
      likesCount,
      isLiked,
    }
  }
}

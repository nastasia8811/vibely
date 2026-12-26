import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import type { CreatePostInput, Page, PageInput, PostView } from '@vibely/shared'
import { Repository } from 'typeorm'
import { AppError } from '../common/app-error.js'
import { Follow, Post } from '../database/entities/index.js'
import type { User } from '../database/entities/index.js'
import { StorageService } from '../storage/storage.service.js'

const PAGE_SIZE = 10

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post) private readonly posts: Repository<Post>,
    private readonly storage: StorageService
  ) {}

  async create(author: User, { text }: CreatePostInput, image?: Express.Multer.File) {
    const imageUrl = image ? await this.storage.upload('posts', image) : null
    const post = await this.posts.save({ author, text, imageUrl })
    return this.toView(post)
  }

  async remove(userId: string, postId: string) {
    const post = await this.posts.findOneBy({ id: postId })
    if (!post) throw new AppError('NOT_FOUND', 'Post not found')
    if (post.authorId !== userId) throw new AppError('FORBIDDEN', 'You can delete only your posts')

    await this.posts.delete(postId)
    if (post.imageUrl) await this.storage.remove(post.imageUrl)
  }

  async getFeed(userId: string, { cursor }: PageInput): Promise<Page<PostView>> {
    const query = this.posts
      .createQueryBuilder('post')
      .innerJoinAndSelect('post.author', 'author')
      .leftJoin(
        Follow,
        'follow',
        'follow.followingId = post.authorId AND follow.followerId = :userId'
      )
      .where('(post.authorId = :userId OR follow.followerId IS NOT NULL)', { userId })
      .orderBy('post.createdAt', 'DESC')
      .addOrderBy('post.id', 'DESC')
      .limit(PAGE_SIZE + 1)

    if (cursor) query.andWhere('(post.createdAt, post.id) < (:createdAt, :id)', cursor)

    const posts = await query.getMany()
    const items = posts.slice(0, PAGE_SIZE).map(post => this.toView(post))
    const last = items.at(-1)
    const hasMore = posts.length > PAGE_SIZE

    return { items, nextCursor: hasMore && last ? `${last.createdAt}_${last.id}` : null }
  }

  private toView({ id, text, imageUrl, createdAt, author }: Post): PostView {
    const { id: authorId, username, displayName, avatarUrl } = author
    return {
      id,
      text,
      imageUrl,
      createdAt: createdAt.toISOString(),
      author: { id: authorId, username, displayName, avatarUrl },
    }
  }
}

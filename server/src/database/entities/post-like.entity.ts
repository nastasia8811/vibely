import { CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm'
import { Post } from './post.entity.js'
import { User } from './user.entity.js'

@Entity('likes')
@Index(['postId'])
export class PostLike {
  @PrimaryColumn({ type: 'uuid' })
  userId!: string

  @PrimaryColumn({ type: 'uuid' })
  postId!: string

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User

  @ManyToOne(() => Post, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'postId' })
  post!: Post

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date
}

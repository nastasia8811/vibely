import {
  Check,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm'
import { User } from './user.entity.js'

@Entity('follows')
@Check('CHK_follows_not_self', '"followerId" <> "followingId"')
@Index(['followingId'])
export class Follow {
  @PrimaryColumn({ type: 'uuid' })
  followerId!: string

  @PrimaryColumn({ type: 'uuid' })
  followingId!: string

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'followerId' })
  follower!: User

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'followingId' })
  following!: User

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date
}

import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { User } from './user.entity.js'

@Entity('posts')
@Index(['authorId', 'createdAt'])
export class Post {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'uuid' })
  authorId!: string

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'authorId' })
  author!: User

  @Column({ type: 'varchar', length: 280 })
  text!: string

  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl!: string | null

  @CreateDateColumn({ type: 'timestamptz', precision: 3 })
  createdAt!: Date
}

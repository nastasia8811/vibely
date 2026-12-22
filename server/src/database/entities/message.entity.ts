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

@Entity('messages')
@Index(['senderId', 'recipientId', 'createdAt'])
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'uuid' })
  senderId!: string

  @Column({ type: 'uuid' })
  recipientId!: string

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'senderId' })
  sender!: User

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recipientId' })
  recipient!: User

  @Column({ type: 'varchar', length: 1000 })
  text!: string

  @CreateDateColumn({ type: 'timestamptz', precision: 3 })
  createdAt!: Date

  @Column({ type: 'timestamptz', nullable: true })
  readAt!: Date | null
}

import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm'
import { User } from './user.entity.js'

export const EMAIL_TOKEN_TYPES = ['verify', 'reset'] as const
export type EmailTokenType = (typeof EMAIL_TOKEN_TYPES)[number]

@Entity('email_tokens')
export class EmailToken {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'uuid' })
  userId!: string

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User

  @Column({ type: 'enum', enum: [...EMAIL_TOKEN_TYPES] })
  type!: EmailTokenType

  @Column({ type: 'varchar', length: 64, unique: true })
  tokenHash!: string

  @Column({ type: 'timestamptz' })
  expiresAt!: Date

  @Column({ type: 'timestamptz', nullable: true })
  usedAt!: Date | null
}

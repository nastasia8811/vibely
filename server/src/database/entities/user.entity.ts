import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string

  @Column({ type: 'varchar', length: 20, unique: true })
  username!: string

  @Column({ type: 'varchar', length: 50 })
  displayName!: string

  @Column({ type: 'varchar', length: 255, select: false })
  passwordHash!: string

  @Column({ type: 'varchar', length: 500, nullable: true })
  avatarUrl!: string | null

  @Column({ type: 'varchar', length: 500, nullable: true })
  headerUrl!: string | null

  @Column({ type: 'boolean', default: false })
  emailVerified!: boolean

  @Column({ type: 'int', default: 0 })
  tokenVersion!: number

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date
}

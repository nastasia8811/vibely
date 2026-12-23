import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import type { RegisterInput } from '@vibely/shared'
import { hash } from 'argon2'
import { QueryFailedError, Repository } from 'typeorm'
import { AppError } from '../common/app-error.js'
import { User } from '../database/entities/index.js'

const UNIQUE_VIOLATION = '23505'

@Injectable()
export class AuthService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  async register({ password, ...profile }: RegisterInput) {
    const passwordHash = await hash(password)

    try {
      const { id, username } = await this.users.save({ ...profile, passwordHash })
      return { id, username }
    } catch (error) {
      if (error instanceof QueryFailedError && error.driverError.code === UNIQUE_VIOLATION) {
        throw new AppError('CONFLICT', 'Email or username is already taken')
      }
      throw error
    }
  }
}

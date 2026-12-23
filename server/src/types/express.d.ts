import type { User } from '../database/entities/user.entity.js'

declare module 'express-serve-static-core' {
  interface Request {
    requestId: string
    user: User
  }
}

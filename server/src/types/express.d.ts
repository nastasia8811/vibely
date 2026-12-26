import type { TokenPayload } from '../auth/sessions.service.js'
import type { User } from '../database/entities/user.entity.js'

declare module 'express-serve-static-core' {
  interface Request {
    requestId: string
    user: User
    tokenPayload: TokenPayload
  }
}

import type { z } from 'zod'
import { registerSchema } from './auth.js'
import type { UserPreview } from './posts.js'

export const updateProfileSchema = registerSchema
  .pick({ username: true, displayName: true })
  .partial()
  .refine(input => Object.keys(input).length > 0, 'Nothing to update')

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>

export interface CurrentUserView extends UserPreview {
  email: string
  headerUrl: string | null
}

export interface UserProfile extends UserPreview {
  headerUrl: string | null
  createdAt: string
  followersCount: number
  followingCount: number
  isFollowing: boolean
}

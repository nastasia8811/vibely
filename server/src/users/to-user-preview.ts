import type { UserPreview } from '@vibely/shared'
import type { User } from '../database/entities/index.js'

export const toUserPreview = ({ id, username, displayName, avatarUrl }: User): UserPreview => ({
  id,
  username,
  displayName,
  avatarUrl,
})

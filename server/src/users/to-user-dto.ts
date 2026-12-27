import type { User } from '../database/entities/index.js'
import type { UserResponseDto } from './dto/user.dto.js'

export const toUserDto = ({ id, username, displayName, avatarUrl }: User): UserResponseDto => ({
  id,
  username,
  displayName,
  avatarUrl,
})

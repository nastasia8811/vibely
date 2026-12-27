import type { SearchInput, UpdateProfileInput, UserPreview, UserProfile } from '@vibely/shared'

export class UpdateProfileDto implements UpdateProfileInput {
  username?: string
  displayName?: string
}

export class SearchUsersDto implements SearchInput {
  search: string
}

export class UserResponseDto implements UserPreview {
  id: string
  username: string
  displayName: string
  avatarUrl: string | null
}

export class ProfileResponseDto extends UserResponseDto implements UserProfile {
  headerUrl: string | null
  createdAt: string
  followersCount: number
  followingCount: number
  isFollowing: boolean
}

import type { CreatePostInput, Page, PostSearchInput, PostView } from '@vibely/shared'
import { PageDto } from '../../common/dto/page.dto.js'
import { UserResponseDto } from '../../users/dto/user.dto.js'

export class CreatePostDto implements CreatePostInput {
  text: string
}

export class SearchPostsDto extends PageDto implements PostSearchInput {
  search: string
}

export class PostResponseDto implements PostView {
  id: string
  text: string
  imageUrl: string | null
  createdAt: string
  author: UserResponseDto
  likesCount: number
  isLiked: boolean
}

export class PostPageResponseDto implements Page<PostView> {
  items: PostResponseDto[]
  nextCursor: string | null
}

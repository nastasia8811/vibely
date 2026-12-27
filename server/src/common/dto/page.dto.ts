import type { PageInput } from '@vibely/shared'

export class PageDto implements PageInput {
  cursor?: { createdAt: string; id: string }
}

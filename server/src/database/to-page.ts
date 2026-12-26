import type { Page } from '@vibely/shared'

interface PageItem {
  id: string
  createdAt: string
}

export function toPage<Item extends PageItem>(found: Item[], size: number): Page<Item> {
  const items = found.slice(0, size)
  const last = items.at(-1)
  const hasMore = found.length > size

  return { items, nextCursor: hasMore && last ? `${last.createdAt}_${last.id}` : null }
}

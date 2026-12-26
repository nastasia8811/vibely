import { toPage } from './to-page.js'

const createItems = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: `id-${index}`,
    createdAt: '2026-12-26T10:00:00.000Z',
  }))

describe('toPage', () => {
  it('returns a cursor of the last item when there are more items', () => {
    const page = toPage(createItems(4), 3)

    expect(page.items).toHaveLength(3)
    expect(page.nextCursor).toBe('2026-12-26T10:00:00.000Z_id-2')
  })

  it('returns no cursor on the last page', () => {
    expect(toPage(createItems(3), 3).nextCursor).toBeNull()
  })
})

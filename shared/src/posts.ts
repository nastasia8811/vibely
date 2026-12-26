import { z } from 'zod'

export const createPostSchema = z.strictObject({
  text: z.string().trim().min(1, 'Write something first').max(280),
})

export const pageSchema = z.object({
  cursor: z
    .string()
    .transform(value => {
      const [createdAt, id] = value.split('_')
      return { createdAt, id }
    })
    .pipe(z.object({ createdAt: z.iso.datetime(), id: z.uuid() }))
    .optional(),
})

export type CreatePostInput = z.infer<typeof createPostSchema>
export type PageInput = z.infer<typeof pageSchema>

export interface Page<T> {
  items: T[]
  nextCursor: string | null
}

export interface UserPreview {
  id: string
  username: string
  displayName: string
  avatarUrl: string | null
}

export interface PostView {
  id: string
  text: string
  imageUrl: string | null
  createdAt: string
  author: UserPreview
}

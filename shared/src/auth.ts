import { z } from 'zod'

export const registerSchema = z.strictObject({
  email: z.email().max(255).toLowerCase(),
  username: z
    .string()
    .regex(/^[a-z0-9_]{3,20}$/i, 'Use 3-20 letters, digits or underscores')
    .toLowerCase(),
  displayName: z.string().trim().min(1).max(50),
  password: z.string().min(8).max(128),
})

export type RegisterInput = z.infer<typeof registerSchema>

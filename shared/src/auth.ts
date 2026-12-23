import { z } from 'zod'

const email = z.email().max(255).toLowerCase()

export const registerSchema = z.strictObject({
  email,
  username: z
    .string()
    .regex(/^[a-z0-9_]{3,20}$/i, 'Use 3-20 letters, digits or underscores')
    .toLowerCase(),
  displayName: z.string().trim().min(1).max(50),
  password: z.string().min(8).max(128),
})

export const emailSchema = z.strictObject({ email })
export const tokenSchema = z.strictObject({ token: z.string().min(1).max(100) })

export type RegisterInput = z.infer<typeof registerSchema>
export type EmailInput = z.infer<typeof emailSchema>
export type TokenInput = z.infer<typeof tokenSchema>

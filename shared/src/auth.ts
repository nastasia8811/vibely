import { z } from 'zod'

const email = z.email('Enter a valid email').max(255).toLowerCase()
const password = z.string().min(8, 'Use at least 8 characters').max(128)

export const registerSchema = z.strictObject({
  email,
  username: z
    .string()
    .regex(/^[a-z0-9_]{3,20}$/i, 'Use 3-20 letters, digits or underscores')
    .toLowerCase(),
  displayName: z.string().trim().min(1, 'Enter a name').max(50),
  password,
})

export const loginSchema = z.strictObject({
  login: z.string().trim().toLowerCase().min(1, 'Enter your username or email').max(255),
  password: z.string().min(1, 'Enter your password').max(128),
  rememberMe: z.boolean().default(false),
})

export const emailSchema = z.strictObject({ email })
export const tokenSchema = z.strictObject({ token: z.string().min(1).max(100) })
export const resetPasswordSchema = tokenSchema.extend({ password })

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type EmailInput = z.infer<typeof emailSchema>
export type TokenInput = z.infer<typeof tokenSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>

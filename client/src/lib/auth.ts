import { useQuery } from '@tanstack/react-query'
import type {
  EmailInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  TokenInput,
} from '@vibely/shared'
import { api } from './api'
import { useToken } from './session'

export interface Me {
  id: string
  email: string
  username: string
  displayName: string
  avatarUrl: string | null
  headerUrl: string | null
}

export const register = (input: RegisterInput) => api('/auth/register', 'POST', input)
export const login = (input: LoginInput) => api<{ token: string }>('/auth/login', 'POST', input)
export const logout = () => api('/auth/logout', 'POST')
export const verifyEmail = (input: TokenInput) => api('/auth/verify-email', 'POST', input)
export const resendVerification = (input: EmailInput) =>
  api('/auth/resend-verification', 'POST', input)
export const forgotPassword = (input: EmailInput) => api('/auth/forgot-password', 'POST', input)
export const resetPassword = (input: ResetPasswordInput) =>
  api('/auth/reset-password', 'POST', input)

export function useMe() {
  const token = useToken()
  return useQuery({ queryKey: ['me'], queryFn: () => api<Me>('/auth/me'), enabled: !!token })
}

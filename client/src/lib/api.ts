import { getToken, setToken } from './session'

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message)
  }
}

export async function api<T = void>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = getToken()
  const headers = new Headers()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (body && !(body instanceof FormData)) headers.set('Content-Type', 'application/json')

  const response = await fetch(API_URL + path, {
    method,
    headers,
    credentials: 'include',
    body: body instanceof FormData ? body : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.")
  })

  if (response.ok) return response.status === 204 ? (undefined as T) : response.json()

  if (response.status === 401 && token) setToken(null)
  const error = await response.json().catch(() => null)
  throw new ApiError(response.status, error?.message ?? 'Something went wrong. Try again.')
}

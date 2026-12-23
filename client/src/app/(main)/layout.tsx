'use client'

import { useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import { Wordmark } from '@/components/wordmark'
import { logout, useMe } from '@/lib/auth'
import { setToken, useToken } from '@/lib/session'
import { useRedirect } from '@/lib/use-redirect'

export default function MainLayout({ children }: LayoutProps<'/'>) {
  const token = useToken()
  const queryClient = useQueryClient()
  const { data: me } = useMe()
  useRedirect('/login', token === null)

  async function handleLogout() {
    await logout().catch(() => null)
    setToken(null)
    queryClient.clear()
  }

  if (!token) return null

  return (
    <>
      <header className='bg-aqua text-berry'>
        <div className='mx-auto flex h-16 max-w-3xl items-center justify-between px-4'>
          <Link href='/'>
            <Wordmark className='text-2xl font-extrabold' />
          </Link>
          <div className='flex items-center gap-5 font-medium'>
            <span>{me?.displayName}</span>
            <button onClick={handleLogout} className='hover:underline'>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className='mx-auto max-w-3xl px-4 py-8'>{children}</main>
    </>
  )
}

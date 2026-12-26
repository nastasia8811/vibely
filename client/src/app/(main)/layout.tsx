'use client'

import { MainHeader } from '@/components/main-header'
import { useToken } from '@/lib/session'
import { useRealtime } from '@/lib/use-realtime'
import { useRedirect } from '@/lib/use-redirect'

export default function MainLayout({ children }: LayoutProps<'/'>) {
  const token = useToken()
  useRedirect('/login', token === null)
  useRealtime(token)

  if (!token) return null

  return (
    <>
      <MainHeader />
      <main className='mx-auto max-w-2xl px-4 py-8'>{children}</main>
    </>
  )
}

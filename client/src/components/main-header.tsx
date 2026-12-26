'use client'

import { useQueryClient } from '@tanstack/react-query'
import Form from 'next/form'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout, useMe } from '@/lib/auth'
import { useConversations } from '@/lib/messages'
import { setToken } from '@/lib/session'
import { Wordmark } from './wordmark'

export function MainHeader() {
  const queryClient = useQueryClient()
  const pathname = usePathname()
  const { data: me } = useMe()
  const { data: conversations = [] } = useConversations()
  const unreadCount = conversations.reduce((sum, { unreadCount }) => sum + unreadCount, 0)

  const links = [
    { href: '/', label: 'Feed' },
    { href: '/favorites', label: 'Favorites' },
    { href: '/messages', label: 'Messages', badge: unreadCount },
    { href: me ? `/users/${me.username}` : '/', label: 'Profile' },
  ] as const

  async function handleLogout() {
    await logout().catch(() => null)
    setToken(null)
    queryClient.clear()
  }

  return (
    <header className='sticky top-0 z-10 bg-aqua text-berry'>
      <div className='mx-auto max-w-2xl px-4 pt-3'>
        <div className='flex items-center justify-between gap-4'>
          <Link href='/'>
            <Wordmark className='text-2xl font-extrabold' />
          </Link>
          <Form action='/search' className='w-full max-w-72'>
            <input
              type='search'
              name='q'
              required
              maxLength={100}
              aria-label='Search people and posts'
              placeholder='Search people and posts'
              className='h-10 w-full rounded-full bg-white px-4 text-ink placeholder:text-muted'
            />
          </Form>
        </div>
        <nav className='flex items-center gap-4 text-sm font-medium sm:gap-6 sm:text-base'>
          {links.map(({ href, label, ...link }) => (
            <Link
              key={label}
              href={href}
              aria-current={pathname === href ? 'page' : undefined}
              className='flex h-11 items-center gap-1 border-b-3 border-transparent hover:border-berry/40 aria-[current=page]:border-berry'
            >
              {label}
              {'badge' in link && link.badge > 0 && (
                <span className='rounded-full bg-berry px-1.5 text-xs leading-5 text-white'>
                  {link.badge}
                  <span className='sr-only'> unread</span>
                </span>
              )}
            </Link>
          ))}
          <button onClick={handleLogout} className='ml-auto h-11 hover:underline'>
            Log out
          </button>
        </nav>
      </div>
    </header>
  )
}

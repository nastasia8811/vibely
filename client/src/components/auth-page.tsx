import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'

export function AuthPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h1 className='mb-6 font-display text-2xl font-semibold'>{title}</h1>
      {children}
    </>
  )
}

export function FormError({ error }: { error: Error | null }) {
  if (!error) return null
  return (
    <p role='alert' className='rounded-lg bg-berry/8 px-3.5 py-2.5 text-berry'>
      {error.message}
    </p>
  )
}

export function TextLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      className='font-medium text-berry underline decoration-aqua decoration-2 underline-offset-4 hover:decoration-berry'
      {...props}
    />
  )
}

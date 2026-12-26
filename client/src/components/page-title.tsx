import type { ReactNode } from 'react'

export const PageTitle = ({ children }: { children: ReactNode }) => (
  <h1 className='font-display text-2xl font-semibold'>{children}</h1>
)

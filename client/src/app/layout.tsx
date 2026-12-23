import type { Metadata } from 'next'
import { Onest, Unbounded } from 'next/font/google'
import { Providers } from './providers'
import './globals.css'

const onest = Onest({ variable: '--font-onest', subsets: ['latin', 'cyrillic'] })
const unbounded = Unbounded({ variable: '--font-unbounded', subsets: ['latin', 'cyrillic'] })

export const metadata: Metadata = {
  title: { default: 'Vibely', template: '%s | Vibely' },
  description: 'Short posts from people you follow',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang='en' className={`${onest.variable} ${unbounded.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

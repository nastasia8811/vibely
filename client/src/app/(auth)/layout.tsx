import { Wordmark } from '@/components/wordmark'

export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className='grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[5fr_6fr] lg:grid-rows-1'>
      <div className='flex flex-col justify-between bg-aqua px-6 py-6 text-berry lg:p-12'>
        <Wordmark className='text-4xl font-extrabold lg:text-[clamp(4rem,8.5vw,9rem)]' />
        <p className='hidden max-w-xs text-xl font-medium lg:block'>
          Short posts from people you follow, the moment they write them.
        </p>
      </div>
      <main className='flex px-6 py-10 lg:items-center lg:px-20'>
        <div className='w-full max-w-sm'>{children}</div>
      </main>
    </div>
  )
}

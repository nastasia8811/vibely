import type { ComponentProps } from 'react'

interface ButtonProps extends ComponentProps<'button'> {
  isPending?: boolean
}

export function Button({ isPending = false, children, className = '', ...props }: ButtonProps) {
  return (
    <button
      disabled={isPending}
      className={`flex h-12 items-center justify-center rounded-full bg-berry px-7 font-semibold text-white transition-colors hover:bg-berry-dark disabled:cursor-default disabled:hover:bg-berry aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-berry ${className}`}
      {...props}
    >
      {isPending ? <PendingWave /> : children}
    </button>
  )
}

function PendingWave() {
  return (
    <span role='status' aria-label='Working' className='flex gap-1.5 text-3xl'>
      {[0, 1, 2].map(index => (
        <span
          key={index}
          className='size-2 rounded-full bg-aqua motion-safe:animate-[wave_0.7s_ease-in-out_infinite]'
          style={{ animationDelay: `${index * 0.12}s` }}
        />
      ))}
    </span>
  )
}

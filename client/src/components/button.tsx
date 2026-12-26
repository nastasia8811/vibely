import type { ComponentProps } from 'react'

const VARIANTS = {
  primary:
    'bg-berry text-white hover:bg-berry-dark disabled:hover:bg-berry aria-disabled:hover:bg-berry',
  secondary: 'border-2 border-berry text-berry hover:bg-mist',
}

export const buttonClass = (variant: keyof typeof VARIANTS) =>
  `flex h-12 items-center justify-center rounded-full px-7 font-semibold transition-colors disabled:cursor-default aria-disabled:cursor-default aria-disabled:opacity-50 ${VARIANTS[variant]}`

interface ButtonProps extends Omit<ComponentProps<'button'>, 'className'> {
  isPending?: boolean
  variant?: keyof typeof VARIANTS
}

export function Button({
  isPending = false,
  variant = 'primary',
  children,
  ...props
}: ButtonProps) {
  return (
    <button disabled={isPending} className={buttonClass(variant)} {...props}>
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

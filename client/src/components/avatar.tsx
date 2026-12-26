export function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className='flex size-11 shrink-0 items-center justify-center rounded-full bg-aqua font-display text-lg font-bold text-berry'
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

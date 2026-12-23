import { useId } from 'react'
import type { ComponentProps } from 'react'

interface FieldProps extends ComponentProps<'input'> {
  label: string
  hint?: string
  error?: string
}

export function Field({ label, hint, error, ...props }: FieldProps) {
  const id = useId()
  const note = error ?? hint

  return (
    <div className='flex flex-col gap-1.5'>
      <label htmlFor={id} className='font-medium'>
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={note ? `${id}-note` : undefined}
        className='h-12 rounded-lg border border-line bg-mist px-3.5 focus-visible:border-berry focus-visible:outline-0 aria-invalid:border-berry'
        {...props}
      />
      {note && (
        <p id={`${id}-note`} className={`text-sm ${error ? 'text-berry' : 'text-muted'}`}>
          {note}
        </p>
      )}
    </div>
  )
}

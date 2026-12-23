'use client'

import { emailSchema } from '@vibely/shared'
import type { EmailInput } from '@vibely/shared'
import { useForm } from '@/lib/use-form'
import { FormError } from './auth-page'
import { Button } from './button'
import { Field } from './field'

interface EmailFormProps {
  submit: (input: EmailInput) => Promise<void>
  action: string
  success: string
}

export function EmailForm({ submit, action, success }: EmailFormProps) {
  const form = useForm({ schema: emailSchema, submit })
  if (form.isSuccess) return <p role='status'>{success}</p>

  return (
    <form onSubmit={form.onSubmit} noValidate className='flex flex-col gap-5'>
      <Field
        label='Email'
        name='email'
        type='email'
        autoComplete='email'
        error={form.fieldErrors.email}
      />
      <FormError error={form.error} />
      <Button isPending={form.isPending}>{action}</Button>
    </form>
  )
}

'use client'

import { resetPasswordSchema } from '@vibely/shared'
import { AuthPage, FormError, TextLink } from '@/components/auth-page'
import { Button } from '@/components/button'
import { Field } from '@/components/field'
import { resetPassword } from '@/lib/auth'
import { setToken } from '@/lib/session'
import { useForm } from '@/lib/use-form'
import { useHashToken } from '@/lib/use-hash-token'

export default function ResetPasswordPage() {
  const token = useHashToken()
  const form = useForm({
    schema: resetPasswordSchema,
    submit: resetPassword,
    prepare: values => ({ ...values, token }),
    onSuccess: () => setToken(null),
  })

  if (form.isSuccess) {
    return (
      <AuthPage title='Password changed'>
        <p>
          You were logged out on all devices. <TextLink href='/login'>Log in</TextLink> with the new
          password.
        </p>
      </AuthPage>
    )
  }

  if (token === null) {
    return (
      <AuthPage title='This link is incomplete'>
        <p>
          Open the link from the email again or{' '}
          <TextLink href='/forgot-password'>get a new one</TextLink>.
        </p>
      </AuthPage>
    )
  }

  return (
    <AuthPage title='Choose a new password'>
      <form onSubmit={form.onSubmit} noValidate className='flex flex-col gap-5'>
        <Field
          label='New password'
          name='password'
          type='password'
          autoComplete='new-password'
          hint='At least 8 characters.'
          error={form.fieldErrors.password}
        />
        <FormError error={form.error} />
        {form.isError && <TextLink href='/forgot-password'>Get a new link</TextLink>}
        <Button isPending={form.isPending}>Save password</Button>
      </form>
    </AuthPage>
  )
}

'use client'

import { useQueryClient } from '@tanstack/react-query'
import { loginSchema } from '@vibely/shared'
import { AuthPage, FormError, TextLink } from '@/components/auth-page'
import { Button } from '@/components/button'
import { Field } from '@/components/field'
import { ApiError } from '@/lib/api'
import { login } from '@/lib/auth'
import { setToken, useToken } from '@/lib/session'
import { useForm } from '@/lib/use-form'
import { useRedirect } from '@/lib/use-redirect'

export default function LoginPage() {
  useRedirect('/', !!useToken())
  const queryClient = useQueryClient()

  const form = useForm({
    schema: loginSchema,
    submit: login,
    prepare: values => ({ ...values, rememberMe: values.rememberMe === 'on' }),
    onSuccess: ({ token }) => {
      queryClient.clear()
      setToken(token)
    },
  })
  const isUnverified = form.error instanceof ApiError && form.error.status === 403

  return (
    <AuthPage title='Log in'>
      <form onSubmit={form.onSubmit} noValidate className='flex flex-col gap-5'>
        <Field
          label='Username or email'
          name='login'
          autoComplete='username'
          autoCapitalize='none'
          error={form.fieldErrors.login}
        />
        <Field
          label='Password'
          name='password'
          type='password'
          autoComplete='current-password'
          error={form.fieldErrors.password}
        />
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <label className='flex cursor-pointer items-center gap-2'>
            <input type='checkbox' name='rememberMe' className='size-4 accent-berry' />
            Remember me
          </label>
          <TextLink href='/forgot-password'>Forgot your password?</TextLink>
        </div>
        <FormError error={form.error} />
        {isUnverified && (
          <TextLink href='/verify-email'>Send the confirmation email again</TextLink>
        )}
        <Button isPending={form.isPending}>Log in</Button>
        <p>
          New to Vibely? <TextLink href='/register'>Create an account</TextLink>
        </p>
      </form>
    </AuthPage>
  )
}

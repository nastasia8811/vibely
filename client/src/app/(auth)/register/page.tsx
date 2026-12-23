'use client'

import { registerSchema } from '@vibely/shared'
import { AuthPage, FormError, TextLink } from '@/components/auth-page'
import { Button } from '@/components/button'
import { Field } from '@/components/field'
import { register } from '@/lib/auth'
import { useToken } from '@/lib/session'
import { useForm } from '@/lib/use-form'
import { useRedirect } from '@/lib/use-redirect'

export default function RegisterPage() {
  useRedirect('/', !!useToken())
  const form = useForm({ schema: registerSchema, submit: register })

  if (form.isSuccess) {
    return (
      <AuthPage title='Check your inbox'>
        <p className='mb-4'>
          We sent a link to <strong>{form.variables.email}</strong>. Open it to confirm your email,
          then log in.
        </p>
        <p>
          No email? Look in spam or <TextLink href='/verify-email'>send it again</TextLink>.
        </p>
      </AuthPage>
    )
  }

  return (
    <AuthPage title='Create your account'>
      <form onSubmit={form.onSubmit} noValidate className='flex flex-col gap-5'>
        <Field
          label='Email'
          name='email'
          type='email'
          autoComplete='email'
          error={form.fieldErrors.email}
        />
        <Field
          label='Username'
          name='username'
          autoComplete='username'
          autoCapitalize='none'
          hint='Letters, digits and underscores. People find you by it.'
          error={form.fieldErrors.username}
        />
        <Field
          label='Display name'
          name='displayName'
          autoComplete='name'
          error={form.fieldErrors.displayName}
        />
        <Field
          label='Password'
          name='password'
          type='password'
          autoComplete='new-password'
          hint='At least 8 characters.'
          error={form.fieldErrors.password}
        />
        <FormError error={form.error} />
        <Button isPending={form.isPending}>Create account</Button>
        <p>
          Already have an account? <TextLink href='/login'>Log in</TextLink>
        </p>
      </form>
    </AuthPage>
  )
}

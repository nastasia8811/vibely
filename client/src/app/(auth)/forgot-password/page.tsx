'use client'

import { AuthPage, TextLink } from '@/components/auth-page'
import { EmailForm } from '@/components/email-form'
import { forgotPassword } from '@/lib/auth'

export default function ForgotPasswordPage() {
  return (
    <AuthPage title='Reset your password'>
      <p className='mb-5'>Enter the email you signed up with, and we will send you a link.</p>
      <EmailForm
        submit={forgotPassword}
        action='Send link'
        success='If this email has an account, the link is on its way. It works for 1 hour.'
      />
      <p className='mt-5'>
        <TextLink href='/login'>Back to log in</TextLink>
      </p>
    </AuthPage>
  )
}

'use client'

import { useQuery } from '@tanstack/react-query'
import { AuthPage, FormError, TextLink } from '@/components/auth-page'
import { EmailForm } from '@/components/email-form'
import { resendVerification, verifyEmail } from '@/lib/auth'
import { useHashToken } from '@/lib/use-hash-token'

export default function VerifyEmailPage() {
  const token = useHashToken()
  const verification = useQuery({
    queryKey: ['verify-email', token],
    queryFn: async () => {
      await verifyEmail({ token: token ?? '' })
      return true
    },
    enabled: !!token,
    staleTime: Infinity,
  })

  if (verification.isSuccess) {
    return (
      <AuthPage title='Email confirmed'>
        <p>
          Your account is ready. <TextLink href='/login'>Log in</TextLink>
        </p>
      </AuthPage>
    )
  }

  if (token === undefined || verification.isLoading) {
    return (
      <AuthPage title='Confirming your email'>
        <p role='status'>One moment.</p>
      </AuthPage>
    )
  }

  return (
    <AuthPage title='Confirm your email'>
      <div className='mb-5 flex flex-col gap-4'>
        <FormError error={verification.error} />
        <p>Enter your email, and we will send you a new link.</p>
      </div>
      <EmailForm
        submit={resendVerification}
        action='Send link'
        success='If this email is waiting for confirmation, the link is on its way. It works for 24 hours.'
      />
    </AuthPage>
  )
}

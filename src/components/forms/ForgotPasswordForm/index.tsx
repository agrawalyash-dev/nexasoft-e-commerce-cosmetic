'use client'

import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Message } from '@/components/Message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthShell } from '@/components/AuthShell'
import Link from 'next/link'
import React, { Fragment, useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'

type FormData = {
  email: string
}

export const ForgotPasswordForm: React.FC = () => {
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<FormData>()

  const onSubmit = useCallback(async (data: FormData) => {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/forgot-password`,
      {
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'POST',
      },
    )

    if (response.ok) {
      setSuccess(true)
      setError('')
    } else {
      setError(
        'There was a problem while attempting to send you a password reset email. Please try again.',
      )
    }
  }, [])

  if (success) {
    return (
      <AuthShell
        description="If an account exists for that email, a reset link is on its way. It can take a couple of minutes to arrive, so check your spam folder too."
        title="Check your email"
      >
        <Button asChild variant="outline">
          <Link href="/login">Back to log in</Link>
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      description="Enter the email you signed up with and we will send you a link to set a new password."
      title="Reset your password"
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <Message error={error} />

        <FormItem>
          <Label htmlFor="email">Email</Label>
          <Input
            autoComplete="email"
            id="email"
            {...register('email', { required: 'Enter your email address.' })}
            type="email"
          />
          {errors.email && <FormError message={errors.email.message} />}
        </FormItem>

        <Button className="mt-8 w-full" loading={isSubmitting} size="lg" type="submit">
          {isSubmitting ? 'Sending…' : 'Send reset link'}
        </Button>

        <p className="mt-8 border-t border-line pt-6 text-center text-[0.9375rem] text-taupe">
          Remembered it?{' '}
          <Link
            className="text-cocoa underline decoration-cocoa/30 underline-offset-4 hover:decoration-cocoa"
            href="/login"
          >
            Log in
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}

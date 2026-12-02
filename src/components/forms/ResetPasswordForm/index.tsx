'use client'

import { AuthShell } from '@/components/AuthShell'
import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Message } from '@/components/Message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import React, { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'

type FormData = {
  password: string
  passwordConfirm: string
}

export const ResetPasswordForm: React.FC = () => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token') || ''
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    watch,
  } = useForm<FormData>()

  const onSubmit = useCallback(
    async (data: FormData) => {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/reset-password`,
        {
          body: JSON.stringify({ password: data.password, token }),
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          method: 'POST',
        },
      )

      if (response.ok) {
        setSuccess(true)
        setError('')
        router.refresh()
      } else {
        setError('This reset link is invalid or has expired. Please ask for a new one.')
      }
    },
    [router, token],
  )

  if (!token) {
    return (
      <AuthShell
        description="This page needs the link from your password reset email. Ask for a new one below."
        title="Link missing"
      >
        <Button asChild>
          <Link href="/forgot-password">Send a new reset link</Link>
        </Button>
      </AuthShell>
    )
  }

  if (success) {
    return (
      <AuthShell
        description="Your new password is saved and you are logged in."
        title="Password updated"
      >
        <Button asChild>
          <Link href="/account">Go to my account</Link>
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell description="Choose a new password for your account." title="Set a new password">
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <Message error={error} />

        <FormItem>
          <Label htmlFor="password">New password</Label>
          <Input
            autoComplete="new-password"
            id="password"
            type="password"
            {...register('password', {
              required: 'Enter a new password.',
              minLength: { value: 8, message: 'Use at least 8 characters.' },
            })}
          />
          {errors.password && <FormError message={errors.password.message} />}
        </FormItem>

        <FormItem className="mt-5">
          <Label htmlFor="passwordConfirm">Confirm new password</Label>
          <Input
            autoComplete="new-password"
            id="passwordConfirm"
            type="password"
            {...register('passwordConfirm', {
              required: 'Confirm your new password.',
              validate: (value) => value === watch('password') || 'The passwords do not match.',
            })}
          />
          {errors.passwordConfirm && <FormError message={errors.passwordConfirm.message} />}
        </FormItem>

        <Button className="mt-8 w-full" loading={isSubmitting} size="lg" type="submit">
          {isSubmitting ? 'Saving…' : 'Save new password'}
        </Button>

        {error ? (
          <p className="mt-6 text-center text-[0.9375rem] text-taupe">
            <Link className="text-cocoa underline underline-offset-4" href="/forgot-password">
              Send a new reset link
            </Link>
          </p>
        ) : null}
      </form>
    </AuthShell>
  )
}

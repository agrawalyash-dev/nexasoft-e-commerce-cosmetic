'use client'

import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Message } from '@/components/Message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/providers/Auth'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { getSafeRedirect } from 'payload/shared'
import React, { useCallback, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'

type FormData = {
  email: string
  password: string
  passwordConfirm: string
}

export const CreateAccountForm: React.FC = () => {
  const searchParams = useSearchParams()
  const allParams = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const { login } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<null | string>(null)

  const {
    formState: { errors },
    handleSubmit,
    register,
    watch,
  } = useForm<FormData>()

  const password = useRef({})
  password.current = watch('password', '')

  const onSubmit = useCallback(
    async (data: FormData) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/users`, {
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'POST',
      })

      if (!response.ok) {
        const message = response.statusText || 'There was an error creating the account.'
        setError(message)
        return
      }

      const redirect = getSafeRedirect({
        fallbackTo: `/account?success=${encodeURIComponent('Account created successfully')}`,
        redirectTo: searchParams.get('redirect') ?? '',
      })

      const timer = setTimeout(() => {
        setLoading(true)
      }, 1000)

      try {
        await login(data)
        clearTimeout(timer)
        router.push(redirect)
      } catch (_) {
        clearTimeout(timer)
        setError('There was an error with the credentials provided. Please try again.')
      }
    },
    [login, router, searchParams],
  )

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <Message error={error} />

      <div className="flex flex-col gap-6">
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

        <FormItem>
          <Label htmlFor="password">Password</Label>
          <Input
            autoComplete="new-password"
            id="password"
            {...register('password', { required: 'Choose a password.' })}
            type="password"
          />
          {errors.password && <FormError message={errors.password.message} />}
        </FormItem>

        <FormItem>
          <Label htmlFor="passwordConfirm">Confirm password</Label>
          <Input
            autoComplete="new-password"
            id="passwordConfirm"
            {...register('passwordConfirm', {
              required: 'Type your password again.',
              validate: (value) => value === password.current || 'The passwords do not match.',
            })}
            type="password"
          />
          {errors.passwordConfirm && <FormError message={errors.passwordConfirm.message} />}
        </FormItem>
      </div>

      <Button className="mt-8 w-full" loading={loading} size="lg" type="submit">
        {loading ? 'Creating your account…' : 'Create account'}
      </Button>

      <p className="mt-8 border-t border-line pt-6 text-center text-[0.9375rem] text-taupe">
        Already have an account?{' '}
        <Link
          className="text-cocoa underline decoration-cocoa/30 underline-offset-4 hover:decoration-cocoa"
          href={`/login${allParams}`}
        >
          Log in
        </Link>
      </p>
    </form>
  )
}

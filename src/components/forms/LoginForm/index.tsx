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
import React, { useCallback, useRef } from 'react'
import { useForm } from 'react-hook-form'

type FormData = {
  email: string
  password: string
}

export const LoginForm: React.FC = () => {
  const searchParams = useSearchParams()
  const allParams = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const redirect = useRef(
    getSafeRedirect({
      fallbackTo: '/account',
      redirectTo: searchParams.get('redirect') ?? '',
    }),
  )
  const { login } = useAuth()
  const router = useRouter()
  const [error, setError] = React.useState<null | string>(null)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<FormData>()

  const onSubmit = useCallback(
    async (data: FormData) => {
      try {
        await login(data)
        router.push(redirect.current)
      } catch (_) {
        setError('That email and password do not match. Check them and try again.')
      }
    },
    [login, router],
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
            type="email"
            {...register('email', { required: 'Enter your email address.' })}
          />
          {errors.email && <FormError message={errors.email.message} />}
        </FormItem>

        <FormItem>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              className="text-sm text-taupe underline-offset-4 hover:text-cocoa hover:underline"
              href={`/forgot-password${allParams}`}
            >
              Forgot password?
            </Link>
          </div>
          <Input
            autoComplete="current-password"
            id="password"
            type="password"
            {...register('password', { required: 'Enter your password.' })}
          />
          {errors.password && <FormError message={errors.password.message} />}
        </FormItem>
      </div>

      <Button className="mt-8 w-full" loading={isSubmitting} size="lg" type="submit">
        {isSubmitting ? 'Logging in…' : 'Log in'}
      </Button>

      <p className="mt-8 border-t border-line pt-6 text-center text-[0.9375rem] text-taupe">
        New here?{' '}
        <Link
          className="text-cocoa underline decoration-cocoa/30 underline-offset-4 hover:decoration-cocoa"
          href={`/create-account${allParams}`}
        >
          Create an account
        </Link>
      </p>
    </form>
  )
}

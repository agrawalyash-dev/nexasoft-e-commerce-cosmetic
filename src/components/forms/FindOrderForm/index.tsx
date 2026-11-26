'use client'

import { AuthShell } from '@/components/AuthShell'
import Link from 'next/link'
import { FormError } from '@/components/forms/FormError'
import { FormItem } from '@/components/forms/FormItem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/providers/Auth'
import React, { Fragment, useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { sendOrderAccessEmail } from './sendOrderAccessEmail'

type FormData = {
  email: string
  orderID: string
}

type Props = {
  initialEmail?: string
}

export const FindOrderForm: React.FC<Props> = ({ initialEmail }) => {
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<FormData>({
    defaultValues: {
      email: initialEmail || user?.email,
    },
  })

  const onSubmit = useCallback(async (data: FormData) => {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const result = await sendOrderAccessEmail({
        email: data.email,
        orderID: data.orderID,
      })

      if (result.success) {
        setSuccess(true)
      } else {
        setSubmitError(result.error || 'Something went wrong. Please try again.')
      }
    } catch {
      setSubmitError('Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }, [])

  if (success) {
    return (
      <AuthShell
        description="If an order matches that email and order number, we have sent you a link to view it."
        title="Check your email"
      >
        <Button asChild variant="outline">
          <Link href="/shop">Continue shopping</Link>
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      aside="Ordered as a guest? You can still follow your order here."
      description="Enter the email you used at checkout and your order number. We will email you a link to see your order."
      title="Track your order"
    >
      <form className="flex flex-col gap-6" noValidate onSubmit={handleSubmit(onSubmit)}>
        <FormItem>
          <Label htmlFor="email">Email</Label>
          <Input
            autoComplete="email"
            id="email"
            {...register('email', {
              required: 'Enter the email you used at checkout.',
            })}
            type="email"
          />
          {errors.email && <FormError message={errors.email.message} />}
        </FormItem>
        <FormItem>
          <Label htmlFor="orderID">Order number</Label>
          <Input
            id="orderID"
            {...register('orderID', {
              required: 'Enter your order number.',
            })}
            type="text"
          />
          {errors.orderID && <FormError message={errors.orderID.message} />}
        </FormItem>
        {submitError && <FormError message={submitError} />}
        <Button className="mt-2 w-full" loading={isSubmitting} size="lg" type="submit">
          {isSubmitting ? 'Sending…' : 'Email me the link'}
        </Button>
      </form>
    </AuthShell>
  )
}

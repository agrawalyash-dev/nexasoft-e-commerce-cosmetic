'use client'

import { useAuth } from '@/providers/Auth'
import { Button } from '@/components/ui/button'
import { LogOut } from 'lucide-react'
import Link from 'next/link'
import React, { Fragment, useEffect, useState } from 'react'

export const LogoutPage: React.FC = (props) => {
  const { logout } = useAuth()
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const performLogout = async () => {
      try {
        await logout()
        setSuccess('Logged out successfully.')
      } catch (_) {
        setError('You are already logged out.')
      }
    }

    void performLogout()
  }, [logout])

  if (!error && !success) {
    return <p className="py-24 text-center text-taupe">Logging you out…</p>
  }

  return (
    <div className="flex flex-col items-center py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-petal text-rose-deep">
        <LogOut className="size-7" strokeWidth={1.25} />
      </span>
      <h1 className="mt-6 font-display text-title">
        {success ? 'You are logged out' : 'You were already logged out'}
      </h1>
      <p className="mt-3 text-taupe">See you again soon.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/shop">Keep shopping</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/login">Log in again</Link>
        </Button>
      </div>
    </div>
  )
}

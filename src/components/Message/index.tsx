import { cn } from '@/utilities/cn'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import React from 'react'

export const Message: React.FC<{
  className?: string
  error?: React.ReactNode
  message?: React.ReactNode
  success?: React.ReactNode
  warning?: React.ReactNode
}> = ({ className, error, message, success, warning }) => {
  const messageToRender = message || error || success || warning

  if (!messageToRender) return null

  const Icon = error ? CircleAlert : success ? CircleCheck : warning ? TriangleAlert : Info

  return (
    <div
      className={cn(
        'my-6 flex items-start gap-3 rounded-md border px-4 py-3.5 text-[0.9375rem]',
        error && 'border-[#e5b9b0] bg-error text-[#7a2a22]',
        success && 'border-[#bcd1b8] bg-success text-[#2f4a2c]',
        warning && 'border-[#e6cf9f] bg-warning text-[#5c4413]',
        !error && !success && !warning && 'border-line bg-card text-cocoa',
        className,
      )}
      role={error ? 'alert' : 'status'}
    >
      <Icon className="mt-0.5 size-[1.1rem] shrink-0" strokeWidth={1.75} />
      <div>{messageToRender}</div>
    </div>
  )
}

import * as React from 'react'

import { cn } from '@/utilities/cn'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'flex field-sizing-content min-h-28 w-full rounded-md border border-input bg-card px-4 py-3 text-base text-cocoa transition-colors outline-none placeholder:text-taupe/70 hover:border-taupe/60 focus-visible:border-rose focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-rose/20 aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }

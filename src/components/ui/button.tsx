import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/utilities/cn'
import { Loader2 } from 'lucide-react'

const buttonVariants = cva(
  "relative inline-flex items-center justify-center hover:cursor-pointer gap-2 whitespace-nowrap rounded-full font-medium tracking-[0.01em] transition-colors duration-200 disabled:pointer-events-none disabled:opacity-45 aria-busy:opacity-90! [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: 'bg-cocoa text-ivory hover:bg-rose-deep',
        destructive: 'bg-destructive text-white hover:bg-destructive/90',
        outline: 'border border-cocoa/70 bg-transparent text-cocoa hover:bg-cocoa hover:text-ivory',
        secondary: 'bg-petal text-cocoa hover:bg-petal-deep',
        ghost: 'text-taupe hover:text-cocoa hover:bg-petal [&.active]:text-cocoa',
        link: 'rounded-none px-0 text-cocoa underline decoration-cocoa/30 underline-offset-[6px] hover:decoration-cocoa',
        nav: 'rounded-none text-cocoa/75 hover:text-cocoa [&.active]:text-cocoa p-0',
      },
      size: {
        clear: '',
        default: 'h-12 px-7 text-[0.9375rem] has-[>svg]:px-6',
        sm: 'h-10 px-5 text-sm gap-1.5 has-[>svg]:px-4',
        lg: 'h-14 px-9 text-base has-[>svg]:px-8',
        icon: 'size-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export type ButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** Shows a spinner, disables the button and announces the busy state */
    loading?: boolean
  }

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  if (asChild) {
    return (
      <Slot
        className={cn(buttonVariants({ variant, size, className }))}
        data-slot="button"
        {...props}
      >
        {children}
      </Slot>
    )
  }

  return (
    <button
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, className }), loading && 'cursor-wait')}
      data-slot="button"
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
      {children}
    </button>
  )
}

export { Button, buttonVariants }

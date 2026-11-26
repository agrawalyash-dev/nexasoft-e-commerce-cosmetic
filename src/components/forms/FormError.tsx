import { cn } from '@/utilities/cn'
import { CircleAlert } from 'lucide-react'

type Props = {
  message?: string
  as?: 'p' | 'span'
  className?: string
}

export const FormError: React.FC<Props> = ({ message, as, className }) => {
  const Element = as || 'p'

  if (!message) return null

  return (
    <Element
      className={cn('flex items-center gap-1.5 text-sm text-destructive', className)}
      role="alert"
    >
      <CircleAlert className="size-3.5 shrink-0" strokeWidth={2} />
      {message}
    </Element>
  )
}

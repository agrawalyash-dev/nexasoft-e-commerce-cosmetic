import { OrderStatus as StatusOptions } from '@/payload-types'
import { cn } from '@/utilities/cn'
import { CircleCheck, CircleX, Clock, RotateCcw, Truck, type LucideIcon } from 'lucide-react'

type Props = {
  status: StatusOptions
  className?: string
}

const statuses: Record<string, { label: string; className: string; Icon: LucideIcon }> = {
  processing: {
    label: 'Processing',
    className: 'bg-warning text-[#5c4413]',
    Icon: Clock,
  },
  shipped: {
    label: 'Shipped',
    className: 'bg-petal text-cocoa',
    Icon: Truck,
  },
  completed: {
    label: 'Delivered',
    className: 'bg-success text-[#2f4a2c]',
    Icon: CircleCheck,
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-error text-[#7a2a22]',
    Icon: CircleX,
  },
  refunded: {
    label: 'Refunded',
    className: 'bg-petal text-cocoa',
    Icon: RotateCcw,
  },
}

export const OrderStatus: React.FC<Props> = ({ status, className }) => {
  const config = (status && statuses[status]) || {
    label: status || 'Pending',
    className: 'bg-petal text-cocoa',
    Icon: Clock,
  }
  const { Icon } = config

  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[0.8125rem] font-medium',
        config.className,
        className,
      )}
    >
      <Icon className="size-3.5" strokeWidth={2} />
      {config.label}
    </span>
  )
}

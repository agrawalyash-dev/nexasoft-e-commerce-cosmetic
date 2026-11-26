import { OrderStatus } from '@/components/OrderStatus'
import { Price } from '@/components/Price'
import { Order } from '@/payload-types'
import { formatDateTime } from '@/utilities/formatDateTime'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'

type Props = {
  order: Order
}

export const OrderItem: React.FC<Props> = ({ order }) => {
  const count = order.items?.reduce((total, item) => total + (item.quantity || 0), 0) || 0

  return (
    <Link
      className="group flex items-center justify-between gap-6 rounded-md border border-line bg-card px-5 py-5 transition-colors hover:border-cocoa/40 md:px-6"
      href={`/orders/${order.id}`}
    >
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-display text-xl">Order {`#${order.id}`}</p>
          {order.status && <OrderStatus status={order.status} />}
        </div>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-taupe">
          <time dateTime={order.createdAt}>
            {formatDateTime({ date: order.createdAt, format: 'dd MMM yyyy' })}
          </time>
          <span>
            {count} {count === 1 ? 'item' : 'items'}
          </span>
          {order.amount ? <Price as="span" amount={order.amount} className="text-cocoa" /> : null}
        </p>
      </div>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line transition-colors group-hover:border-cocoa group-hover:bg-cocoa group-hover:text-ivory">
        <ChevronRight className="size-4" strokeWidth={1.5} />
        <span className="sr-only">View order</span>
      </span>
    </Link>
  )
}

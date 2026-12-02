import type { PaymentAdapterClient } from '@payloadcms/plugin-ecommerce/types'

/** Browser side of the Cash on Delivery method. Safe to import in client components. */
export const cashOnDeliveryAdapterClient = (
  args: { label?: string } = {},
): PaymentAdapterClient => ({
  name: 'cod',
  confirmOrder: true,
  initiatePayment: true,
  label: args.label || 'Cash on Delivery',
})

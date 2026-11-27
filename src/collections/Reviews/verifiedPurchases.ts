import type { Payload, PayloadRequest } from 'payload'

import { getRelationshipID, sameID } from './shared'

interface OrderLike {
  id: string | number
  customer?: unknown
  items?: unknown
  status?: unknown
  transactions?: unknown
}

interface TransactionLike {
  id: string | number
  status?: unknown
}

interface VariantLike {
  id: string | number
  product?: unknown
}

const relationshipIDs = (value: unknown): Array<string | number> => {
  if (!Array.isArray(value)) return []

  return value
    .map((entry) => getRelationshipID(entry))
    .filter((id): id is string | number => id !== null)
}

/**
 * A purchase qualifies when the order is completed, or when it is still
 * processing but has a linked transaction that succeeded. Cancelled and
 * refunded orders never qualify.
 */
export const hasVerifiedPurchase = async ({
  customerID,
  payload,
  productID,
  req,
}: {
  customerID: string | number
  payload: Payload
  productID: string | number
  req: PayloadRequest
}): Promise<boolean> => {
  const orders = await payload.find({
    collection: 'orders',
    depth: 0,
    limit: 0,
    overrideAccess: true,
    pagination: false,
    req,
    select: {
      customer: true,
      items: true,
      status: true,
      transactions: true,
    },
    where: {
      and: [
        { customer: { equals: customerID } },
        { status: { in: ['completed', 'processing'] } },
      ],
    },
  })

  const orderDocs = orders.docs as unknown as OrderLike[]
  const processingTransactionIDs = relationshipIDs(
    orderDocs
      .filter((order) => order.status === 'processing')
      .flatMap((order) => order.transactions ?? []),
  )

  let succeededTransactionIDs = new Set<string>()

  if (processingTransactionIDs.length > 0) {
    const transactions = await payload.find({
      collection: 'transactions',
      depth: 0,
      limit: 0,
      overrideAccess: true,
      pagination: false,
      req,
      select: { status: true },
      where: { id: { in: processingTransactionIDs } },
    })

    succeededTransactionIDs = new Set(
      (transactions.docs as unknown as TransactionLike[])
        .filter((transaction) => transaction.status === 'succeeded')
        .map((transaction) => String(transaction.id)),
    )
  }

  const qualifyingOrders = orderDocs.filter(
    (order) =>
      order.status === 'completed' ||
      (order.status === 'processing' &&
        relationshipIDs(order.transactions ?? []).some((id) =>
          succeededTransactionIDs.has(String(id)),
        )),
  )

  const variantIDs: Array<string | number> = []

  for (const order of qualifyingOrders) {
    if (!Array.isArray(order.items)) continue

    for (const rawItem of order.items) {
      if (!rawItem || typeof rawItem !== 'object') continue

      const item = rawItem as { product?: unknown; variant?: unknown }
      if (sameID(getRelationshipID(item.product), productID)) return true

      const variantID = getRelationshipID(item.variant)
      if (variantID !== null) variantIDs.push(variantID)
    }
  }

  if (variantIDs.length === 0) return false

  const variants = await payload.find({
    collection: 'variants',
    depth: 0,
    limit: 0,
    overrideAccess: true,
    pagination: false,
    req,
    select: { product: true },
    where: { id: { in: variantIDs } },
  })

  return (variants.docs as unknown as VariantLike[]).some((variant) =>
    sameID(getRelationshipID(variant.product), productID),
  )
}

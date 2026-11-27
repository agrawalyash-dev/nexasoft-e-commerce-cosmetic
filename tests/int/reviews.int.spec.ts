import type { Payload, PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { listProductReviews, ratingSummary } from '@/collections/Reviews/endpoints'
import {
  assertValidRating,
  getRelationshipID,
  normalizeText,
  sameID,
} from '@/collections/Reviews/shared'
import { hasVerifiedPurchase } from '@/collections/Reviews/verifiedPurchases'
import { Reviews } from '@/collections/Reviews'

type FindArgs = {
  collection: string
  limit?: number
  page?: number
  sort?: string
  where?: Record<string, unknown>
}

type WhereClause = Record<string, unknown>

const relationshipIDs = (value: unknown): Array<string | number> => {
  const values = Array.isArray(value) ? value : [value]

  return values
    .map((entry) => getRelationshipID(entry))
    .filter((id): id is string | number => id !== null)
}

const matchesWhere = (doc: Record<string, unknown>, where?: WhereClause): boolean => {
  if (!where) return true

  if (Array.isArray(where.and)) {
    return (where.and as WhereClause[]).every((clause) => matchesWhere(doc, clause))
  }

  if (Array.isArray(where.or)) {
    return (where.or as WhereClause[]).some((clause) => matchesWhere(doc, clause))
  }

  return Object.entries(where).every(([field, constraint]) => {
    const value = doc[field]

    if (constraint && typeof constraint === 'object' && !Array.isArray(constraint)) {
      return Object.entries(constraint).every(([operator, target]) => {
        if (operator === 'equals') {
          if (relationshipIDs(target).length > 0) {
            return relationshipIDs(value).some((id) =>
              relationshipIDs(target).some((targetID) => sameID(id, targetID)),
            )
          }

          return String(value) === String(target)
        }

        if (operator === 'not_equals') {
          return !relationshipIDs(value).some((id) =>
            relationshipIDs(target).some((targetID) => sameID(id, targetID)),
          )
        }

        if (operator === 'in' && Array.isArray(target)) {
          return relationshipIDs(value).some((id) =>
            target.some((targetID) => sameID(id, getRelationshipID(targetID))),
          )
        }

        return false
      })
    }

    return String(value) === String(constraint)
  })
}

const makeReq = (
  docsByCollection: Record<string, Record<string, unknown>[]>,
  user?: PayloadRequest['user'],
): PayloadRequest => {
  const payload = {
    find: vi.fn(async ({ collection, limit = 0, page = 1, sort, where }: FindArgs) => {
      let docs = (docsByCollection[collection] ?? []).filter((doc) => matchesWhere(doc, where))

      if (sort === '-createdAt') {
        docs = [...docs].sort((left, right) =>
          String(right.createdAt ?? '').localeCompare(String(left.createdAt ?? '')),
        )
      }

      if (limit > 0) {
        const offset = (page - 1) * limit
        docs = docs.slice(offset, offset + limit)
      }

      return { docs, hasNextPage: false, page, totalDocs: docs.length, totalPages: 1 }
    }),
  } as unknown as Payload

  return { payload, user } as PayloadRequest
}

describe('review input validation', () => {
  it('accepts integer ratings from 1 through 5', () => {
    expect([1, 2, 3, 4, 5].every((rating) => assertValidRating(rating) === rating)).toBe(true)
  })

  it('rejects out-of-range and fractional ratings', () => {
    for (const rating of [0, 6, 2.5, '5', null]) {
      expect(() => assertValidRating(rating)).toThrow()
    }
  })

  it('trims optional text and rejects overlong values', () => {
    expect(normalizeText('  Great product  ', 200, 'Title')).toBe('Great product')
    expect(() => normalizeText('x'.repeat(201), 200, 'Title')).toThrow()
  })

  it('extracts IDs from scalar and populated relationships', () => {
    expect(getRelationshipID('123')).toBe('123')
    expect(getRelationshipID(123)).toBe(123)
    expect(getRelationshipID({ id: 456 })).toBe(456)
    expect(getRelationshipID({ value: 456 })).toBeNull()
  })
})

describe('verified purchases', () => {
  it('recognizes a completed order containing the product', async () => {
    const req = makeReq({
      orders: [
        {
          id: 'order-1',
          status: 'completed',
          customer: 'customer-1',
          items: [{ product: 'product-1' }],
          transactions: [],
        },
      ],
    })

    await expect(
      hasVerifiedPurchase({
        customerID: 'customer-1',
        payload: req.payload,
        productID: 'product-1',
        req,
      }),
    ).resolves.toBe(true)
  })

  it('recognizes a paid processing order that contains the product by variant', async () => {
    const req = makeReq({
      orders: [
        {
          id: 'order-2',
          status: 'processing',
          customer: 'customer-1',
          items: [{ product: null, variant: 'variant-1' }],
          transactions: ['transaction-1'],
        },
      ],
      transactions: [{ id: 'transaction-1', status: 'succeeded' }],
      variants: [{ id: 'variant-1', product: 'product-1' }],
    })

    await expect(
      hasVerifiedPurchase({
        customerID: 'customer-1',
        payload: req.payload,
        productID: 'product-1',
        req,
      }),
    ).resolves.toBe(true)
  })

  it('rejects unpaid, cancelled, and unrelated orders', async () => {
    const req = makeReq({
      orders: [
        {
          id: 'order-3',
          status: 'processing',
          customer: 'customer-1',
          items: [{ product: 'product-1' }],
          transactions: ['transaction-2'],
        },
        {
          id: 'order-4',
          status: 'cancelled',
          customer: 'customer-1',
          items: [{ product: 'product-1' }],
          transactions: [],
        },
      ],
      transactions: [{ id: 'transaction-2', status: 'failed' }],
    })

    await expect(
      hasVerifiedPurchase({
        customerID: 'customer-1',
        payload: req.payload,
        productID: 'product-1',
        req,
      }),
    ).resolves.toBe(false)
  })
})

describe('review endpoints', () => {
  const reviews = [
    {
      id: 1,
      product: 10,
      customer: 7,
      status: 'approved',
      rating: 5,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 2,
      product: 10,
      customer: 8,
      status: 'pending',
      rating: 1,
      createdAt: '2026-01-03T00:00:00.000Z',
    },
    {
      id: 3,
      product: 10,
      customer: 7,
      status: 'rejected',
      rating: 2,
      createdAt: '2026-01-02T00:00:00.000Z',
    },
    {
      id: 4,
      product: 10,
      customer: 9,
      status: 'approved',
      rating: 4,
      createdAt: '2026-01-04T00:00:00.000Z',
    },
    {
      id: 5,
      product: 99,
      customer: 7,
      status: 'approved',
      rating: 1,
      createdAt: '2026-01-05T00:00:00.000Z',
    },
  ]

  it('summarizes only approved reviews for the requested product', async () => {
    const req = makeReq({ reviews })
    const response = await ratingSummary.handler({
      ...req,
      query: { product: '10' },
    } as PayloadRequest)

    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual({
      averageRating: 4.5,
      distribution: { '1': 0, '2': 0, '3': 0, '4': 1, '5': 1 },
      product: '10',
      totalApprovedReviews: 2,
    })
  })

  it('shows guests only approved reviews', async () => {
    const req = makeReq({ reviews })
    const response = await listProductReviews.handler({
      ...req,
      routeParams: { productID: '10' },
      query: {},
    } as PayloadRequest)

    const body = await response.json()
    expect(body.docs.map((review: { id: number }) => review.id)).toEqual([4, 1])
  })

  it('lets customers see their own unapproved reviews', async () => {
    const req = makeReq({ reviews }, { id: 7, roles: ['customer'] } as PayloadRequest['user'])
    const response = await listProductReviews.handler({
      ...req,
      routeParams: { productID: '10' },
      query: {},
    } as PayloadRequest)

    const body = await response.json()
    expect(body.docs.map((review: { id: number }) => review.id)).toEqual([4, 3, 1])
  })
})

describe('review moderation on edit', () => {
  const normalizeReview = Reviews.hooks!.beforeValidate![0]!
  const customer = { id: 7, roles: ['customer'] } as PayloadRequest['user']
  const admin = { id: 1, roles: ['admin'] } as PayloadRequest['user']

  const runUpdate = (
    user: PayloadRequest['user'],
    originalStatus: string,
    data: Record<string, unknown>,
  ) => {
    const original = { id: 3, product: 10, customer: 7, rating: 2, status: originalStatus }
    const req = makeReq({ reviews: [original], orders: [] }, user)
    return normalizeReview({
      data,
      operation: 'update',
      originalDoc: original,
      req,
    } as unknown as Parameters<typeof normalizeReview>[0])
  }

  it('sends a customer-edited rejected review back for approval', async () => {
    const data = await runUpdate(customer, 'rejected', { rating: 4 })
    expect(data?.status).toBe('pending')
  })

  it('re-checks an approved review after the customer edits it', async () => {
    const data = await runUpdate(customer, 'approved', { rating: 5, status: 'approved' })
    expect(data?.status).toBe('pending')
  })

  it('lets admins set the status directly', async () => {
    const data = await runUpdate(admin, 'pending', { status: 'approved' })
    expect(data?.status).toBe('approved')
  })
})

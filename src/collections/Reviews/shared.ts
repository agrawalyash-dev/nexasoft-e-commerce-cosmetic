import type { PayloadRequest } from 'payload'
import { APIError } from 'payload'

import { checkRole } from '@/access/utilities'

export const REVIEW_STATUSES = ['pending', 'approved', 'rejected'] as const
export type ReviewStatus = (typeof REVIEW_STATUSES)[number]

export const MAX_TITLE_LENGTH = 200
export const MAX_CONTENT_LENGTH = 5000
export const MAX_LIST_LIMIT = 50
export const DEFAULT_LIST_LIMIT = 10

export const getRelationshipID = (value: unknown): string | number | null => {
  if (typeof value === 'string' || typeof value === 'number') return value

  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id?: unknown }).id
    if (typeof id === 'string' || typeof id === 'number') return id
  }

  return null
}

export const sameID = (left: string | number | null, right: string | number | null): boolean =>
  left !== null && right !== null && String(left) === String(right)

/**
 * Payload's Postgres adapter uses numeric IDs. Coerce numeric strings so REST
 * payloads and populated relationships can be written through the local API.
 */
export const toDocumentID = (value: unknown): number | null => {
  const id = getRelationshipID(value)
  if (id === null) return null

  const numericID = typeof id === 'number' ? id : Number(id)
  return Number.isFinite(numericID) ? numericID : null
}

export const isAdminRequest = (req: PayloadRequest): boolean => checkRole(['admin'], req.user)

export const isValidRating = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5

export const assertValidRating = (value: unknown): number => {
  if (!isValidRating(value)) {
    throw new APIError('Rating must be a whole number between 1 and 5.', 400)
  }

  return value
}

export const normalizeText = (
  value: unknown,
  maxLength: number,
  label: string,
): string => {
  if (value === undefined || value === null || value === '') return ''

  if (typeof value !== 'string') {
    throw new APIError(`${label} must be a string.`, 400)
  }

  const trimmed = value.trim()
  if (trimmed.length > maxLength) {
    throw new APIError(`${label} must be ${maxLength} characters or fewer.`, 400)
  }

  return trimmed
}

export const parsePositiveInteger = (value: unknown, fallback: number): number => {
  const parsed = typeof value === 'string' ? Number(value) : value

  return typeof parsed === 'number' && Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

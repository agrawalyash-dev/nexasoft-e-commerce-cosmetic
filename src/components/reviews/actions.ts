'use server'

import { getApprovedReviews } from './data'
import type { ReviewPage } from './types'

/** Used by the "Show more reviews" button. Only ever returns approved reviews. */
export async function loadMoreReviews(productID: number, page: number): Promise<ReviewPage> {
  const id = Number(productID)
  const pageNumber = Number(page)

  if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(pageNumber) || pageNumber < 2) {
    return { reviews: [], hasNextPage: false, nextPage: null }
  }

  return getApprovedReviews(id, pageNumber)
}

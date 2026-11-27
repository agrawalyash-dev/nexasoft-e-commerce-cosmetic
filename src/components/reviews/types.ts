/** Shapes passed from the server to the review UI. Safe to send to the browser. */

export type RatingSummary = {
  averageRating: number
  /** Count of approved reviews for each star value, keyed '1'..'5' */
  distribution: Record<'1' | '2' | '3' | '4' | '5', number>
  totalApprovedReviews: number
}

export type PublicReview = {
  id: number
  rating: number
  title: string
  content: string
  /** Display name only, e.g. "Priya S." Never the customer's email or full record. */
  authorName: string
  verifiedPurchase: boolean
  createdAt: string
}

export type ReviewPage = {
  reviews: PublicReview[]
  hasNextPage: boolean
  nextPage: number | null
}

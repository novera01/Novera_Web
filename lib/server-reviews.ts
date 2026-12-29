import fs from 'fs/promises'
import path from 'path'
import {
  isSupabaseConfigured,
  supabaseDelete,
  supabaseSelect,
  supabaseUpsert,
} from '@/lib/supabase-rest'

const DATA_DIR = path.join(process.cwd(), 'data')
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json')
const KV_REVIEWS_KEY = 'product_reviews'

export type ReviewStatus = 'pending' | 'approved' | 'rejected'

export interface ReviewRecord {
  id: string
  productId: string
  productName: string
  userId: string
  customerName: string
  phone: string
  rating: number
  comment: string
  verifiedBuyer: boolean
  status: ReviewStatus
  adminReply?: string
  createdAt: string
}

export interface PublicReview {
  id: string
  productId: string
  customerName: string
  rating: number
  comment: string
  verifiedBuyer: boolean
  status: ReviewStatus
  adminReply?: string
  createdAt: string
}

export function toPublicReview(r: ReviewRecord): PublicReview {
  return {
    id: r.id,
    productId: r.productId,
    customerName: r.customerName,
    rating: r.rating,
    comment: r.comment,
    verifiedBuyer: r.verifiedBuyer,
    status: r.status,
    adminReply: r.adminReply,
    createdAt: r.createdAt,
  }
}

async function readKvReviews(): Promise<ReviewRecord[]> {
  try {
    const rows = await supabaseSelect<{ key: string; value: ReviewRecord[] }>(
      'novera_kv',
      `select=key,value&key=eq.${KV_REVIEWS_KEY}&limit=1`
    )
    return Array.isArray(rows[0]?.value) ? rows[0].value : []
  } catch {
    return []
  }
}

async function saveKvReviews(list: ReviewRecord[]): Promise<void> {
  await supabaseUpsert(
    'novera_kv',
    {
      key: KV_REVIEWS_KEY,
      value: list,
      updated_at: new Date().toISOString(),
    },
    'key'
  )
}

export async function readAllReviews(): Promise<ReviewRecord[]> {
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect<{ payload: ReviewRecord }>(
        'novera_reviews',
        'select=payload&order=created_at.desc'
      )
      const fromTable = rows.map((r) => r.payload).filter(Boolean)
      if (fromTable.length > 0) return fromTable
      const legacy = await readKvReviews()
      if (legacy.length > 0) {
        await Promise.all(
          legacy.map((r) =>
            supabaseUpsert(
              'novera_reviews',
              {
                id: r.id,
                product_id: r.productId,
                user_id: r.userId,
                status: r.status,
                payload: r,
                created_at: r.createdAt || new Date().toISOString(),
              },
              'id'
            ).catch(() => {})
          )
        )
        return legacy
      }
      return []
    } catch {
      return readKvReviews()
    }
  }

  try {
    const raw = await fs.readFile(REVIEWS_FILE, 'utf-8')
    return JSON.parse(raw) as ReviewRecord[]
  } catch {
    return []
  }
}

export async function saveReview(review: ReviewRecord): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      await supabaseUpsert(
        'novera_reviews',
        {
          id: review.id,
          product_id: review.productId,
          user_id: review.userId,
          status: review.status,
          payload: review,
          created_at: review.createdAt || new Date().toISOString(),
        },
        'id'
      )
      return
    } catch {
      const list = await readKvReviews()
      const idx = list.findIndex((r) => r.id === review.id)
      if (idx >= 0) list[idx] = review
      else list.unshift(review)
      await saveKvReviews(list)
      return
    }
  }

  const list = await readAllReviews()
  const idx = list.findIndex((r) => r.id === review.id)
  if (idx >= 0) list[idx] = review
  else list.unshift(review)
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(REVIEWS_FILE, JSON.stringify(list, null, 2), 'utf-8')
}

export async function deleteReviewById(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      await supabaseDelete(
        'novera_reviews',
        `id=eq.${encodeURIComponent(id)}`
      )
      return
    } catch {
      const list = await readKvReviews()
      await saveKvReviews(list.filter((r) => r.id !== id))
      return
    }
  }

  const list = await readAllReviews()
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(
    REVIEWS_FILE,
    JSON.stringify(
      list.filter((r) => r.id !== id),
      null,
      2
    ),
    'utf-8'
  )
}

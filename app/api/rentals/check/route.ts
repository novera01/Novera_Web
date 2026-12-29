import { NextResponse } from 'next/server'
import {
  findRentalConflicts,
  getBookedRangesForProduct,
} from '@/lib/rental-utils'
import { readOrders } from '@/lib/server-records'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const productId = (searchParams.get('productId') || '').trim()
  if (!productId) {
    return NextResponse.json({ ranges: [] })
  }

  const orders = await readOrders()
  const ranges = getBookedRangesForProduct(orders, productId)
  return NextResponse.json(
    { ranges },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const items = Array.isArray(body?.items) ? body.items : []
    const rentalStartDate = String(body?.rentalStartDate || '').trim()
    const rentalEndDate = String(body?.rentalEndDate || '').trim()

    if (!rentalStartDate || !rentalEndDate) {
      return NextResponse.json({ available: true, conflicts: [] })
    }

    const today = new Date().toISOString().slice(0, 10)
    if (rentalStartDate < today) {
      return NextResponse.json(
        {
          available: false,
          error: 'Ngày nhận đồ không thể là ngày trong quá khứ.',
          conflicts: [],
        },
        { status: 400 }
      )
    }

    if (rentalStartDate > rentalEndDate) {
      return NextResponse.json(
        {
          available: false,
          error: 'Ngày trả đồ phải lớn hơn hoặc bằng ngày nhận đồ.',
          conflicts: [],
        },
        { status: 400 }
      )
    }

    const orders = await readOrders()
    const conflicts = findRentalConflicts(
      orders,
      items,
      rentalStartDate,
      rentalEndDate
    )

    return NextResponse.json({
      available: conflicts.length === 0,
      conflicts,
    })
  } catch {
    return NextResponse.json(
      { error: 'Không thể kiểm tra lịch thuê.' },
      { status: 500 }
    )
  }
}

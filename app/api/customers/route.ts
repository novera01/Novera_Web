import { NextResponse } from 'next/server'
import {
  deleteCustomerById,
  getAdminSession,
  listCustomersForAdmin,
} from '@/lib/server-auth'
import { readBookings, readOrders } from '@/lib/server-records'

export const dynamic = 'force-dynamic'

function normalizePhone(input: string): string {
  return input.replace(/[^0-9]/g, '')
}

export async function GET() {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Chưa đăng nhập Admin.' }, { status: 401 })
  }

  const [customers, orders, bookings] = await Promise.all([
    listCustomersForAdmin(),
    readOrders(),
    readBookings(),
  ])

  const enriched = customers.map((c) => {
    const cPhone = normalizePhone(c.phone)
    const userOrders = orders.filter(
      (o) => normalizePhone(o.phone) === cPhone && o.status !== 'huy'
    )
    const userBookings = bookings.filter(
      (b) => normalizePhone(b.phone) === cPhone && b.status !== 'huy'
    )
    const totalSpent = userOrders.reduce((sum, o) => sum + o.total, 0)
    return {
      ...c,
      ordersCount: userOrders.length,
      bookingsCount: userBookings.length,
      totalSpent,
    }
  })

  return NextResponse.json(
    { customers: enriched },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}

export async function DELETE(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Chưa đăng nhập Admin.' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) {
    return NextResponse.json(
      { error: 'Thiếu mã khách hàng.' },
      { status: 400 }
    )
  }

  await deleteCustomerById(id)
  return NextResponse.json({ ok: true })
}

import { NextResponse } from 'next/server'
import { checkRateLimit, getClientIp } from '@/lib/security'
import { getAdminSession, getUserSession } from '@/lib/server-auth'
import { readSiteContent } from '@/lib/server-content'
import { readOrders, sendTelegramAlert } from '@/lib/server-records'
import {
  deleteReviewById,
  readAllReviews,
  ReviewRecord,
  ReviewStatus,
  saveReview,
  toPublicReview,
} from '@/lib/server-reviews'

export const dynamic = 'force-dynamic'

function normalizePhone(input: string): string {
  return input.replace(/[^0-9]/g, '')
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const scope = searchParams.get('scope')
  const productId = (searchParams.get('productId') || '').trim()

  if (scope === 'admin') {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json(
        { error: 'Chưa đăng nhập Admin.' },
        { status: 401 }
      )
    }
    const reviews = await readAllReviews()
    return NextResponse.json(
      { reviews },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  }

  if (!productId) {
    return NextResponse.json(
      { error: 'Thiếu mã sản phẩm.' },
      { status: 400 }
    )
  }

  const [allReviews, user] = await Promise.all([
    readAllReviews(),
    getUserSession(),
  ])

  const productReviews = allReviews.filter((r) => r.productId === productId)
  const approved = productReviews
    .filter((r) => r.status === 'approved')
    .map(toPublicReview)

  const ownPending = user
    ? productReviews.find(
        (r) => r.userId === user.id && r.status === 'pending'
      ) || null
    : null

  const alreadyReviewed = user
    ? productReviews.some(
        (r) =>
          r.userId === user.id &&
          (r.status === 'pending' || r.status === 'approved')
      )
    : false

  const totalCount = approved.length
  const averageRating =
    totalCount > 0
      ? Number(
          (
            approved.reduce((sum, r) => sum + r.rating, 0) / totalCount
          ).toFixed(1)
        )
      : 0

  return NextResponse.json(
    {
      reviews: approved,
      averageRating,
      totalCount,
      ownPending: ownPending ? toPublicReview(ownPending) : null,
      alreadyReviewed,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request)
    const rl = checkRateLimit(`review:${ip}`, 5, 15 * 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Bạn gửi đánh giá quá nhanh. Vui lòng thử lại sau ít phút.' },
        { status: 429 }
      )
    }

    const user = await getUserSession()
    if (!user) {
      return NextResponse.json(
        { error: 'Vui lòng đăng nhập tài khoản thành viên để viết đánh giá.' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const productId = String(body?.productId || '').trim()
    const rating = Math.floor(Number(body?.rating) || 0)
    const comment = String(body?.comment || '').trim()

    if (!productId) {
      return NextResponse.json(
        { error: 'Thiếu thông tin sản phẩm.' },
        { status: 400 }
      )
    }
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Vui lòng chọn số sao từ 1 đến 5.' },
        { status: 400 }
      )
    }
    if (comment.length < 5 || comment.length > 1000) {
      return NextResponse.json(
        { error: 'Nội dung đánh giá cần từ 5 đến 1000 ký tự.' },
        { status: 400 }
      )
    }

    const [content, allReviews, orders] = await Promise.all([
      readSiteContent(),
      readAllReviews(),
      readOrders(),
    ])

    const product = content.products.find((p) => p.id === productId)
    if (!product) {
      return NextResponse.json(
        { error: 'Sản phẩm không tồn tại.' },
        { status: 404 }
      )
    }

    const duplicate = allReviews.some(
      (r) =>
        r.productId === productId &&
        r.userId === user.id &&
        (r.status === 'pending' || r.status === 'approved')
    )
    if (duplicate) {
      return NextResponse.json(
        { error: 'Bạn đã gửi đánh giá cho sản phẩm này rồi.' },
        { status: 409 }
      )
    }

    const userPhone = normalizePhone(user.phone)
    const verifiedBuyer =
      userPhone.length >= 8 &&
      orders.some(
        (o) =>
          o.status !== 'huy' && normalizePhone(o.phone) === userPhone
      )

    const record: ReviewRecord = {
      id: `rev-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      userId: user.id,
      customerName: user.fullName,
      phone: user.phone,
      rating,
      comment,
      verifiedBuyer,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }

    await saveReview(record)

    await sendTelegramAlert(
      content.brand.telegramBotToken,
      content.brand.telegramChatId,
      `⭐ ĐÁNH GIÁ MỚI CHỜ DUYỆT — ${product.name}\n👤 ${user.fullName} (${user.phone})\n★ ${rating}/5 sao\n💬 "${comment.slice(0, 200)}"\n👉 Vào trang /admin -> Đánh giá & Tài khoản để duyệt.`
    )

    return NextResponse.json({
      ok: true,
      review: toPublicReview(record),
    })
  } catch {
    return NextResponse.json(
      { error: 'Không thể gửi đánh giá lúc này.' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  const admin = await getAdminSession()
  if (!admin) {
    return NextResponse.json({ error: 'Chưa đăng nhập Admin.' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const id = String(body?.id || '').trim()
    const status = body?.status as ReviewStatus | undefined
    const adminReply =
      typeof body?.adminReply === 'string'
        ? body.adminReply.trim().slice(0, 500)
        : undefined

    if (!id) {
      return NextResponse.json({ error: 'Thiếu mã đánh giá.' }, { status: 400 })
    }

    const all = await readAllReviews()
    const existing = all.find((r) => r.id === id)
    if (!existing) {
      return NextResponse.json(
        { error: 'Không tìm thấy đánh giá.' },
        { status: 404 }
      )
    }

    const validStatuses: ReviewStatus[] = ['pending', 'approved', 'rejected']
    const nextStatus =
      status && validStatuses.includes(status) ? status : existing.status

    const updated: ReviewRecord = {
      ...existing,
      status: nextStatus,
      ...(adminReply !== undefined ? { adminReply } : {}),
    }

    await saveReview(updated)
    return NextResponse.json({ ok: true, review: updated })
  } catch {
    return NextResponse.json(
      { error: 'Không thể cập nhật đánh giá.' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  const admin = await getAdminSession()
  if (!admin) {
    return NextResponse.json({ error: 'Chưa đăng nhập Admin.' }, { status: 401 })
  }
  const { searchParams } = new URL(request.url)
  const id = (searchParams.get('id') || '').trim()
  if (!id) {
    return NextResponse.json({ error: 'Thiếu mã đánh giá.' }, { status: 400 })
  }
  await deleteReviewById(id)
  return NextResponse.json({ ok: true })
}

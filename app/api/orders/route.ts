import { NextResponse } from 'next/server'
import { OrderMode } from '@/lib/data'
import { findRentalConflicts } from '@/lib/rental-utils'
import { checkRateLimit, getClientIp } from '@/lib/security'
import { getAdminSession } from '@/lib/server-auth'
import { readSiteContent } from '@/lib/server-content'
import { deleteManagedUpload } from '@/lib/server-media'
import {
  deleteOrderById,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  readOrders,
  saveOrder,
  sendTelegramAlert,
} from '@/lib/server-records'

export const dynamic = 'force-dynamic'

function normalizePhone(input: string): string {
  return input.replace(/[^0-9]/g, '')
}

export async function GET() {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Chưa đăng nhập Admin.' }, { status: 401 })
  }
  const orders = await readOrders()
  return NextResponse.json({ orders }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request)
    const rl = checkRateLimit(`order:${ip}`, 8, 15 * 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Bạn đang gửi quá nhiều đơn. Vui lòng chờ vài phút.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const customerName = String(body?.customerName || '').trim().slice(0, 100)
    const phone = String(body?.phone || '').trim().slice(0, 20)
    const address = String(body?.address || '').trim().slice(0, 300)
    const rawItems = Array.isArray(body?.items) ? body.items : []

    if (!customerName || normalizePhone(phone).length < 9 || normalizePhone(phone).length > 12) {
      return NextResponse.json(
        { error: 'Vui lòng nhập họ tên và số điện thoại hợp lệ (9–12 chữ số).' },
        { status: 400 }
      )
    }

    if (rawItems.length === 0 || rawItems.length > 20) {
      return NextResponse.json(
        { error: 'Giỏ hàng trống hoặc vượt quá số lượng sản phẩm cho phép.' },
        { status: 400 }
      )
    }

    const content = await readSiteContent()

    // Authoritative server-side item validation & price lookup
    const validatedItems: OrderItemRecord[] = []
    for (const raw of rawItems) {
      const prodId = String(raw?.id || '').trim()
      const mode: OrderMode = raw?.mode === 'buy' ? 'buy' : 'rent'
      const qty = Math.floor(Number(raw?.quantity) || 0)
      if (!prodId || qty < 1 || qty > 20) {
        return NextResponse.json(
          { error: 'Số lượng hoặc thông tin sản phẩm không hợp lệ.' },
          { status: 400 }
        )
      }

      const catalogProduct = content.products.find((p) => p.id === prodId)
      if (!catalogProduct) {
        return NextResponse.json(
          { error: 'Một sản phẩm trong giỏ không còn tồn tại trong hệ thống.' },
          { status: 400 }
        )
      }

      const authoritativePrice =
        mode === 'rent' ? catalogProduct.rentPrice : catalogProduct.buyPrice

      validatedItems.push({
        id: catalogProduct.id,
        name: catalogProduct.name,
        price: authoritativePrice,
        mode,
        size: String(raw?.size || catalogProduct.sizes[0] || 'M').slice(0, 30),
        color: String(raw?.color || catalogProduct.colors[0] || 'Tiêu chuẩn').slice(0, 40),
        quantity: qty,
      })
    }

    // Enforce rental date validity (no past dates) & overlap check
    const hasRentItems = validatedItems.some((i) => i.mode === 'rent')
    const rentalStartDate = body?.rentalStartDate
      ? String(body.rentalStartDate).trim()
      : undefined
    const rentalEndDate = body?.rentalEndDate
      ? String(body.rentalEndDate).trim()
      : undefined
    const eventDate = body?.eventDate
      ? String(body.eventDate).trim()
      : undefined

    if (hasRentItems) {
      if (!rentalStartDate || !rentalEndDate) {
        return NextResponse.json(
          { error: 'Vui lòng chọn đầy đủ ngày nhận đồ và ngày trả đồ.' },
          { status: 400 }
        )
      }
      const today = new Date().toISOString().slice(0, 10)
      if (rentalStartDate < today) {
        return NextResponse.json(
          { error: 'Ngày nhận đồ không thể là ngày trong quá khứ.' },
          { status: 400 }
        )
      }
      if (rentalStartDate > rentalEndDate) {
        return NextResponse.json(
          { error: 'Ngày trả đồ phải lớn hơn hoặc bằng ngày nhận đồ.' },
          { status: 400 }
        )
      }

      const existingOrders = await readOrders()
      const conflicts = findRentalConflicts(
        existingOrders,
        validatedItems,
        rentalStartDate,
        rentalEndDate
      )
      if (conflicts.length > 0) {
        const first = conflicts[0]
        return NextResponse.json(
          {
            error: `Mẫu "${first.productName}" đã có khách đặt thuê từ ${first.startDate} đến ${first.endDate}. Vui lòng chọn ngày khác hoặc mẫu khác.`,
            conflicts,
          },
          { status: 409 }
        )
      }
    }

    // Authoritative server-side subtotal, promo verification, total & deposit
    const subtotal = validatedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    )

    let appliedPromoCode: string | null = null
    let discountPercent = 0
    const rawPromo = String(body?.promoCode || '')
      .trim()
      .toUpperCase()
    if (rawPromo) {
      const match = content.promoCodes.find(
        (p) => p.active && p.code.toUpperCase() === rawPromo
      )
      if (match) {
        appliedPromoCode = match.code
        discountPercent = Math.max(0, Math.min(90, Number(match.percent) || 0))
      }
    }

    const discountAmount = Math.round((subtotal * discountPercent) / 100)
    const total = Math.max(0, subtotal - discountAmount)
    const depositPercent = Math.max(
      10,
      Math.min(100, Number(content.brand.depositPercent) || 30)
    )
    const depositAmount = Math.round((total * depositPercent) / 100)

    const code = `NV-${Date.now().toString().slice(-6)}`
    const record: OrderRecord = {
      id: `ord-${Date.now()}`,
      code,
      createdAt: new Date().toISOString(),
      customerName,
      phone,
      address,
      paymentMethod: body?.paymentMethod === 'vietqr' ? 'vietqr' : 'showroom',
      rentalStartDate: hasRentItems ? rentalStartDate : undefined,
      rentalEndDate: hasRentItems ? rentalEndDate : undefined,
      eventDate,
      items: validatedItems,
      subtotal,
      promoCode: appliedPromoCode,
      discountPercent,
      discountAmount,
      total,
      depositAmount,
      status: 'moi',
    }

    await saveOrder(record)

    const summaryLines = [
      `🔔 ĐƠN HÀNG MỚI ${code} — ${content.brand.name}`,
      `👤 Khách: ${customerName} (${phone})`,
      `💳 Thanh toán: ${record.paymentMethod === 'vietqr' ? 'Chuyển khoản VietQR' : 'Tại Showroom'}`,
      `💰 Tổng tiền: ${total.toLocaleString('vi-VN')}đ (Cọc: ${depositAmount.toLocaleString('vi-VN')}đ)`,
      record.rentalStartDate
        ? `📅 Thuê: ${record.rentalStartDate} → ${record.rentalEndDate || '...'}`
        : '',
      `📦 Số sản phẩm: ${validatedItems.length}`,
    ]
      .filter(Boolean)
      .join('\n')

    await sendTelegramAlert(
      content.brand.telegramBotToken,
      content.brand.telegramChatId,
      summaryLines
    )

    return NextResponse.json({ ok: true, order: record })
  } catch {
    return NextResponse.json(
      { error: 'Không thể tạo đơn hàng.' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Chưa đăng nhập Admin.' }, { status: 401 })
  }
  try {
    const body = await request.json()
    const id = String(body?.id || '')
    const status = body?.status as OrderStatus | undefined
    const adminNote =
      typeof body?.adminNote === 'string'
        ? body.adminNote.slice(0, 500)
        : undefined

    const orders = await readOrders()
    const existing = orders.find((o) => o.id === id)
    if (!existing) {
      return NextResponse.json(
        { error: 'Không tìm thấy đơn hàng.' },
        { status: 404 }
      )
    }

    const updated: OrderRecord = {
      ...existing,
      ...(status ? { status } : {}),
      ...(adminNote !== undefined ? { adminNote } : {}),
    }
    await saveOrder(updated)
    return NextResponse.json({ ok: true, order: updated })
  } catch {
    return NextResponse.json(
      { error: 'Không thể cập nhật đơn hàng.' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Chưa đăng nhập Admin.' }, { status: 401 })
  }
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) {
    return NextResponse.json({ error: 'Thiếu mã đơn hàng.' }, { status: 400 })
  }
  const orders = await readOrders()
  const existing = orders.find((o) => o.id === id)
  await deleteOrderById(id)
  if (existing?.paymentProofUrl) {
    await deleteManagedUpload(existing.paymentProofUrl).catch(() => {})
  }
  return NextResponse.json({ ok: true })
}

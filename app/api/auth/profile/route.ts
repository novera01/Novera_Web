import { NextResponse } from 'next/server'
import { checkRateLimit, getClientIp } from '@/lib/security'
import {
  changeCustomerPassword,
  createUserSession,
  getUserSession,
  updateCustomerProfile,
  USER_SESSION_COOKIE,
} from '@/lib/server-auth'

export async function PATCH(request: Request) {
  const user = await getUserSession()
  if (!user) {
    return NextResponse.json(
      { error: 'Bạn cần đăng nhập tài khoản thành viên.' },
      { status: 401 }
    )
  }

  const ip = getClientIp(request)
  const rl = checkRateLimit(`profile:${ip}:${user.id}`, 10, 15 * 60 * 1000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Thao tác quá nhanh. Vui lòng thử lại sau ít phút.' },
      { status: 429 }
    )
  }

  try {
    const body = await request.json()
    const action = String(body?.action || 'profile')

    if (action === 'password') {
      const currentPassword = String(body?.currentPassword || '')
      const newPassword = String(body?.newPassword || '')
      const res = await changeCustomerPassword(
        user.id,
        currentPassword,
        newPassword
      )
      if (!res.ok) {
        return NextResponse.json({ error: res.error }, { status: 400 })
      }
      // Refresh session cookie on current device (all other devices' old cookies are now invalid)
      const freshToken = await createUserSession(user.id)
      const response = NextResponse.json({ ok: true })
      response.cookies.set(USER_SESSION_COOKIE, freshToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
      })
      return response
    }

    const res = await updateCustomerProfile(user.id, {
      fullName: String(body?.fullName || ''),
      email: String(body?.email || ''),
      address: String(body?.address || ''),
    })
    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: 400 })
    }
    return NextResponse.json({ ok: true, user: res.user })
  } catch {
    return NextResponse.json(
      { error: 'Không thể cập nhật thông tin.' },
      { status: 500 }
    )
  }
}

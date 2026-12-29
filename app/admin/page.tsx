'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import {
  Calendar,
  Check,
  ClipboardList,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Layers,
  Loader2,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  Users,
} from 'lucide-react'
import BrandHeroEditor from '@/components/admin/brand-hero-editor'
import CatalogDecorEditor from '@/components/admin/catalog-decor-editor'
import CustomersPanel, {
  AdminCustomerItem,
} from '@/components/admin/customers-panel'
import {
  BookingsPanel,
  OrdersPanel,
} from '@/components/admin/orders-bookings-panel'
import ProductsEditor from '@/components/admin/products-editor'
import ReviewsPanel from '@/components/admin/reviews-panel'
import { SiteContent } from '@/lib/content-types'
import type {
  BookingRecord,
  BookingStatus,
  OrderRecord,
  OrderStatus,
} from '@/lib/server-records'
import type { ReviewRecord, ReviewStatus } from '@/lib/server-reviews'
import { useStore } from '@/lib/store'

type TabId =
  | 'orders'
  | 'bookings'
  | 'customers'
  | 'products'
  | 'promos'
  | 'brand'
  | 'catalog'
  | 'account'

export default function AdminDashboardPage() {
  const router = useRouter()
  const { siteContent, setSiteContent, refreshAuth } = useStore()

  const [checkingAuth, setCheckingAuth] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [adminUsername, setAdminUsername] = useState('')
  const [savedSnapshot, setSavedSnapshot] = useState<string>('')
  const [draft, setDraft] = useState<SiteContent>(siteContent)
  const [orders, setOrders] = useState<OrderRecord[]>([])
  const [bookings, setBookings] = useState<BookingRecord[]>([])
  const [customers, setCustomers] = useState<AdminCustomerItem[]>([])
  const [reviews, setReviews] = useState<ReviewRecord[]>([])
  const [activeTab, setActiveTab] = useState<TabId>('orders')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  )

  const [newUsername, setNewUsername] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [updatingAuth, setUpdatingAuth] = useState(false)

  useEffect(() => {
    async function init() {
      try {
        const authRes = await fetch('/api/auth/me', { cache: 'no-store' })
        const authData = await authRes.json()
        if (!authData.authenticated || authData.role !== 'admin') {
          router.replace('/dang-nhap')
          return
        }
        setAuthorized(true)
        setAdminUsername(authData.username || 'admin')
        setNewUsername(authData.username || 'admin')

        const [contentRes, ordersRes, bookingsRes, customersRes, reviewsRes] =
          await Promise.all([
            fetch('/api/content', { cache: 'no-store' }),
            fetch('/api/orders', { cache: 'no-store' }),
            fetch('/api/bookings', { cache: 'no-store' }),
            fetch('/api/customers', { cache: 'no-store' }),
            fetch('/api/reviews?scope=admin', { cache: 'no-store' }),
          ])
        if (contentRes.ok) {
          const fresh = (await contentRes.json()) as SiteContent
          setDraft(fresh)
          setSiteContent(fresh)
          setSavedSnapshot(JSON.stringify(fresh))
        }
        if (ordersRes.ok) {
          const d = await ordersRes.json()
          setOrders(d.orders || [])
        }
        if (bookingsRes.ok) {
          const d = await bookingsRes.json()
          setBookings(d.bookings || [])
        }
        if (customersRes.ok) {
          const d = await customersRes.json()
          setCustomers(d.customers || [])
        }
        if (reviewsRes.ok) {
          const d = await reviewsRes.json()
          setReviews(d.reviews || [])
        }
      } finally {
        setCheckingAuth(false)
      }
    }
    init()
  }, [router, setSiteContent])

  const hasUnsavedChanges = useMemo(() => {
    if (!savedSnapshot) return false
    return JSON.stringify(draft) !== savedSnapshot
  }, [draft, savedSnapshot])

  const showToast = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg })
    setTimeout(() => setToast(null), 3500)
  }

  const handleSaveAll = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast('err', data.error || 'Lưu thay đổi thất bại.')
      } else {
        setSiteContent(draft)
        setSavedSnapshot(JSON.stringify(draft))
        showToast('ok', 'Đã lưu toàn bộ thay đổi lên website!')
      }
    } catch {
      showToast('err', 'Lỗi kết nối máy chủ.')
    } finally {
      setSaving(false)
    }
  }

  const handleResetDefault = async () => {
    if (!confirm('Bạn có chắc muốn khôi phục toàn bộ nội dung về mặc định?')) {
      return
    }
    const res = await fetch('/api/content', { method: 'DELETE' })
    const data = await res.json()
    if (res.ok && data.content) {
      setDraft(data.content)
      setSiteContent(data.content)
      setSavedSnapshot(JSON.stringify(data.content))
      showToast('ok', 'Đã khôi phục dữ liệu mặc định.')
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    await refreshAuth()
    router.push('/dang-nhap')
  }

  const handleUpdateAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdatingAuth(true)
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: newUsername, password: newPassword }),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast('err', data.error || 'Không thể đổi mật khẩu.')
      } else {
        setAdminUsername(data.username)
        setNewPassword('')
        await refreshAuth()
        showToast('ok', 'Đã cập nhật tài khoản & mật khẩu Admin!')
      }
    } finally {
      setUpdatingAuth(false)
    }
  }

  const refreshOrders = async () => {
    const res = await fetch('/api/orders', { cache: 'no-store' })
    if (res.ok) {
      const d = await res.json()
      setOrders(d.orders || [])
    }
  }

  const refreshBookings = async () => {
    const res = await fetch('/api/bookings', { cache: 'no-store' })
    if (res.ok) {
      const d = await res.json()
      setBookings(d.bookings || [])
    }
  }

  const updateOrderStatus = async (id: string, status: OrderStatus) => {
    const res = await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)))
      showToast('ok', 'Đã cập nhật trạng thái đơn hàng!')
    }
  }

  const deleteOrder = async (id: string) => {
    if (!confirm('Xóa đơn hàng này?')) return
    const res = await fetch(`/api/orders?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    if (res.ok) {
      setOrders((prev) => prev.filter((o) => o.id !== id))
      showToast('ok', 'Đã xóa đơn hàng.')
    }
  }

  const updateBookingStatus = async (id: string, status: BookingStatus) => {
    const res = await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    if (res.ok) {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status } : b))
      )
      showToast('ok', 'Đã cập nhật trạng thái lịch hẹn!')
    }
  }

  const deleteBooking = async (id: string) => {
    if (!confirm('Xóa lịch hẹn này?')) return
    const res = await fetch(`/api/bookings?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    if (res.ok) {
      setBookings((prev) => prev.filter((b) => b.id !== id))
      showToast('ok', 'Đã xóa lịch hẹn.')
    }
  }

  const refreshCustomers = async () => {
    const res = await fetch('/api/customers', { cache: 'no-store' })
    if (res.ok) {
      const d = await res.json()
      setCustomers(d.customers || [])
    }
  }

  const deleteCustomer = async (id: string) => {
    if (!confirm('Xóa tài khoản khách hàng này?')) return
    const res = await fetch(`/api/customers?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    if (res.ok) {
      setCustomers((prev) => prev.filter((c) => c.id !== id))
      showToast('ok', 'Đã xóa tài khoản khách hàng.')
    }
  }

  const updateReview = async (
    id: string,
    status: ReviewStatus,
    adminReply?: string
  ) => {
    const res = await fetch('/api/reviews', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status, adminReply }),
    })
    if (res.ok) {
      const data = await res.json()
      setReviews((prev) => prev.map((r) => (r.id === id ? data.review : r)))
      showToast(
        'ok',
        status === 'approved'
          ? 'Đã duyệt hiển thị đánh giá!'
          : status === 'rejected'
            ? 'Đã ẩn đánh giá.'
            : 'Đã cập nhật đánh giá.'
      )
    } else {
      showToast('err', 'Không thể cập nhật đánh giá.')
    }
  }

  const deleteReview = async (id: string) => {
    if (!confirm('Xóa vĩnh viễn đánh giá này?')) return
    const res = await fetch(`/api/reviews?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id))
      showToast('ok', 'Đã xóa đánh giá.')
    }
  }

  if (checkingAuth || !authorized) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center gap-2 text-muted-foreground text-sm">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span>Đang xác thực quyền quản trị...</span>
      </div>
    )
  }

  const newOrdersCount = orders.filter((o) => o.status === 'moi').length
  const newBookingsCount = bookings.filter((b) => b.status === 'moi').length
  const pendingReviewsCount = reviews.filter((r) => r.status === 'pending').length

  const TABS: {
    id: TabId
    label: string
    icon: React.ComponentType<{ className?: string }>
    badge?: number
  }[] = [
    {
      id: 'orders',
      label: `Đơn hàng (${orders.length})`,
      icon: ClipboardList,
      badge: newOrdersCount,
    },
    {
      id: 'bookings',
      label: `Lịch hẹn (${bookings.length})`,
      icon: Calendar,
      badge: newBookingsCount,
    },
    {
      id: 'customers',
      label: `Khách hàng (${customers.length})`,
      icon: Users,
    },
    {
      id: 'products',
      label: `Sản phẩm (${draft.products.length})`,
      icon: ShoppingBag,
    },
    {
      id: 'promos',
      label: `Mã khách hàng (${draft.promoCodes.length})`,
      icon: Tag,
    },
    { id: 'brand', label: 'Thương hiệu, QR & Banner', icon: ImageIcon },
    { id: 'catalog', label: 'Danh mục, Studio & Trang trí', icon: Layers },
    {
      id: 'account',
      label: 'Đánh giá & Tài khoản',
      icon: Settings,
      badge: pendingReviewsCount,
    },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* Sticky Top Admin Bar */}
      <header className="sticky top-0 z-40 glass-light border-b border-border shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-burgundy text-burgundy-foreground flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="font-serif text-xl font-bold text-foreground leading-none flex items-center gap-2">
                <span>{draft.brand.name} CMS Admin</span>
                {hasUnsavedChanges && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-sans text-[10px] font-bold">
                    Có thay đổi chưa lưu
                  </span>
                )}
              </div>
              <div className="text-[11px] text-muted-foreground">
                Đang đăng nhập: <strong>{adminUsername}</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="px-3.5 py-2 rounded-full border border-border bg-card hover:border-primary text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Xem website</span>
            </Link>

            <button
              type="button"
              onClick={handleSaveAll}
              disabled={saving}
              className={`px-5 py-2 rounded-full text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50 transition-all ${
                hasUnsavedChanges
                  ? 'bg-burgundy hover:opacity-95 text-white ring-2 ring-burgundy/30'
                  : 'bg-primary hover:bg-accent text-primary-foreground'
              }`}
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>{saving ? 'Đang lưu...' : 'Lưu tất cả'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-full border border-burgundy/40 text-burgundy hover:bg-burgundy hover:text-burgundy-foreground text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-xl border text-xs font-semibold flex items-center gap-2 ${
            toast.type === 'ok'
              ? 'bg-emerald-600 text-white border-emerald-500'
              : 'bg-burgundy text-white border-burgundy'
          }`}
        >
          <Check className="h-4 w-4" />
          <span>{toast.msg}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Tabs Navigation */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon
            const active = activeTab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 border transition-all cursor-pointer ${
                  active
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-card border-border text-foreground/80 hover:border-primary'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
                {t.badge && t.badge > 0 ? (
                  <span className="px-1.5 py-0.5 rounded-full bg-burgundy text-white text-[10px] font-bold">
                    {t.badge} mới
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        {/* TAB 0: ORDERS */}
        {activeTab === 'orders' && (
          <OrdersPanel
            orders={orders}
            onRefresh={refreshOrders}
            onUpdateStatus={updateOrderStatus}
            onDelete={deleteOrder}
          />
        )}

        {/* TAB 0B: BOOKINGS */}
        {activeTab === 'bookings' && (
          <BookingsPanel
            bookings={bookings}
            onRefresh={refreshBookings}
            onUpdateStatus={updateBookingStatus}
            onDelete={deleteBooking}
          />
        )}

        {/* TAB 0C: CUSTOMERS */}
        {activeTab === 'customers' && (
          <CustomersPanel
            customers={customers}
            onRefresh={refreshCustomers}
            onDelete={deleteCustomer}
          />
        )}

        {/* TAB 1: PRODUCTS + LIVE PREVIEW */}
        {activeTab === 'products' && (
          <ProductsEditor draft={draft} onChange={setDraft} />
        )}

        {/* TAB 2: PROMO CODES */}
        {activeTab === 'promos' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold">
                  Quản Lý Mã Khách Hàng Thân Thiết (Ẩn với công khai)
                </h2>
                <p className="text-xs text-muted-foreground">
                  Mã hoàn toàn ẩn khỏi giao diện khách. Chỉ khách được bạn cấp
                  mã mới nhập được ở bước Thanh toán.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    promoCodes: [
                      ...draft.promoCodes,
                      {
                        code: `VIP${10 + draft.promoCodes.length * 5}`,
                        percent: 15,
                        label: 'Ưu đãi khách hàng thân thiết',
                        active: true,
                      },
                    ],
                  })
                }
                className="px-4 py-2.5 rounded-full bg-burgundy text-burgundy-foreground text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Thêm mã mới</span>
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {draft.promoCodes.map((promo, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-3xl bg-card border border-border space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={promo.active}
                        onChange={(e) => {
                          const next = [...draft.promoCodes]
                          next[idx] = { ...promo, active: e.target.checked }
                          setDraft({ ...draft, promoCodes: next })
                        }}
                        className="accent-[#B68942]"
                      />
                      <span>{promo.active ? 'Đang kích hoạt' : 'Đang tắt'}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          promoCodes: draft.promoCodes.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="text-burgundy hover:underline text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Xóa</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Mã Code</label>
                      <input
                        value={promo.code}
                        onChange={(e) => {
                          const next = [...draft.promoCodes]
                          next[idx] = {
                            ...promo,
                            code: e.target.value.toUpperCase(),
                          }
                          setDraft({ ...draft, promoCodes: next })
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm font-mono font-bold uppercase"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Giảm (%)</label>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={promo.percent}
                        onChange={(e) => {
                          const next = [...draft.promoCodes]
                          next[idx] = {
                            ...promo,
                            percent: Number(e.target.value) || 0,
                          }
                          setDraft({ ...draft, promoCodes: next })
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm font-bold text-primary"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Ghi chú nội bộ</label>
                    <input
                      value={promo.label}
                      onChange={(e) => {
                        const next = [...draft.promoCodes]
                        next[idx] = { ...promo, label: e.target.value }
                        setDraft({ ...draft, promoCodes: next })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: BRAND, QR & HERO SLIDES + LIVE PREVIEW */}
        {activeTab === 'brand' && (
          <BrandHeroEditor draft={draft} onChange={setDraft} />
        )}

        {/* TAB 4: CATEGORIES, STUDIO, COMBOS & DECOR + LIVE PREVIEW */}
        {activeTab === 'catalog' && (
          <CatalogDecorEditor draft={draft} onChange={setDraft} />
        )}

        {/* TAB 5: PRODUCT REVIEWS MODERATION, TESTIMONIALS & ADMIN ACCOUNT */}
        {activeTab === 'account' && (
          <div className="space-y-8">
            <ReviewsPanel
              reviews={reviews}
              onUpdate={updateReview}
              onDelete={deleteReview}
            />

            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-semibold">
                    Cảm Nhận Nổi Bật Trang Chủ (Xem trước trực tiếp)
                  </h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      testimonials: [
                        ...draft.testimonials,
                        {
                          id: `testi-${Date.now()}`,
                          name: 'Khách hàng mới',
                          role: 'Thuê Áo cưới & Makeup',
                          quote: 'Trải nghiệm tuyệt vời tại NOVERA!',
                        },
                      ],
                    })
                  }
                  className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Thêm đánh giá</span>
                </button>
              </div>

              {draft.testimonials.map((t, idx) => (
                <div
                  key={t.id}
                  className="p-4 rounded-3xl bg-card border border-border grid md:grid-cols-12 gap-4 items-start"
                >
                  <div className="md:col-span-7 space-y-2.5">
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <input
                        value={t.name}
                        onChange={(e) => {
                          const next = [...draft.testimonials]
                          next[idx] = { ...t, name: e.target.value }
                          setDraft({ ...draft, testimonials: next })
                        }}
                        placeholder="Tên khách hàng"
                        className="px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                      <input
                        value={t.role}
                        onChange={(e) => {
                          const next = [...draft.testimonials]
                          next[idx] = { ...t, role: e.target.value }
                          setDraft({ ...draft, testimonials: next })
                        }}
                        placeholder="Dịch vụ đã dùng"
                        className="px-3 py-2 rounded-xl bg-background border border-border text-sm"
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={t.quote}
                      onChange={(e) => {
                        const next = [...draft.testimonials]
                        next[idx] = { ...t, quote: e.target.value }
                        setDraft({ ...draft, testimonials: next })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          testimonials: draft.testimonials.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="text-xs text-burgundy hover:underline cursor-pointer"
                    >
                      Xóa đánh giá này
                    </button>
                  </div>

                  {/* Live Testimonial Card Preview */}
                  <div className="md:col-span-5 space-y-1.5">
                    <div className="flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold text-primary">
                      <Eye className="h-3 w-3" />
                      <span>Xem trước</span>
                    </div>
                    <div className="p-4 rounded-2xl bg-background border border-border space-y-2">
                      <div className="flex gap-0.5 text-primary">
                        {[0, 1, 2, 3, 4].map((s) => (
                          <Star key={s} className="h-3 w-3 fill-current" />
                        ))}
                      </div>
                      <p className="text-xs text-foreground/85 italic line-clamp-3">
                        “{t.quote}”
                      </p>
                      <div className="pt-1.5 border-t border-border/60">
                        <div className="text-xs font-semibold">{t.name}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {t.role}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 space-y-5">
              <form
                onSubmit={handleUpdateAccount}
                className="p-6 rounded-3xl bg-card border border-border space-y-4"
              >
                <h2 className="font-serif text-2xl font-semibold">
                  Đổi Tài Khoản / Mật Khẩu Admin
                </h2>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Tên đăng nhập</label>
                  <input
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">
                    Mật khẩu mới (tối thiểu 6 ký tự)
                  </label>
                  <input
                    required
                    minLength={6}
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Nhập mật khẩu mới"
                    className="w-full px-3.5 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={updatingAuth}
                  className="w-full py-3 rounded-full bg-burgundy text-burgundy-foreground text-xs uppercase tracking-widest font-semibold cursor-pointer"
                >
                  {updatingAuth ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                </button>
              </form>

              <div className="p-6 rounded-3xl bg-secondary/60 border border-border space-y-3">
                <h3 className="font-semibold text-sm text-foreground">
                  Khôi phục dữ liệu mặc định
                </h3>
                <p className="text-xs text-muted-foreground">
                  Đưa toàn bộ nội dung, sản phẩm và mã khuyến mãi về trạng thái
                  ban đầu của NOVERA.
                </p>
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="px-4 py-2 rounded-full border border-burgundy/40 text-burgundy text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-burgundy hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Khôi phục mặc định</span>
                </button>
              </div>
            </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

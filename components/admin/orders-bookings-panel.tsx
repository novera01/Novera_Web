'use client'

import { useMemo, useState } from 'react'
import {
  Calendar,
  Download,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import { formatVND } from '@/lib/data'
import type {
  BookingRecord,
  BookingStatus,
  OrderRecord,
  OrderStatus,
} from '@/lib/server-records'

const ORDER_STATUS_OPTIONS: {
  value: OrderStatus
  label: string
  color: string
}[] = [
  { value: 'moi', label: 'Đơn mới', color: 'bg-burgundy/12 text-burgundy' },
  { value: 'da_lien_he', label: 'Đã liên hệ', color: 'bg-amber-100 text-amber-800' },
  { value: 'da_coc', label: 'Đã đặt cọc', color: 'bg-blue-100 text-blue-800' },
  { value: 'hoan_tat', label: 'Hoàn tất', color: 'bg-emerald-100 text-emerald-800' },
  { value: 'huy', label: 'Đã hủy', color: 'bg-secondary text-muted-foreground' },
]

const BOOKING_STATUS_OPTIONS: {
  value: BookingStatus
  label: string
  color: string
}[] = [
  { value: 'moi', label: 'Lịch mới', color: 'bg-burgundy/12 text-burgundy' },
  { value: 'da_xac_nhan', label: 'Đã xác nhận', color: 'bg-blue-100 text-blue-800' },
  { value: 'hoan_tat', label: 'Đã ghé / Xong', color: 'bg-emerald-100 text-emerald-800' },
  { value: 'huy', label: 'Đã hủy', color: 'bg-secondary text-muted-foreground' },
]

function csvEscape(val: unknown): string {
  const s = String(val ?? '').replace(/\r?\n/g, ' ')
  if (s.includes(',') || s.includes('"')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

function downloadCsv(filename: string, headers: string[], rows: unknown[][]) {
  const lines = [
    headers.map(csvEscape).join(','),
    ...rows.map((r) => r.map(csvEscape).join(',')),
  ]
  // UTF-8 BOM ensures Vietnamese diacritics display properly in Microsoft Excel
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

interface OrdersPanelProps {
  orders: OrderRecord[]
  onRefresh: () => void
  onUpdateStatus: (id: string, status: OrderStatus) => void
  onDelete: (id: string) => void
}

export function OrdersPanel({
  orders,
  onRefresh,
  onUpdateStatus,
  onDelete,
}: OrdersPanelProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all')

  const stats = useMemo(() => {
    const newCount = orders.filter((o) => o.status === 'moi').length
    const confirmedOrders = orders.filter(
      (o) => o.status === 'da_coc' || o.status === 'hoan_tat'
    )
    const confirmedRevenue = confirmedOrders.reduce((s, o) => s + o.total, 0)
    const totalEstimated = orders
      .filter((o) => o.status !== 'huy')
      .reduce((s, o) => s + o.total, 0)
    return {
      totalCount: orders.length,
      newCount,
      confirmedCount: confirmedOrders.length,
      confirmedRevenue,
      totalEstimated,
    }
  }, [orders])

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false
      if (!search.trim()) return true
      const q = search.toLowerCase()
      return (
        o.code.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q)
      )
    })
  }, [orders, search, statusFilter])

  const handleExportOrders = () => {
    const today = new Date().toISOString().slice(0, 10)
    const statusLabel = (s: OrderStatus) =>
      ORDER_STATUS_OPTIONS.find((x) => x.value === s)?.label || s

    downloadCsv(
      `novera-don-hang-${today}.csv`,
      [
        'Mã đơn',
        'Ngày đặt',
        'Khách hàng',
        'Số điện thoại',
        'Địa chỉ / Ghi chú',
        'Thanh toán',
        'Lịch thuê',
        'Sản phẩm',
        'Tổng tiền (VNĐ)',
        'Tiền cọc (VNĐ)',
        'Mã giảm',
        'Trạng thái',
        'Ảnh bill',
      ],
      filteredOrders.map((o) => [
        o.code,
        new Date(o.createdAt).toLocaleString('vi-VN'),
        o.customerName,
        o.phone,
        o.address,
        o.paymentMethod === 'vietqr' ? 'VietQR' : 'Showroom',
        o.rentalStartDate
          ? `${o.rentalStartDate} -> ${o.rentalEndDate || ''}`
          : '',
        o.items
          .map(
            (i) =>
              `${i.name} (${i.mode === 'rent' ? 'Thuê' : 'Mua'} - ${i.size} x${i.quantity})`
          )
          .join(' | '),
        o.total,
        o.depositAmount,
        o.promoCode || '',
        statusLabel(o.status),
        o.paymentProofUrl || '',
      ])
    )
  }

  return (
    <div className="space-y-5">
      {/* Revenue & Orders Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-card border border-border">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Tổng đơn hàng
          </div>
          <div className="font-serif text-3xl font-bold text-foreground mt-1">
            {stats.totalCount}
          </div>
          <div className="text-xs text-burgundy font-semibold mt-0.5">
            {stats.newCount} đơn mới chờ gọi
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Đã đặt cọc / Hoàn tất
          </div>
          <div className="font-serif text-3xl font-bold text-emerald-700 mt-1">
            {stats.confirmedCount}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            Đơn đã chốt thành công
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-card border border-primary/40">
          <div className="text-[11px] uppercase tracking-wider text-primary font-semibold flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Doanh thu đã chốt</span>
          </div>
          <div className="font-serif text-2xl sm:text-3xl font-bold text-primary mt-1">
            {formatVND(stats.confirmedRevenue)}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">
            Tính đơn Đã cọc & Hoàn tất
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Tổng giá trị (trừ hủy)
          </div>
          <div className="font-serif text-2xl sm:text-3xl font-bold text-foreground mt-1">
            {formatVND(stats.totalEstimated)}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">
            Bao gồm đơn đang tư vấn
          </div>
        </div>
      </div>

      {/* Header + Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold">
            Danh Sách Đơn Hàng & Đặt Thuê ({filteredOrders.length}/{orders.length})
          </h2>
          <p className="text-xs text-muted-foreground">
            Tìm theo tên, SĐT, mã đơn, lọc theo trạng thái hoặc xuất file Excel
            (CSV) để đối soát sổ sách.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={filteredOrders.length === 0}
            onClick={handleExportOrders}
            className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Xuất Excel (CSV)</span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            className="px-4 py-2 rounded-full border border-border bg-card hover:border-primary text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="p-3.5 rounded-2xl bg-card border border-border flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo mã NV-..., tên khách hoặc SĐT..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-background border border-border text-xs focus:outline-none focus:border-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | OrderStatus)
          }
          className="px-3.5 py-2 rounded-xl bg-background border border-border text-xs font-semibold"
        >
          <option value="all">Tất cả trạng thái</option>
          {ORDER_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="p-12 rounded-3xl bg-card border border-border text-center text-sm text-muted-foreground">
          {orders.length === 0
            ? 'Chưa có đơn hàng nào. Khi khách đặt ở trang /thanh-toan, đơn sẽ xuất hiện tại đây ngay lập tức.'
            : 'Không tìm thấy đơn hàng nào khớp với bộ lọc hiện tại.'}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((ord) => {
            const st =
              ORDER_STATUS_OPTIONS.find((s) => s.value === ord.status) ||
              ORDER_STATUS_OPTIONS[0]
            return (
              <div
                key={ord.id}
                className="p-5 rounded-3xl bg-card border border-border shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border/70">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-primary/12 text-primary font-mono text-xs font-bold">
                      {ord.code}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${st.color}`}
                    >
                      {st.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(ord.createdAt).toLocaleString('vi-VN')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        onUpdateStatus(ord.id, e.target.value as OrderStatus)
                      }
                      className="px-3 py-1.5 rounded-xl bg-background border border-border text-xs font-semibold"
                    >
                      {ORDER_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onDelete(ord.id)}
                      className="p-1.5 text-muted-foreground hover:text-burgundy cursor-pointer"
                      title="Xóa đơn"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <div>
                      <strong>Khách hàng:</strong> {ord.customerName}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-primary" />
                      <a
                        href={`tel:${ord.phone}`}
                        className="font-semibold text-burgundy hover:underline"
                      >
                        {ord.phone}
                      </a>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      <strong>Địa chỉ / Ghi chú:</strong> {ord.address}
                    </div>
                    {ord.rentalStartDate && (
                      <div className="inline-flex items-center gap-1.5 text-xs text-primary font-semibold pt-1">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          Thuê: {ord.rentalStartDate} →{' '}
                          {ord.rentalEndDate || '...'}
                          {ord.eventDate ? ` (Tiệc: ${ord.eventDate})` : ''}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5 bg-secondary/40 p-3.5 rounded-2xl text-xs">
                    {ord.items.map((item, i) => (
                      <div key={i} className="flex justify-between gap-2">
                        <span>
                          <strong>{item.name}</strong> (
                          {item.mode === 'rent' ? 'Thuê' : 'Mua'} • Size{' '}
                          {item.size} × {item.quantity})
                        </span>
                        <span className="font-semibold shrink-0">
                          {formatVND(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-border/70 flex justify-between font-bold text-sm">
                      <span>
                        Tổng (
                        {ord.paymentMethod === 'vietqr' ? 'VietQR' : 'Showroom'}
                        {ord.promoCode ? ` • ${ord.promoCode}` : ''})
                      </span>
                      <span className="text-primary">
                        {formatVND(ord.total)}
                      </span>
                    </div>
                    {ord.paymentMethod === 'vietqr' && (
                      <div className="text-burgundy font-medium">
                        Tiền cọc cần kiểm tra: {formatVND(ord.depositAmount)}
                      </div>
                    )}
                    {ord.paymentProofUrl && (
                      <div className="pt-2 border-t border-border/70 flex items-center gap-3">
                        <a
                          href={ord.paymentProofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="h-16 w-14 rounded-xl overflow-hidden border border-primary/50 bg-white shrink-0"
                          title="Bấm xem ảnh bill chuyển khoản rõ nét"
                        >
                          <img
                            src={ord.paymentProofUrl}
                            alt="Bill thanh toán"
                            className="w-full h-full object-cover"
                          />
                        </a>
                        <div className="space-y-0.5">
                          <div className="font-semibold text-emerald-700">
                            Khách đã gửi ảnh thanh toán
                          </div>
                          <a
                            href={ord.paymentProofUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-primary underline"
                          >
                            Mở xem ảnh đầy đủ
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

interface BookingsPanelProps {
  bookings: BookingRecord[]
  onRefresh: () => void
  onUpdateStatus: (id: string, status: BookingStatus) => void
  onDelete: (id: string) => void
}

export function BookingsPanel({
  bookings,
  onRefresh,
  onUpdateStatus,
  onDelete,
}: BookingsPanelProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all')

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false
      if (!search.trim()) return true
      const q = search.toLowerCase()
      return (
        b.code.toLowerCase().includes(q) ||
        b.fullName.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.serviceType.toLowerCase().includes(q)
      )
    })
  }, [bookings, search, statusFilter])

  const handleExportBookings = () => {
    const today = new Date().toISOString().slice(0, 10)
    const statusLabel = (s: BookingStatus) =>
      BOOKING_STATUS_OPTIONS.find((x) => x.value === s)?.label || s

    downloadCsv(
      `novera-lich-hen-${today}.csv`,
      [
        'Mã lịch',
        'Ngày gửi',
        'Khách hàng',
        'Số điện thoại',
        'Dịch vụ',
        'Gói / Dòng sản phẩm',
        'Ngày hẹn',
        'Số đo / Tông màu',
        'Ghi chú',
        'Trạng thái',
      ],
      filteredBookings.map((b) => [
        b.code,
        new Date(b.createdAt).toLocaleString('vi-VN'),
        b.fullName,
        b.phone,
        b.serviceType,
        b.category,
        b.visitDate || '',
        b.metrics.height > 0
          ? `Cao ${b.metrics.height} - Ngực ${b.metrics.bust} - Eo ${b.metrics.waist} - Mông ${b.metrics.hip} (${b.metrics.recommendedSize})`
          : b.metrics.recommendedSize,
        b.note || '',
        statusLabel(b.status),
      ])
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold">
            Lịch Hẹn Atelier & Trang Trí ({filteredBookings.length}/
            {bookings.length})
          </h2>
          <p className="text-xs text-muted-foreground">
            Danh sách khách đặt lịch may đo, thử váy, Trang trí Gia Tiên và Sự
            Kiện.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={filteredBookings.length === 0}
            onClick={handleExportBookings}
            className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Xuất Excel (CSV)</span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            className="px-4 py-2 rounded-full border border-border bg-card hover:border-primary text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="p-3.5 rounded-2xl bg-card border border-border flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo mã AT-..., tên khách, SĐT hoặc dịch vụ..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-background border border-border text-xs focus:outline-none focus:border-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | BookingStatus)
          }
          className="px-3.5 py-2 rounded-xl bg-background border border-border text-xs font-semibold"
        >
          <option value="all">Tất cả trạng thái</option>
          {BOOKING_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="p-12 rounded-3xl bg-card border border-border text-center text-sm text-muted-foreground">
          {bookings.length === 0
            ? 'Chưa có lịch hẹn nào.'
            : 'Không tìm thấy lịch hẹn nào khớp với bộ lọc hiện tại.'}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredBookings.map((bk) => {
            const st =
              BOOKING_STATUS_OPTIONS.find((s) => s.value === bk.status) ||
              BOOKING_STATUS_OPTIONS[0]
            return (
              <div
                key={bk.id}
                className="p-5 rounded-3xl bg-card border border-border shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-border/70">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-primary/12 text-primary font-mono text-xs font-bold">
                      {bk.code}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${st.color}`}
                    >
                      {st.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={bk.status}
                      onChange={(e) =>
                        onUpdateStatus(bk.id, e.target.value as BookingStatus)
                      }
                      className="px-2.5 py-1 rounded-xl bg-background border border-border text-xs font-semibold"
                    >
                      {BOOKING_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onDelete(bk.id)}
                      className="p-1 text-muted-foreground hover:text-burgundy cursor-pointer"
                      title="Xóa lịch hẹn"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1 text-sm">
                  <div className="font-semibold text-foreground">
                    {bk.fullName} —{' '}
                    <a
                      href={`tel:${bk.phone}`}
                      className="text-burgundy hover:underline"
                    >
                      {bk.phone}
                    </a>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {bk.serviceType} • <strong>{bk.category}</strong>
                    {bk.visitDate ? ` • Ngày hẹn: ${bk.visitDate}` : ''}
                  </div>
                  {bk.metrics.height > 0 && (
                    <div className="p-2.5 rounded-xl bg-secondary/50 text-xs text-foreground/90 mt-2">
                      <strong>Số đo CAD:</strong> Cao {bk.metrics.height}cm •
                      Ngực {bk.metrics.bust}cm • Eo {bk.metrics.waist}cm • Mông{' '}
                      {bk.metrics.hip}cm (Size{' '}
                      <strong>{bk.metrics.recommendedSize}</strong>)
                    </div>
                  )}
                  {bk.note && (
                    <div className="text-xs text-muted-foreground italic pt-1">
                      “{bk.note}”
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

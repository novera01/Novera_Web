'use client'

import { useMemo, useState } from 'react'
import {
  Download,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from 'lucide-react'
import { formatVND } from '@/lib/data'

export interface AdminCustomerItem {
  id: string
  fullName: string
  phone: string
  email: string
  address?: string
  createdAt?: string
  ordersCount: number
  bookingsCount: number
  totalSpent: number
}

interface CustomersPanelProps {
  customers: AdminCustomerItem[]
  onRefresh: () => void
  onDelete: (id: string) => void
}

function csvEscape(val: unknown): string {
  const s = String(val ?? '').replace(/\r?\n/g, ' ')
  if (s.includes(',') || s.includes('"')) return `"${s.replace(/"/g, '""')}"`
  return s
}

export default function CustomersPanel({
  customers,
  onRefresh,
  onDelete,
}: CustomersPanelProps) {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (!search.trim()) return customers
    const q = search.toLowerCase()
    return customers.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q)
    )
  }, [customers, search])

  const activeBuyers = customers.filter(
    (c) => c.ordersCount > 0 || c.bookingsCount > 0
  ).length

  const handleExport = () => {
    const today = new Date().toISOString().slice(0, 10)
    const headers = [
      'Họ và tên',
      'Số điện thoại',
      'Email',
      'Địa chỉ',
      'Ngày đăng ký',
      'Số đơn hàng',
      'Số lịch hẹn',
      'Tổng chi tiêu (VNĐ)',
    ]
    const rows = filtered.map((c) => [
      c.fullName,
      c.phone,
      c.email || '',
      c.address || '',
      c.createdAt ? new Date(c.createdAt).toLocaleDateString('vi-VN') : '',
      c.ordersCount,
      c.bookingsCount,
      c.totalSpent,
    ])
    const lines = [
      headers.map(csvEscape).join(','),
      ...rows.map((r) => r.map(csvEscape).join(',')),
    ]
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `novera-khach-hang-${today}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-card border border-border">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Tổng khách đăng ký
          </div>
          <div className="font-serif text-3xl font-bold text-foreground mt-1">
            {customers.length}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Khách đã đặt đơn / lịch
          </div>
          <div className="font-serif text-3xl font-bold text-primary mt-1">
            {activeBuyers}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border col-span-2 sm:col-span-1">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Tổng chi tiêu thành viên
          </div>
          <div className="font-serif text-2xl font-bold text-emerald-700 mt-1">
            {formatVND(customers.reduce((s, c) => s + c.totalSpent, 0))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <span>
              Danh Sách Khách Hàng ({filtered.length}/{customers.length})
            </span>
          </h2>
          <p className="text-xs text-muted-foreground">
            Quản lý thành viên đã đăng ký tài khoản, xem số đơn và xuất Excel để
            chăm sóc khách thân thiết.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExport}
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

      <div className="p-3.5 rounded-2xl bg-card border border-border">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, SĐT hoặc email khách hàng..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-background border border-border text-xs focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-3xl bg-card border border-border text-center text-sm text-muted-foreground">
          {customers.length === 0
            ? 'Chưa có khách hàng nào đăng ký tài khoản thành viên.'
            : 'Không tìm thấy khách hàng phù hợp.'}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="p-5 rounded-3xl bg-card border border-border shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-border/70">
                <div>
                  <div className="font-serif text-xl font-semibold text-foreground">
                    {c.fullName}
                  </div>
                  {c.createdAt && (
                    <div className="text-[11px] text-muted-foreground">
                      Đăng ký:{' '}
                      {new Date(c.createdAt).toLocaleDateString('vi-VN')}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(c.id)}
                  className="p-1.5 text-muted-foreground hover:text-burgundy cursor-pointer"
                  title="Xóa tài khoản khách"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-1.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-primary" />
                  <a
                    href={`tel:${c.phone}`}
                    className="font-semibold text-burgundy hover:underline"
                  >
                    {c.phone}
                  </a>
                </div>
                {c.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-primary" />
                    <span>{c.email}</span>
                  </div>
                )}
                {c.address && (
                  <div className="flex items-start gap-2">
                    <MapPin className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                    <span>{c.address}</span>
                  </div>
                )}
              </div>

              <div className="pt-2.5 border-t border-border/60 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  <strong>{c.ordersCount}</strong> đơn hàng •{' '}
                  <strong>{c.bookingsCount}</strong> lịch hẹn
                </span>
                <span className="font-bold text-primary">
                  {formatVND(c.totalSpent)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  BadgeCheck,
  Check,
  ExternalLink,
  EyeOff,
  MessageSquare,
  Star,
  Trash2,
} from 'lucide-react'
import type { ReviewRecord, ReviewStatus } from '@/lib/server-reviews'

const STATUS_META: Record<
  ReviewStatus,
  { label: string; cls: string }
> = {
  pending: {
    label: 'Chờ duyệt',
    cls: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  approved: {
    label: 'Đang hiển thị',
    cls: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  rejected: {
    label: 'Đã ẩn',
    cls: 'bg-secondary text-muted-foreground border-border',
  },
}

export default function ReviewsPanel({
  reviews,
  onUpdate,
  onDelete,
}: {
  reviews: ReviewRecord[]
  onUpdate: (
    id: string,
    status: ReviewStatus,
    adminReply?: string
  ) => Promise<void>
  onDelete: (id: string) => Promise<void>
}) {
  const [filter, setFilter] = useState<'all' | ReviewStatus>('all')
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState<string | null>(null)

  const pendingCount = reviews.filter((r) => r.status === 'pending').length
  const filtered =
    filter === 'all' ? reviews : reviews.filter((r) => r.status === filter)

  const handleAction = async (
    id: string,
    status: ReviewStatus,
    adminReply?: string
  ) => {
    setBusyId(id)
    try {
      await onUpdate(id, status, adminReply)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="p-6 rounded-3xl bg-card border border-border space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-foreground flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            <span>Duyệt Đánh Giá Sản Phẩm ({reviews.length})</span>
            {pendingCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-burgundy text-white font-sans text-xs font-bold">
                {pendingCount} chờ duyệt
              </span>
            )}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Khách hàng đã đăng nhập gửi đánh giá tại từng trang sản phẩm. Chỉ
            đánh giá được <strong>Duyệt</strong> mới hiển thị công khai.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: `Tất cả (${reviews.length})` },
              { id: 'pending', label: `Chờ duyệt (${pendingCount})` },
              {
                id: 'approved',
                label: `Đã duyệt (${reviews.filter((r) => r.status === 'approved').length})`,
              },
              {
                id: 'rejected',
                label: `Đã ẩn (${reviews.filter((r) => r.status === 'rejected').length})`,
              },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                filter === f.id
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background border-border text-foreground/80 hover:border-primary'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 rounded-2xl bg-background border border-dashed border-border text-center text-xs text-muted-foreground">
          Chưa có đánh giá nào trong mục này.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((rev) => {
            const meta = STATUS_META[rev.status]
            const replyVal =
              replyDrafts[rev.id] !== undefined
                ? replyDrafts[rev.id]
                : rev.adminReply || ''
            const isBusy = busyId === rev.id

            return (
              <div
                key={rev.id}
                className="p-4 rounded-2xl bg-background border border-border space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${meta.cls}`}
                      >
                        {meta.label}
                      </span>
                      <Link
                        href={`/san-pham/${rev.productId}`}
                        target="_blank"
                        className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
                      >
                        <span>{rev.productName}</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <strong className="text-foreground">
                        {rev.customerName}
                      </strong>
                      <span>• {rev.phone}</span>
                      {rev.verifiedBuyer && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Đã đặt đơn
                        </span>
                      )}
                      <span>
                        • {new Date(rev.createdAt).toLocaleString('vi-VN')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 text-primary">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s <= rev.rating ? 'fill-current' : 'text-border'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line bg-card p-3 rounded-xl border border-border/60">
                  “{rev.comment}”
                </p>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={replyVal}
                    onChange={(e) =>
                      setReplyDrafts({
                        ...replyDrafts,
                        [rev.id]: e.target.value,
                      })
                    }
                    placeholder="Phản hồi của NOVERA (tùy chọn)..."
                    className="flex-1 px-3 py-1.5 rounded-xl bg-card border border-border text-xs"
                  />
                  <div className="flex flex-wrap items-center gap-1.5">
                    {rev.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleAction(rev.id, 'approved', replyVal)
                        }
                        className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Duyệt hiển thị</span>
                      </button>
                    )}
                    {rev.status === 'approved' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleAction(rev.id, 'approved', replyVal)
                        }
                        className="px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        Lưu phản hồi
                      </button>
                    )}
                    {rev.status !== 'rejected' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleAction(rev.id, 'rejected', replyVal)
                        }
                        className="px-3 py-1.5 rounded-full border border-border bg-card hover:border-burgundy text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>Ẩn</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onDelete(rev.id)}
                      className="px-2.5 py-1.5 rounded-full border border-burgundy/40 text-burgundy hover:bg-burgundy hover:text-white text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      title="Xóa đánh giá"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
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

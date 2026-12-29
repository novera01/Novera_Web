'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import {
  BadgeCheck,
  Clock,
  Loader2,
  LogIn,
  MessageSquare,
  Send,
  Star,
} from 'lucide-react'
import type { PublicReview } from '@/lib/server-reviews'
import { useStore } from '@/lib/store'

export default function ProductReviews({
  productId,
  productName,
}: {
  productId: string
  productName: string
}) {
  const { currentUser, isAdmin } = useStore()

  const [reviews, setReviews] = useState<PublicReview[]>([])
  const [averageRating, setAverageRating] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [ownPending, setOwnPending] = useState<PublicReview | null>(null)
  const [alreadyReviewed, setAlreadyReviewed] = useState(false)
  const [loading, setLoading] = useState(true)

  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err'
    msg: string
  } | null>(null)

  const loadReviews = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(
        `/api/reviews?productId=${encodeURIComponent(productId)}`,
        { cache: 'no-store' }
      )
      if (res.ok) {
        const data = await res.json()
        setReviews(data.reviews || [])
        setAverageRating(data.averageRating || 0)
        setTotalCount(data.totalCount || 0)
        setOwnPending(data.ownPending || null)
        setAlreadyReviewed(Boolean(data.alreadyReviewed))
      }
    } finally {
      setLoading(false)
    }
  }, [productId])

  useEffect(() => {
    loadReviews()
  }, [loadReviews, currentUser?.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFeedback(null)
    if (comment.trim().length < 5) {
      setFeedback({
        type: 'err',
        msg: 'Vui lòng viết cảm nhận tối thiểu 5 ký tự.',
      })
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          rating,
          comment: comment.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setFeedback({
          type: 'err',
          msg: data.error || 'Không thể gửi đánh giá lúc này.',
        })
      } else {
        setComment('')
        setOwnPending(data.review)
        setAlreadyReviewed(true)
        setFeedback({
          type: 'ok',
          msg: 'Cảm ơn bạn! Đánh giá đã được gửi và sẽ hiển thị sau khi NOVERA kiểm duyệt.',
        })
      }
    } catch {
      setFeedback({
        type: 'err',
        msg: 'Lỗi kết nối máy chủ. Vui lòng thử lại.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="space-y-8 pt-10 border-t border-border">
      {/* Header & Summary */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.22em] text-primary font-semibold">
            Đánh Giá Từ Khách Hàng
          </div>
          <h2 className="font-serif text-3xl font-semibold text-foreground mt-1">
            Cảm Nhận Về {productName}
          </h2>
        </div>

        <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-card border border-border self-start sm:self-auto">
          <div className="text-3xl font-serif font-bold text-primary">
            {totalCount > 0 ? averageRating.toFixed(1) : '—'}
          </div>
          <div>
            <div className="flex gap-0.5 text-primary">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`h-3.5 w-3.5 ${
                    s <= Math.round(averageRating)
                      ? 'fill-current'
                      : 'text-border'
                  }`}
                />
              ))}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              {totalCount > 0
                ? `${totalCount} đánh giá đã duyệt`
                : 'Chưa có đánh giá nào'}
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left: Write Review Box */}
        <div className="lg:col-span-5">
          {currentUser ? (
            alreadyReviewed ? (
              <div className="p-6 rounded-3xl bg-card border border-border space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>
                    {ownPending
                      ? 'Đánh giá của bạn đang chờ duyệt'
                      : 'Bạn đã đánh giá sản phẩm này'}
                  </span>
                </div>
                {ownPending && (
                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5 text-primary">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= ownPending.rating
                                ? 'fill-current'
                                : 'text-border'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                        Chờ kiểm duyệt
                      </span>
                    </div>
                    <p className="text-xs text-foreground/85 leading-relaxed">
                      “{ownPending.comment}”
                    </p>
                  </div>
                )}
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Cảm ơn <strong>{currentUser.fullName}</strong> đã chia sẻ cảm
                  nhận cùng NOVERA.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="p-6 rounded-3xl bg-card border border-border space-y-4 shadow-xs"
              >
                <div>
                  <h3 className="font-serif text-xl font-semibold text-foreground">
                    Viết đánh giá của bạn
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Đăng nhập với tên{' '}
                    <strong className="text-foreground">
                      {currentUser.fullName}
                    </strong>
                    . Đánh giá sẽ hiển thị sau khi NOVERA kiểm duyệt.
                  </p>
                </div>

                {/* Star selector */}
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-foreground">
                    Mức độ hài lòng
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => {
                      const active = s <= (hoverRating || rating)
                      return (
                        <button
                          key={s}
                          type="button"
                          onMouseEnter={() => setHoverRating(s)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setRating(s)}
                          className="p-1 cursor-pointer transition-transform hover:scale-110"
                          aria-label={`${s} sao`}
                        >
                          <Star
                            className={`h-6 w-6 ${
                              active
                                ? 'text-primary fill-current'
                                : 'text-border'
                            }`}
                          />
                        </button>
                      )
                    })}
                    <span className="ml-2 text-xs font-semibold text-primary">
                      {rating}/5 sao
                    </span>
                  </div>
                </div>

                {/* Comment */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Cảm nhận về thiết kế & chất liệu
                  </label>
                  <textarea
                    required
                    minLength={5}
                    maxLength={1000}
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Chia sẻ trải nghiệm thử đồ, chất liệu vải, phom dáng hoặc dịch vụ tư vấn..."
                    className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-sm focus:outline-none focus:border-primary"
                  />
                </div>

                {feedback && (
                  <div
                    className={`p-3 rounded-2xl text-xs font-medium ${
                      feedback.type === 'ok'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-burgundy/10 text-burgundy border border-burgundy/25'
                    }`}
                  >
                    {feedback.msg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>{submitting ? 'Đang gửi...' : 'Gửi đánh giá'}</span>
                </button>
              </form>
            )
          ) : (
            <div className="p-6 rounded-3xl bg-secondary/50 border border-border space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-full bg-primary/15 text-primary flex items-center justify-center">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-semibold text-foreground">
                    Chia sẻ cảm nhận của bạn
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {isAdmin
                      ? 'Bạn đang đăng nhập tài khoản quản trị. Vào trang Admin để duyệt đánh giá.'
                      : 'Vui lòng đăng nhập tài khoản thành viên để viết đánh giá cho sản phẩm này.'}
                  </p>
                </div>
              </div>
              {isAdmin ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-xs uppercase tracking-wider font-semibold"
                >
                  <span>Đi tới trang duyệt đánh giá</span>
                </Link>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href="/dang-nhap"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary hover:bg-accent text-primary-foreground text-xs uppercase tracking-wider font-semibold"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Đăng nhập để đánh giá</span>
                  </Link>
                  <Link
                    href="/dang-ky"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border bg-card hover:border-primary text-xs font-semibold text-foreground"
                  >
                    <span>Đăng ký thành viên</span>
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Approved Reviews List */}
        <div className="lg:col-span-7 space-y-4">
          {loading ? (
            <div className="p-8 rounded-3xl bg-card border border-border text-center text-xs text-muted-foreground">
              Đang tải đánh giá...
            </div>
          ) : reviews.length === 0 ? (
            <div className="p-8 rounded-3xl bg-card border border-border text-center space-y-2">
              <div className="flex justify-center gap-1 text-primary/40">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="h-4 w-4" />
                ))}
              </div>
              <p className="text-sm font-medium text-foreground">
                Chưa có đánh giá nào được hiển thị cho mẫu này
              </p>
              <p className="text-xs text-muted-foreground">
                Hãy là khách hàng đầu tiên chia sẻ trải nghiệm của bạn!
              </p>
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-5 rounded-3xl bg-card border border-border space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="h-9 w-9 rounded-full bg-primary/15 text-primary font-serif font-bold flex items-center justify-center text-sm">
                      {rev.customerName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-foreground">
                          {rev.customerName}
                        </span>
                        {rev.verifiedBuyer && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                            <BadgeCheck className="h-3 w-3" />
                            <span>Đã trải nghiệm tại NOVERA</span>
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {new Date(rev.createdAt).toLocaleDateString('vi-VN')}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-0.5 text-primary">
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

                <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">
                  {rev.comment}
                </p>

                {rev.adminReply && (
                  <div className="p-3.5 rounded-2xl bg-secondary/60 border-l-2 border-primary text-xs space-y-1">
                    <div className="font-semibold text-primary">
                      Phản hồi từ NOVERA
                    </div>
                    <p className="text-foreground/85 leading-relaxed">
                      {rev.adminReply}
                    </p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}

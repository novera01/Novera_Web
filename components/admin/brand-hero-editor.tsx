'use client'

import {
  ArrowRight,
  Bell,
  Eye,
  Phone,
  Plus,
  QrCode,
  Sparkles,
} from 'lucide-react'
import ImageUploadField from '@/components/admin/image-upload-field'
import { SiteContent } from '@/lib/content-types'

interface BrandHeroEditorProps {
  draft: SiteContent
  onChange: (next: SiteContent) => void
}

export default function BrandHeroEditor({
  draft,
  onChange,
}: BrandHeroEditorProps) {
  const { brand, heroSlides } = draft

  return (
    <div className="space-y-8">
      {/* Brand Info + Live Header/Manifesto Preview */}
      <div className="p-6 rounded-3xl bg-card border border-border space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-semibold">
            Thông Tin Thương Hiệu, Tuyên Ngôn & Liên Hệ
          </h2>
          <span className="text-[11px] text-primary font-semibold inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" />
            <span>Xem trước trực tiếp bên dưới</span>
          </span>
        </div>

        {/* Live Top Bar + Logo + Manifesto Preview */}
        <div className="rounded-2xl border border-primary/35 overflow-hidden bg-background shadow-xs">
          <div className="bg-burgundy text-burgundy-foreground px-4 py-1.5 flex items-center justify-between text-[10px] uppercase tracking-widest">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-[#E8C98A]" />
              <span>
                {brand.name} • {brand.servicesText}
              </span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3 w-3" />
              <span>Hotline: {brand.hotline}</span>
            </span>
          </div>
          <div className="p-5 grid md:grid-cols-12 gap-5 items-center bg-card/60">
            <div className="md:col-span-4 flex items-center gap-3">
              <div className="h-11 w-11 rounded-full overflow-hidden border border-primary/60 bg-[#1B1612] shrink-0">
                <img
                  src="/images/novera-logo.jpg"
                  alt={brand.name}
                  className="w-full h-full object-cover scale-110"
                />
              </div>
              <div>
                <div className="font-serif text-xl font-bold tracking-[0.2em]">
                  {brand.name}
                </div>
                <div className="text-[9px] uppercase tracking-[0.25em] text-primary font-semibold">
                  {brand.tagline}
                </div>
              </div>
            </div>
            <div className="md:col-span-8 md:border-l md:border-border md:pl-5 space-y-1">
              <div className="text-[10px] uppercase tracking-[0.2em] text-primary font-semibold">
                {brand.manifestoEyebrow}
              </div>
              <div className="font-serif text-lg font-semibold text-foreground leading-snug">
                {brand.manifestoTitle}
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {brand.manifestoDescription}
              </p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { key: 'name' as const, label: 'Tên thương hiệu' },
            { key: 'tagline' as const, label: 'Dòng phụ (Tagline)' },
            { key: 'servicesText' as const, label: 'Dịch vụ chính' },
            { key: 'hotline' as const, label: 'Hotline' },
            { key: 'zaloUrl' as const, label: 'Link Zalo' },
            { key: 'address' as const, label: 'Địa chỉ Showroom (tự đồng bộ Google Maps)' },
            { key: 'hours' as const, label: 'Giờ mở cửa' },
            { key: 'email' as const, label: 'Email liên hệ' },
            { key: 'manifestoEyebrow' as const, label: 'Nhãn nhỏ phía trên Tuyên ngôn' },
          ].map((f) => (
            <div key={f.key} className="space-y-1">
              <label className="text-xs font-semibold">{f.label}</label>
              <input
                value={brand[f.key]}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    brand: { ...brand, [f.key]: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
              />
            </div>
          ))}
        </div>

        <div className="space-y-3 pt-1">
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              Tiêu đề Tuyên ngôn (Manifesto)
            </label>
            <input
              value={brand.manifestoTitle}
              onChange={(e) =>
                onChange({
                  ...draft,
                  brand: { ...brand, manifestoTitle: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              Nội dung giới thiệu thương hiệu
            </label>
            <textarea
              rows={3}
              value={brand.manifestoDescription}
              onChange={(e) =>
                onChange({
                  ...draft,
                  brand: { ...brand, manifestoDescription: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
            />
          </div>
          <ImageUploadField
            label="Ảnh Poster Giới thiệu (/gioi-thieu)"
            value={brand.posterImage}
            onChange={(url) =>
              onChange({
                ...draft,
                brand: { ...brand, posterImage: url },
              })
            }
          />
        </div>
      </div>

      {/* VietQR Bank & Telegram */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-card border border-border space-y-4">
          <div className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-2xl font-semibold">
              Tài Khoản Ngân Hàng (VietQR Đặt Cọc)
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                Mã ngân hàng (MB, VCB, TCB, ACB...)
              </label>
              <input
                value={brand.bankId}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    brand: { ...brand, bankId: e.target.value.toUpperCase() },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm font-mono uppercase"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Tỷ lệ đặt cọc (%)</label>
              <input
                type="number"
                min={10}
                max={100}
                value={brand.depositPercent}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    brand: {
                      ...brand,
                      depositPercent: Number(e.target.value) || 30,
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Số tài khoản</label>
              <input
                value={brand.bankAccountNo}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    brand: { ...brand, bankAccountNo: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                Tên chủ tài khoản (không dấu)
              </label>
              <input
                value={brand.bankAccountName}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    brand: {
                      ...brand,
                      bankAccountName: e.target.value.toUpperCase(),
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm uppercase"
              />
            </div>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-card border border-border space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-2xl font-semibold">
              Thông Báo Đơn Mới Qua Telegram
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Tùy chọn: điền Bot Token & Chat ID để nhận tin nhắn ngay trên điện
            thoại mỗi khi có khách đặt đơn, gửi ảnh bill hoặc đặt lịch.
          </p>
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold">Telegram Bot Token</label>
              <input
                value={brand.telegramBotToken || ''}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    brand: { ...brand, telegramBotToken: e.target.value },
                  })
                }
                placeholder="123456:ABC-DEF..."
                className="w-full px-3 py-2 rounded-xl bg-background border border-border text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Telegram Chat ID</label>
              <input
                value={brand.telegramChatId || ''}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    brand: { ...brand, telegramChatId: e.target.value },
                  })
                }
                placeholder="-100123456789 hoặc ID cá nhân"
                className="w-full px-3 py-2 rounded-xl bg-background border border-border text-xs font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Hero Slides + Live Banner Card Preview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold">
              Banner Hero Trang Chủ ({heroSlides.length} slide)
            </h2>
            <p className="text-xs text-muted-foreground">
              Chỉnh tiêu đề, mô tả, 2 nút bấm (CTA) và xem trước khung banner
              ngay bên cạnh.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...draft,
                heroSlides: [
                  ...heroSlides,
                  {
                    id: `slide-${Date.now()}`,
                    eyebrow: 'BỘ SƯU TẬP MỚI',
                    title: 'Tiêu Đề Banner Mới',
                    subtitle: 'Mô tả ngắn về bộ sưu tập hoặc dịch vụ mới.',
                    image: '/images/ao-cuoi.jpg',
                    ctaPrimaryLabel: 'Khám phá ngay',
                    ctaPrimaryHref: '/san-pham',
                    ctaSecondaryLabel: 'Đặt lịch hẹn',
                    ctaSecondaryHref: '/atelier',
                  },
                ],
              })
            }
            className="px-4 py-2 rounded-full bg-burgundy text-burgundy-foreground text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm slide</span>
          </button>
        </div>

        {heroSlides.map((s, idx) => (
          <div
            key={s.id}
            className="p-5 rounded-3xl bg-card border border-border grid xl:grid-cols-12 gap-6 items-start"
          >
            <div className="xl:col-span-7 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  Slide #{idx + 1}
                </span>
                {heroSlides.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...draft,
                        heroSlides: heroSlides.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-xs text-burgundy hover:underline cursor-pointer"
                  >
                    Xóa slide
                  </button>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">
                    Nhãn nhỏ phía trên
                  </label>
                  <input
                    value={s.eyebrow}
                    onChange={(e) => {
                      const next = [...heroSlides]
                      next[idx] = { ...s, eyebrow: e.target.value }
                      onChange({ ...draft, heroSlides: next })
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Tiêu đề lớn</label>
                  <input
                    value={s.title}
                    onChange={(e) => {
                      const next = [...heroSlides]
                      next[idx] = { ...s, title: e.target.value }
                      onChange({ ...draft, heroSlides: next })
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Mô tả phụ</label>
                <textarea
                  rows={2}
                  value={s.subtitle}
                  onChange={(e) => {
                    const next = [...heroSlides]
                    next[idx] = { ...s, subtitle: e.target.value }
                    onChange({ ...draft, heroSlides: next })
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">
                    Chữ nút chính (Vàng)
                  </label>
                  <input
                    value={s.ctaPrimaryLabel}
                    onChange={(e) => {
                      const next = [...heroSlides]
                      next[idx] = { ...s, ctaPrimaryLabel: e.target.value }
                      onChange({ ...draft, heroSlides: next })
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">
                    Đường dẫn nút chính
                  </label>
                  <input
                    value={s.ctaPrimaryHref}
                    onChange={(e) => {
                      const next = [...heroSlides]
                      next[idx] = { ...s, ctaPrimaryHref: e.target.value }
                      onChange({ ...draft, heroSlides: next })
                    }}
                    placeholder="/san-pham"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">
                    Chữ nút phụ (Viền)
                  </label>
                  <input
                    value={s.ctaSecondaryLabel}
                    onChange={(e) => {
                      const next = [...heroSlides]
                      next[idx] = { ...s, ctaSecondaryLabel: e.target.value }
                      onChange({ ...draft, heroSlides: next })
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">
                    Đường dẫn nút phụ
                  </label>
                  <input
                    value={s.ctaSecondaryHref}
                    onChange={(e) => {
                      const next = [...heroSlides]
                      next[idx] = { ...s, ctaSecondaryHref: e.target.value }
                      onChange({ ...draft, heroSlides: next })
                    }}
                    placeholder="/atelier"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-xs font-mono"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Ảnh Banner Slide"
                value={s.image}
                onChange={(url) => {
                  const next = [...heroSlides]
                  next[idx] = { ...s, image: url }
                  onChange({ ...draft, heroSlides: next })
                }}
              />
            </div>

            {/* Live Hero Slide Preview */}
            <div className="xl:col-span-5 space-y-2">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-primary">
                <Eye className="h-3.5 w-3.5" />
                <span>Xem trước Banner #{idx + 1}</span>
              </div>
              <div className="rounded-3xl border border-primary/30 bg-gradient-to-br from-background via-card to-secondary/70 p-4 grid grid-cols-12 gap-3 items-center shadow-sm">
                <div className="col-span-7 space-y-2">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-card border border-primary/30 text-[8px] uppercase tracking-wider text-primary font-semibold line-clamp-1">
                    {s.eyebrow}
                  </span>
                  <div className="font-serif text-lg font-semibold text-foreground leading-tight line-clamp-3">
                    {s.title}
                  </div>
                  <p className="text-[10px] text-muted-foreground line-clamp-3">
                    {s.subtitle}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2.5 py-1 rounded-full bg-primary text-primary-foreground text-[8px] uppercase font-semibold inline-flex items-center gap-1">
                      <span>{s.ctaPrimaryLabel}</span>
                      <ArrowRight className="h-2.5 w-2.5" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-card border border-primary/40 text-foreground text-[8px] uppercase font-semibold">
                      {s.ctaSecondaryLabel}
                    </span>
                  </div>
                </div>
                <div className="col-span-5">
                  <div className="aspect-[3/4] rounded-t-[80px] rounded-b-2xl overflow-hidden border border-primary/30 bg-secondary">
                    <img
                      src={s.image}
                      alt={s.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

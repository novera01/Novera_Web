'use client'

import { Check, Eye, Plus, Trash2 } from 'lucide-react'
import ImageUploadField from '@/components/admin/image-upload-field'
import { DecorPackage, SiteContent } from '@/lib/content-types'
import { formatVND } from '@/lib/data'

interface CatalogDecorEditorProps {
  draft: SiteContent
  onChange: (next: SiteContent) => void
}

function DecorSectionEditor({
  title,
  addLabel,
  defaultImage,
  packages,
  onUpdate,
}: {
  title: string
  addLabel: string
  defaultImage: string
  packages: DecorPackage[]
  onUpdate: (next: DecorPackage[]) => void
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-2xl font-semibold">
          {title} ({packages.length})
        </h2>
        <button
          type="button"
          onClick={() =>
            onUpdate([
              ...packages,
              {
                id: `pkg-${Date.now()}`,
                name: 'Gói Dịch Vụ Mới',
                tag: 'Thiết kế riêng',
                priceFrom: 'Từ 6.500.000đ',
                summary: 'Mô tả ngắn về gói trang trí...',
                highlights: [
                  'Hạng mục trang trí 1',
                  'Hạng mục trang trí 2',
                  'Thi công & thu dọn trọn gói',
                ],
                image: defaultImage,
              },
            ])
          }
          className="px-4 py-2 rounded-full bg-burgundy text-burgundy-foreground text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{addLabel}</span>
        </button>
      </div>

      <div className="space-y-4">
        {packages.map((pkg, idx) => (
          <div
            key={pkg.id}
            className="p-5 rounded-3xl bg-card border border-border grid xl:grid-cols-12 gap-6 items-start"
          >
            {/* Editor */}
            <div className="xl:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/70">
                <span className="font-semibold text-sm text-primary">
                  {pkg.name}
                </span>
                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(pkg.featured)}
                      onChange={(e) => {
                        const next = [...packages]
                        next[idx] = { ...pkg, featured: e.target.checked }
                        onUpdate(next)
                      }}
                      className="accent-[#B68942]"
                    />
                    <span>Gói nổi bật (viền vàng)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate(packages.filter((_, i) => i !== idx))
                    }
                    className="text-xs text-burgundy hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Xóa gói</span>
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Tên gói</label>
                  <input
                    value={pkg.name}
                    onChange={(e) => {
                      const next = [...packages]
                      next[idx] = { ...pkg, name: e.target.value }
                      onUpdate(next)
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Giá hiển thị</label>
                  <input
                    value={pkg.priceFrom}
                    onChange={(e) => {
                      const next = [...packages]
                      next[idx] = { ...pkg, priceFrom: e.target.value }
                      onUpdate(next)
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Nhãn (Tag)</label>
                  <input
                    value={pkg.tag}
                    onChange={(e) => {
                      const next = [...packages]
                      next[idx] = { ...pkg, tag: e.target.value }
                      onUpdate(next)
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Mô tả ngắn</label>
                <textarea
                  rows={2}
                  value={pkg.summary}
                  onChange={(e) => {
                    const next = [...packages]
                    next[idx] = { ...pkg, summary: e.target.value }
                    onUpdate(next)
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">
                  Danh sách hạng mục trong gói (mỗi dòng 1 ý)
                </label>
                <textarea
                  rows={4}
                  value={pkg.highlights.join('\n')}
                  onChange={(e) => {
                    const next = [...packages]
                    next[idx] = {
                      ...pkg,
                      highlights: e.target.value
                        .split('\n')
                        .map((line) => line.trim())
                        .filter(Boolean),
                    }
                    onUpdate(next)
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-xs leading-relaxed"
                />
              </div>

              <ImageUploadField
                label="Ảnh minh họa gói"
                value={pkg.image}
                onChange={(url) => {
                  const next = [...packages]
                  next[idx] = { ...pkg, image: url }
                  onUpdate(next)
                }}
              />
            </div>

            {/* Live Decor Card Preview */}
            <div className="xl:col-span-4 space-y-2">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-primary">
                <Eye className="h-3.5 w-3.5" />
                <span>Xem trước thẻ gói</span>
              </div>
              <div
                className={`rounded-3xl overflow-hidden border ${
                  pkg.featured
                    ? 'bg-gradient-to-b from-card to-secondary/60 border-primary shadow-md'
                    : 'bg-card border-border shadow-xs'
                }`}
              >
                <div className="aspect-[4/3] bg-secondary relative overflow-hidden">
                  <img
                    src={pkg.image}
                    alt={pkg.name}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      pkg.featured
                        ? 'bg-burgundy text-burgundy-foreground'
                        : 'bg-card/90 text-primary border border-border'
                    }`}
                  >
                    {pkg.tag}
                  </span>
                </div>
                <div className="p-4 space-y-2">
                  <div className="font-serif text-lg font-semibold leading-snug">
                    {pkg.name}
                  </div>
                  <div className="font-serif text-lg font-bold text-primary">
                    {pkg.priceFrom}
                  </div>
                  <p className="text-[11px] text-muted-foreground line-clamp-2">
                    {pkg.summary}
                  </p>
                  <ul className="space-y-1 pt-2 border-t border-border/60 text-[11px] text-foreground/85">
                    {pkg.highlights.slice(0, 4).map((h, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <Check className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function CatalogDecorEditor({
  draft,
  onChange,
}: CatalogDecorEditorProps) {
  return (
    <div className="space-y-10">
      {/* 1. 5 Categories + Live Preview */}
      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          5 Dòng Sản Phẩm Chủ Lực (Xem trước trực tiếp)
        </h2>
        <div className="space-y-4">
          {draft.categories.map((c, idx) => (
            <div
              key={c.id}
              className="p-5 rounded-3xl bg-card border border-border grid xl:grid-cols-12 gap-6 items-start"
            >
              <div className="xl:col-span-8 space-y-3">
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Tên dòng</label>
                    <input
                      value={c.name}
                      onChange={(e) => {
                        const next = [...draft.categories]
                        next[idx] = { ...c, name: e.target.value }
                        onChange({ ...draft, categories: next })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Tên phụ (Subtitle)
                    </label>
                    <input
                      value={c.subtitle}
                      onChange={(e) => {
                        const next = [...draft.categories]
                        next[idx] = { ...c, subtitle: e.target.value }
                        onChange({ ...draft, categories: next })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Giá thuê từ (VNĐ)
                    </label>
                    <input
                      type="number"
                      value={c.startingRent}
                      onChange={(e) => {
                        const next = [...draft.categories]
                        next[idx] = {
                          ...c,
                          startingRent: Number(e.target.value) || 0,
                        }
                        onChange({ ...draft, categories: next })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Nhãn số lượng
                    </label>
                    <input
                      value={c.countLabel}
                      onChange={(e) => {
                        const next = [...draft.categories]
                        next[idx] = { ...c, countLabel: e.target.value }
                        onChange({ ...draft, categories: next })
                      }}
                      placeholder="24+ thiết kế"
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Mô tả dòng</label>
                  <textarea
                    rows={2}
                    value={c.description}
                    onChange={(e) => {
                      const next = [...draft.categories]
                      next[idx] = { ...c, description: e.target.value }
                      onChange({ ...draft, categories: next })
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
                <ImageUploadField
                  label="Ảnh đại diện dòng sản phẩm"
                  value={c.image}
                  onChange={(url) => {
                    const next = [...draft.categories]
                    next[idx] = { ...c, image: url }
                    onChange({ ...draft, categories: next })
                  }}
                />
              </div>

              {/* Live Category Card Preview */}
              <div className="xl:col-span-4 flex flex-col items-center xl:items-start space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-primary">
                  <Eye className="h-3.5 w-3.5" />
                  <span>Xem trước thẻ danh mục</span>
                </div>
                <div className="w-full max-w-[230px] rounded-3xl overflow-hidden border border-border bg-card shadow-sm">
                  <div className="aspect-[3/4] relative bg-secondary overflow-hidden">
                    <img
                      src={c.image}
                      alt={c.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-foreground/65 via-foreground/20 to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3 text-white">
                      <div className="text-[9px] uppercase tracking-[0.2em] text-[#F5DC9F]">
                        {c.subtitle}
                      </div>
                      <div className="font-serif text-xl font-semibold">
                        {c.name}
                      </div>
                    </div>
                  </div>
                  <div className="p-3 space-y-1.5">
                    <p className="text-[11px] text-muted-foreground line-clamp-2">
                      {c.description}
                    </p>
                    <div className="pt-1.5 border-t border-border/60 flex justify-between text-[10px]">
                      <span className="text-primary font-semibold">
                        Thuê từ {formatVND(c.startingRent)}
                      </span>
                      <span className="text-muted-foreground">
                        {c.countLabel}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Studio Services + Live Preview */}
      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Dịch Vụ Studio (Makeup • Concept • Ngoại Cảnh)
        </h2>
        <div className="space-y-4">
          {draft.studioServices.map((srv, idx) => (
            <div
              key={srv.id}
              className="p-5 rounded-3xl bg-card border border-border grid xl:grid-cols-12 gap-6 items-start"
            >
              <div className="xl:col-span-8 space-y-3">
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Tên dịch vụ</label>
                    <input
                      value={srv.name}
                      onChange={(e) => {
                        const next = [...draft.studioServices]
                        next[idx] = { ...srv, name: e.target.value }
                        onChange({ ...draft, studioServices: next })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Giá hiển thị</label>
                    <input
                      value={srv.priceFrom}
                      onChange={(e) => {
                        const next = [...draft.studioServices]
                        next[idx] = { ...srv, priceFrom: e.target.value }
                        onChange({ ...draft, studioServices: next })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Nhãn (Tag)</label>
                    <input
                      value={srv.tag}
                      onChange={(e) => {
                        const next = [...draft.studioServices]
                        next[idx] = { ...srv, tag: e.target.value }
                        onChange({ ...draft, studioServices: next })
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Thời lượng</label>
                    <input
                      value={srv.duration}
                      onChange={(e) => {
                        const next = [...draft.studioServices]
                        next[idx] = { ...srv, duration: e.target.value }
                        onChange({ ...draft, studioServices: next })
                      }}
                      placeholder="90 – 150 phút"
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Mô tả dịch vụ</label>
                  <textarea
                    rows={2}
                    value={srv.summary}
                    onChange={(e) => {
                      const next = [...draft.studioServices]
                      next[idx] = { ...srv, summary: e.target.value }
                      onChange({ ...draft, studioServices: next })
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">
                    Điểm nổi bật (mỗi dòng 1 ý)
                  </label>
                  <textarea
                    rows={3}
                    value={srv.highlights.join('\n')}
                    onChange={(e) => {
                      const next = [...draft.studioServices]
                      next[idx] = {
                        ...srv,
                        highlights: e.target.value
                          .split('\n')
                          .map((l) => l.trim())
                          .filter(Boolean),
                      }
                      onChange({ ...draft, studioServices: next })
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-xs"
                  />
                </div>
                <ImageUploadField
                  label="Ảnh dịch vụ"
                  value={srv.image}
                  onChange={(url) => {
                    const next = [...draft.studioServices]
                    next[idx] = { ...srv, image: url }
                    onChange({ ...draft, studioServices: next })
                  }}
                />
              </div>

              {/* Live Service Card Preview */}
              <div className="xl:col-span-4 space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-primary">
                  <Eye className="h-3.5 w-3.5" />
                  <span>Xem trước thẻ dịch vụ</span>
                </div>
                <div className="rounded-3xl border border-border bg-card overflow-hidden shadow-xs">
                  <div className="aspect-[4/3] relative bg-secondary overflow-hidden">
                    <img
                      src={srv.image}
                      alt={srv.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-card/90 text-[10px] font-semibold text-primary border border-border">
                      {srv.tag}
                    </span>
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="font-serif text-lg font-semibold">
                      {srv.name}
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-2">
                      {srv.summary}
                    </p>
                    <ul className="space-y-1 text-[11px] text-foreground/85">
                      {srv.highlights.slice(0, 3).map((h, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <Check className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{h}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2 border-t border-border/60 flex justify-between text-xs font-bold text-primary">
                      <span>{srv.priceFrom}</span>
                      <span className="font-normal text-muted-foreground">
                        {srv.duration}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Studio Combos (NEW in CMS!) + Live Preview */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-semibold">
            Gói Combo Trọn Gói (/dich-vu) ({draft.studioCombos.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...draft,
                studioCombos: [
                  ...draft.studioCombos,
                  {
                    id: `combo-${Date.now()}`,
                    name: 'Combo Mới NOVERA',
                    tag: 'Gói Trọn Gói',
                    price: '5.500.000đ',
                    items: ['Trang phục tự chọn', 'Makeup & làm tóc'],
                  },
                ],
              })
            }
            className="px-4 py-2 rounded-full bg-burgundy text-burgundy-foreground text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm gói Combo</span>
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {draft.studioCombos.map((combo, idx) => (
            <div
              key={combo.id}
              className={`p-5 rounded-3xl border space-y-3 ${
                combo.featured
                  ? 'bg-gradient-to-b from-card to-secondary/60 border-primary shadow-md'
                  : 'bg-card border-border shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(combo.featured)}
                    onChange={(e) => {
                      const next = [...draft.studioCombos]
                      next[idx] = { ...combo, featured: e.target.checked }
                      onChange({ ...draft, studioCombos: next })
                    }}
                    className="accent-[#B68942]"
                  />
                  <span>Gói nổi bật</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...draft,
                      studioCombos: draft.studioCombos.filter(
                        (_, i) => i !== idx
                      ),
                    })
                  }
                  className="text-xs text-burgundy hover:underline cursor-pointer"
                >
                  Xóa
                </button>
              </div>
              <input
                value={combo.name}
                onChange={(e) => {
                  const next = [...draft.studioCombos]
                  next[idx] = { ...combo, name: e.target.value }
                  onChange({ ...draft, studioCombos: next })
                }}
                placeholder="Tên gói Combo"
                className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm font-semibold"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={combo.tag}
                  onChange={(e) => {
                    const next = [...draft.studioCombos]
                    next[idx] = { ...combo, tag: e.target.value }
                    onChange({ ...draft, studioCombos: next })
                  }}
                  placeholder="Nhãn gói"
                  className="px-3 py-1.5 rounded-xl bg-background border border-border text-xs"
                />
                <input
                  value={combo.price}
                  onChange={(e) => {
                    const next = [...draft.studioCombos]
                    next[idx] = { ...combo, price: e.target.value }
                    onChange({ ...draft, studioCombos: next })
                  }}
                  placeholder="Giá gói"
                  className="px-3 py-1.5 rounded-xl bg-background border border-border text-xs font-bold text-primary"
                />
              </div>
              <textarea
                rows={4}
                value={combo.items.join('\n')}
                onChange={(e) => {
                  const next = [...draft.studioCombos]
                  next[idx] = {
                    ...combo,
                    items: e.target.value
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean),
                  }
                  onChange({ ...draft, studioCombos: next })
                }}
                placeholder="Mỗi dòng 1 quyền lợi..."
                className="w-full px-3 py-2 rounded-xl bg-background border border-border text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 4. Decor Gia Tiên + Live Preview */}
      <DecorSectionEditor
        title="Gói Dịch Vụ Trang Trí Gia Tiên"
        addLabel="Thêm gói Gia Tiên"
        defaultImage="/images/gia-tien.jpg"
        packages={draft.decorGiaTien}
        onUpdate={(next) => onChange({ ...draft, decorGiaTien: next })}
      />

      {/* 5. Decor Sự Kiện + Live Preview */}
      <DecorSectionEditor
        title="Gói Dịch Vụ Trang Trí Sự Kiện"
        addLabel="Thêm gói Sự Kiện"
        defaultImage="/images/su-kien.jpg"
        packages={draft.decorSuKien}
        onUpdate={(next) => onChange({ ...draft, decorSuKien: next })}
      />
    </div>
  )
}

'use client'

import { useState } from 'react'
import { Eye, Heart, Plus, Search, ShoppingBag, Trash2 } from 'lucide-react'
import ImageUploadField from '@/components/admin/image-upload-field'
import { SiteContent } from '@/lib/content-types'
import { CategoryId, formatVND, Product } from '@/lib/data'

interface ProductsEditorProps {
  draft: SiteContent
  onChange: (next: SiteContent) => void
}

function LiveProductCardPreview({ product }: { product: Product }) {
  const [mode, setMode] = useState<'rent' | 'buy'>('rent')
  const displayPrice = mode === 'rent' ? product.rentPrice : product.buyPrice

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-primary">
        <Eye className="h-3.5 w-3.5" />
        <span>Xem trước thẻ sản phẩm</span>
      </div>

      <div className="rounded-3xl border border-border bg-card overflow-hidden shadow-md flex flex-col max-w-[270px]">
        <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
              Chưa có ảnh
            </div>
          )}

          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
            {product.badge && (
              <span className="px-2.5 py-0.5 rounded-full bg-burgundy text-burgundy-foreground text-[9px] uppercase tracking-wider font-semibold shadow-xs">
                {product.badge}
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded-full bg-card/90 text-foreground text-[9px] uppercase tracking-wider font-medium border border-border/60">
              {product.categoryName}
            </span>
          </div>

          <div className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-card/90 border border-border/60 flex items-center justify-center text-foreground/70">
            <Heart className="h-3.5 w-3.5" />
          </div>

          <div className="absolute bottom-2.5 inset-x-2.5 flex justify-center">
            <div className="inline-flex rounded-full bg-card/92 p-0.5 border border-border/70 shadow-xs">
              <button
                type="button"
                onClick={() => setMode('rent')}
                className={`px-2.5 py-1 rounded-full text-[9px] uppercase tracking-wider font-semibold cursor-pointer ${
                  mode === 'rent'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground/70'
                }`}
              >
                Thuê
              </button>
              <button
                type="button"
                onClick={() => setMode('buy')}
                className={`px-2.5 py-1 rounded-full text-[9px] uppercase tracking-wider font-semibold cursor-pointer ${
                  mode === 'buy'
                    ? 'bg-burgundy text-burgundy-foreground'
                    : 'text-foreground/70'
                }`}
              >
                Mua / May
              </button>
            </div>
          </div>
        </div>

        <div className="p-3.5 space-y-2.5">
          <div>
            <div className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
              {product.code}
            </div>
            <div className="mt-0.5 font-serif text-base font-semibold text-foreground line-clamp-2 leading-snug">
              {product.name || 'Tên sản phẩm'}
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 pt-2 border-t border-border/60">
            <div>
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground">
                {mode === 'rent' ? 'Giá cho thuê' : 'Giá mua / may đo'}
              </div>
              <div className="text-sm font-bold text-primary">
                {formatVND(displayPrice)}
              </div>
            </div>
            <span className="h-8 px-3 rounded-full bg-secondary text-foreground text-[11px] font-semibold inline-flex items-center gap-1">
              <ShoppingBag className="h-3 w-3" />
              <span>Chọn</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ProductsEditor({
  draft,
  onChange,
}: ProductsEditorProps) {
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState<string>('all')

  const addNewProduct = () => {
    const firstCat = draft.categories[0]
    const newProd: Product = {
      id: `sp-${Date.now()}`,
      code: `NV-${draft.products.length + 1}`,
      name: 'Thiết Kế Mới NOVERA',
      category: (firstCat?.id || 'ao-cuoi') as CategoryId,
      categoryName: firstCat?.name || 'Áo Cưới',
      buyPrice: 12000000,
      rentPrice: 2500000,
      badge: 'Mới 2026',
      image: '/images/ao-cuoi.jpg',
      gallery: ['/images/ao-cuoi.jpg'],
      colors: ['Trắng Ngọc Trai'],
      sizes: ['S', 'M', 'L', 'May đo'],
      material: 'Lụa & ren cao cấp',
      craftsmanship: 'Chế tác thủ công tại Atelier NOVERA',
      description: 'Mô tả thiết kế mới...',
      featured: true,
      supportsTailoring: true,
    }
    onChange({ ...draft, products: [newProd, ...draft.products] })
  }

  const updateProduct = (index: number, patch: Partial<Product>) => {
    const next = [...draft.products]
    const merged = { ...next[index], ...patch }
    if (patch.category) {
      const cat = draft.categories.find((c) => c.id === patch.category)
      if (cat) merged.categoryName = cat.name
    }
    if (patch.image !== undefined) {
      const rest = merged.gallery.filter((g) => g !== next[index].image && g !== patch.image)
      merged.gallery = [patch.image, ...rest].filter(Boolean)
    }
    next[index] = merged
    onChange({ ...draft, products: next })
  }

  const deleteProduct = (index: number) => {
    if (!confirm('Xóa sản phẩm này khỏi danh sách?')) return
    onChange({
      ...draft,
      products: draft.products.filter((_, i) => i !== index),
    })
  }

  const visibleEntries = draft.products
    .map((prod, idx) => ({ prod, idx }))
    .filter(({ prod }) => {
      if (filterCat !== 'all' && prod.category !== filterCat) return false
      if (!search.trim()) return true
      const q = search.toLowerCase()
      return (
        prod.name.toLowerCase().includes(q) ||
        prod.code.toLowerCase().includes(q)
      )
    })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold">
            Quản Lý Sản Phẩm & Xem Trước Trực Tiếp ({draft.products.length})
          </h2>
          <p className="text-xs text-muted-foreground">
            Chỉnh sửa toàn bộ chi tiết sản phẩm bên trái — thẻ sản phẩm bên phải
            tự động cập nhật trực quan ngay lập tức.
          </p>
        </div>
        <button
          type="button"
          onClick={addNewProduct}
          className="px-4 py-2.5 rounded-full bg-burgundy text-burgundy-foreground text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm sản phẩm mới</span>
        </button>
      </div>

      {/* Quick Admin Search & Category Filter */}
      <div className="p-3.5 rounded-2xl bg-card border border-border flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc mã sản phẩm..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-background border border-border text-xs focus:outline-none focus:border-primary"
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-background border border-border text-xs font-medium"
        >
          <option value="all">Tất cả danh mục</option>
          {draft.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-5">
        {visibleEntries.map(({ prod, idx }) => {
          const secondImage = prod.gallery[1] || ''
          return (
            <div
              key={prod.id}
              className="p-5 rounded-3xl bg-card border border-border shadow-xs grid xl:grid-cols-12 gap-6 items-start"
            >
              {/* Left: Detailed Editor */}
              <div className="xl:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border/70">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-secondary text-xs font-mono font-bold text-primary">
                      {prod.code}
                    </span>
                    <span className="font-serif text-lg font-semibold">
                      {prod.name}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(prod.featured)}
                        onChange={(e) =>
                          updateProduct(idx, { featured: e.target.checked })
                        }
                        className="accent-[#B68942]"
                      />
                      <span>Hiện ở trang chủ</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(prod.supportsTailoring)}
                        onChange={(e) =>
                          updateProduct(idx, {
                            supportsTailoring: e.target.checked,
                          })
                        }
                        className="accent-[#B68942]"
                      />
                      <span>Nhận may đo</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => deleteProduct(idx)}
                      className="text-xs text-burgundy hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Xóa</span>
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Tên sản phẩm</label>
                    <input
                      value={prod.name}
                      onChange={(e) =>
                        updateProduct(idx, { name: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Mã SP</label>
                    <input
                      value={prod.code}
                      onChange={(e) =>
                        updateProduct(idx, { code: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Danh mục</label>
                    <select
                      value={prod.category}
                      onChange={(e) =>
                        updateProduct(idx, {
                          category: e.target.value as CategoryId,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    >
                      {draft.categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Giá cho thuê (VNĐ)
                    </label>
                    <input
                      type="number"
                      value={prod.rentPrice}
                      onChange={(e) =>
                        updateProduct(idx, {
                          rentPrice: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Giá mua / may đo (VNĐ)
                    </label>
                    <input
                      type="number"
                      value={prod.buyPrice}
                      onChange={(e) =>
                        updateProduct(idx, {
                          buyPrice: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Nhãn nổi bật (Badge)
                    </label>
                    <input
                      value={prod.badge || ''}
                      onChange={(e) =>
                        updateProduct(idx, { badge: e.target.value })
                      }
                      placeholder="Best Seller / Mới 2026 / Độc Bản"
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Màu sắc (cách nhau dấu phẩy)
                    </label>
                    <input
                      value={prod.colors.join(', ')}
                      onChange={(e) =>
                        updateProduct(idx, {
                          colors: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">
                      Kích thước (cách nhau dấu phẩy)
                    </label>
                    <input
                      value={prod.sizes.join(', ')}
                      onChange={(e) =>
                        updateProduct(idx, {
                          sizes: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Chất liệu</label>
                    <input
                      value={prod.material}
                      onChange={(e) =>
                        updateProduct(idx, { material: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold">
                    Kỹ thuật chế tác / điểm thủ công
                  </label>
                  <input
                    value={prod.craftsmanship}
                    onChange={(e) =>
                      updateProduct(idx, { craftsmanship: e.target.value })
                    }
                    placeholder="VD: 120 giờ đính kết thủ công tại Atelier NOVERA"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <ImageUploadField
                    label="Ảnh chính sản phẩm"
                    value={prod.image}
                    onChange={(url) => updateProduct(idx, { image: url })}
                  />
                  <ImageUploadField
                    label="Ảnh phụ chi tiết (tùy chọn)"
                    value={secondImage}
                    onChange={(url) => {
                      const nextGallery = [prod.image, url].filter(Boolean)
                      updateProduct(idx, { gallery: nextGallery })
                    }}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold">Mô tả chi tiết</label>
                  <textarea
                    rows={2}
                    value={prod.description}
                    onChange={(e) =>
                      updateProduct(idx, { description: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm"
                  />
                </div>
              </div>

              {/* Right: Real-time Visual Card Preview */}
              <div className="xl:col-span-4 xl:border-l xl:border-border/70 xl:pl-6 flex justify-center xl:justify-start">
                <LiveProductCardPreview product={prod} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

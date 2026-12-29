import type { Metadata } from 'next'
import ProductDetailClient from '@/components/product-detail-client'
import { formatVND } from '@/lib/data'
import { readSiteContent } from '@/lib/server-content'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const content = await readSiteContent()
  const product = content.products.find((p) => p.id === id)

  if (!product) {
    return {
      title: `Sản phẩm — ${content.brand.name}`,
    }
  }

  const title = `${product.name} — ${content.brand.name}`
  const description = `Thuê ${formatVND(product.rentPrice)} • Mua/May ${formatVND(product.buyPrice)}. ${product.description}`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [product.image],
      type: 'website',
      locale: 'vi_VN',
    },
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ProductDetailClient productId={id} />
}

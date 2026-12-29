import type { MetadataRoute } from 'next'
import { readSiteContent } from '@/lib/server-content'

export const dynamic = 'force-dynamic'

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://novera-web-tau.vercel.app'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await readSiteContent()
  const now = new Date()

  const staticRoutes = [
    '',
    '/san-pham',
    '/atelier',
    '/dich-vu',
    '/trang-tri-gia-tien',
    '/trang-tri-su-kien',
    '/bo-suu-tap',
    '/gioi-thieu',
    '/chinh-sach',
    '/tra-cuu',
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }))

  const productRoutes = content.products.map((p) => ({
    url: `${SITE_URL}/san-pham/${p.id}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  return [...staticRoutes, ...productRoutes]
}

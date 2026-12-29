import fs from 'fs/promises'
import path from 'path'
import { SiteContent } from '@/lib/content-types'
import {
  isSupabaseConfigured,
  supabaseDeleteImageByUrl,
} from '@/lib/supabase-rest'

export function isManagedUploadUrl(url: string | undefined): boolean {
  if (!url) return false
  if (url.startsWith('/uploads/')) return true
  if (url.includes('/storage/v1/object/public/') && url.includes('/uploads/')) {
    return true
  }
  return false
}

export async function deleteManagedUpload(
  url: string | undefined
): Promise<void> {
  if (!url || !isManagedUploadUrl(url)) return

  if (url.startsWith('/uploads/')) {
    const safeName = path.basename(url)
    if (!safeName) return
    const filePath = path.join(process.cwd(), 'public', 'uploads', safeName)
    await fs.unlink(filePath).catch(() => {})
    return
  }

  if (isSupabaseConfigured()) {
    await supabaseDeleteImageByUrl(url)
  }
}

export function extractManagedUrlsFromContent(content: SiteContent): Set<string> {
  const urls = new Set<string>()
  const add = (u?: string) => {
    if (u && isManagedUploadUrl(u)) urls.add(u)
  }

  add(content.brand?.posterImage)
  for (const s of content.heroSlides || []) add(s.image)
  for (const c of content.categories || []) add(c.image)
  for (const p of content.products || []) {
    add(p.image)
    for (const g of p.gallery || []) add(g)
  }
  for (const srv of content.studioServices || []) add(srv.image)
  for (const d of content.decorGiaTien || []) add(d.image)
  for (const d of content.decorSuKien || []) add(d.image)

  return urls
}

export async function cleanupRemovedContentImages(
  previousContent: SiteContent,
  nextContent: SiteContent
): Promise<void> {
  const prevUrls = extractManagedUrlsFromContent(previousContent)
  const nextUrls = extractManagedUrlsFromContent(nextContent)

  const toDelete: string[] = []
  for (const u of prevUrls) {
    if (!nextUrls.has(u)) {
      toDelete.push(u)
    }
  }

  if (toDelete.length === 0) return
  await Promise.allSettled(toDelete.map((u) => deleteManagedUpload(u)))
}

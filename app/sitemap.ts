import type { MetadataRoute } from 'next'
import { locales, pagePath, site, type PageKey } from '@/content/site'

export const dynamic = 'force-static'

const pages: { key: PageKey; priority: number }[] = [
  { key: 'home', priority: 1 },
  { key: 'download', priority: 0.8 },
  { key: 'privacy', priority: 0.3 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.flatMap((page) =>
    locales.map((locale) => ({
      url: site.url + pagePath(locale, page.key),
      changeFrequency: 'monthly' as const,
      priority: page.priority,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, site.url + pagePath(l, page.key)])),
      },
    })),
  )
}

import localFont from 'next/font/local'
import type { Metadata } from 'next'
import type { Dict } from '@/content/it'
import { defaultLocale, locales, pagePath, site, type Locale, type PageKey } from '@/content/site'
import Motion from './Motion'
import { UiProvider } from './Ui'
import '@/app/globals.css'

// I caratteri stanno nel repo: scaricarli da Google a ogni build ogni tanto falliva.
const franklin = localFont({ src: '../../app/fonts/libre-franklin-latin.woff2', weight: '400 700', variable: '--font-sans', display: 'swap' })
const orbitron = localFont({ src: '../../app/fonts/orbitron-latin.woff2', weight: '700', variable: '--font-brand', display: 'swap' })

export function buildMetadata(dict: Dict, page: PageKey): Metadata {
  const title = page === 'download' ? dict.meta.downloadTitle : page === 'privacy' ? dict.meta.privacyTitle : dict.meta.title
  const description = page === 'download' ? dict.meta.downloadDescription : dict.meta.description
  const languages: Record<string, string> = { 'x-default': pagePath(defaultLocale, page) }
  for (const l of locales) languages[l] = pagePath(l, page)
  return {
    metadataBase: new URL(site.url),
    title,
    description,
    alternates: { canonical: pagePath(dict.locale, page), languages },
    verification: { google: 'So7ichSa38bUEiF4sx16pD3PHNpTe-wAwkPQZF5MFKg' },
    icons: {
      icon: [
        { url: '/favicon.ico' },
        { url: '/icon-48.png', type: 'image/png', sizes: '48x48' },
        { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
        { url: '/icon.svg', type: 'image/svg+xml' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
    },
    openGraph: {
      title,
      description,
      siteName: site.name,
      url: pagePath(dict.locale, page),
      locale: dict.locale === 'it' ? 'it_IT' : 'en_US',
      images: [{ url: '/media/og.jpg', width: 1200, height: 630, alt: dict.hero.lens.alt }],
      type: 'website',
    },
  }
}

export default function Shell({ locale, description, children }: { locale: Locale; description: string; children: React.ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    legalName: site.legalName,
    url: site.url,
    logo: `${site.url}/logo.png`,
    image: `${site.url}/logo.png`,
    email: site.email,
    sameAs: [site.linkedin],
    description,
  }
  return (
    <html lang={locale} className={`${franklin.variable} ${orbitron.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <UiProvider locale={locale}>{children}</UiProvider>
        <Motion />
      </body>
    </html>
  )
}

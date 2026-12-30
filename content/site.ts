import company from '@/data/company.json'

export type Locale = 'it' | 'en'

// La lingua servita alla radice del sito. L'altra vive sotto /<lingua>/.
export const defaultLocale: Locale = 'it'
export const locales: Locale[] = ['it', 'en']

export const site = {
  url: 'https://www.instinctrobotics.ai',
  name: 'Instinct Robotics',
  legalName: 'Instinct Robotics S.r.l.',
  email: 'info@instinctrobotics.ai',
  linkedin: 'https://www.linkedin.com/company/instinctrobotics',
  downloadUrl: company.contact.download.url,
  legal: company.legal,
}

export type PageKey = 'home' | 'download' | 'privacy'

const segments: Record<PageKey, string> = { home: '', download: 'rapt-os/', privacy: 'privacy/' }

/** Percorso di una pagina in una lingua, sempre con la barra finale. */
export function pagePath(locale: Locale, page: PageKey): string {
  const prefix = locale === defaultLocale ? '/' : `/${locale}/`
  return prefix + segments[page]
}

export function otherLocale(locale: Locale): Locale {
  return locale === 'it' ? 'en' : 'it'
}

// Altre marche mostrate sotto i partner: robot, pinze e camere che RAPT-OS ha
// già in catalogo. `scale`: ingrandisce i loghi con le lettere piccole.
export const catalogLogos: { name: string; file: string; w: number; h: number; scale?: number }[] = [
  { name: 'ABB', file: 'abb.svg', w: 522, h: 200 },
  { name: 'FANUC', file: 'fanuc.svg', w: 1137, h: 200 },
  { name: 'KUKA', file: 'kuka.svg', w: 1169, h: 200 },
  { name: 'Yaskawa', file: 'yaskawa.svg', w: 1314, h: 200 },
  { name: 'Universal Robots', file: 'universal-robots.svg', w: 1205, h: 200, scale: 1.36 },
  { name: 'Omron', file: 'omron.svg', w: 1028, h: 200 },
  { name: 'JAKA', file: 'jaka.webp', w: 600, h: 150 },
  { name: 'Fairino', file: 'fairino.svg', w: 1803, h: 200 },
  { name: 'Festo', file: 'festo.svg', w: 1118, h: 200 },
  { name: 'OnRobot', file: 'onrobot.svg', w: 501, h: 200 },
  { name: 'Robotiq', file: 'robotiq.svg', w: 814, h: 200 },
  { name: 'Zimmer Group', file: 'zimmer.svg', w: 573, h: 200 },
  { name: 'Zivid', file: 'zivid.svg', w: 792, h: 200 },
  { name: 'Photoneo', file: 'photoneo.webp', w: 530, h: 104 },
  { name: 'Mech-Mind', file: 'mech-mind.webp', w: 600, h: 206 },
]

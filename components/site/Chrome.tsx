import type { Dict } from '@/content/it'
import { otherLocale, pagePath, site, type Locale, type PageKey } from '@/content/site'
import { Arrow, Logo } from './Icons'

// Le parti comuni a tutte le pagine: marchio, cambio lingua, piede di tessere.

export function BrandTile({ dict, style }: { dict: Dict; style?: React.CSSProperties }) {
  return (
    <a className="tile hero-brand" href={pagePath(dict.locale, 'home')} style={style}>
      <Logo />
      <span className="wordmark">{dict.common.brand}</span>
    </a>
  )
}

export function LangTile({ dict, page, style }: { dict: Dict; page: PageKey; style?: React.CSSProperties }) {
  const other = otherLocale(dict.locale)
  return (
    <nav className="tile hero-lang" aria-label={dict.common.langLabel} style={style}>
      <span aria-current="true" lang={dict.locale}>
        {dict.common.langName}
      </span>
      <a href={pagePath(other, page)} hrefLang={other} lang={other}>
        {dict.common.otherLangName}
      </a>
    </nav>
  )
}

export function Footer({ dict, spaced, invite }: { dict: Dict; spaced?: boolean; invite?: { label: string; href: string } }) {
  const locale: Locale = dict.locale
  const home = pagePath(locale, 'home')
  const target = invite ?? { label: dict.common.cta, href: `${home}#contatto` }
  return (
    <footer className={`footer${spaced ? ' footer--spaced' : ''}`}>
      <div className="tile f-statement" data-reveal>
        <p className="t-lead">{dict.footer.statement}</p>
        <a className="f-mail" href={`mailto:${site.email}`}>
          {site.email}
        </a>
      </div>
      <nav className="tile f-nav" aria-label={dict.footer.navLabel} data-reveal style={{ ['--i' as string]: 1 }}>
        <ul>
          {dict.hero.links.map((l) => (
            <li key={l.href}>
              <a href={`${home}${l.href}`}>{l.label}</a>
            </li>
          ))}
        </ul>
        <ul>
          <li>
            <a href={pagePath(locale, 'download')}>{dict.common.download}</a>
          </li>
          <li>
            <a href={site.linkedin} rel="noopener noreferrer" target="_blank">
              {dict.common.linkedin}
            </a>
          </li>
          <li>
            <a href={pagePath(locale, 'privacy')}>{dict.common.privacy}</a>
          </li>
        </ul>
      </nav>
      <div className="tile on-dark f-mark" aria-hidden="true" data-reveal>
        <span>RAPT-OS</span>
      </div>
      <a className="tile on-accent f-invite" href={target.href} data-reveal style={{ ['--i' as string]: 1 }}>
        <span>{target.label}</span>
        <Arrow />
      </a>
      {/* ogni dato è un pezzo unico: a capo si va solo tra un dato e l'altro */}
      <ul className="tile f-legal" data-reveal>
        <li>
          © {new Date().getFullYear()} {site.legalName}
        </li>
        <li>{site.legal.address.replace('n. ', 'n.\u00a0')}</li>
        <li>
          {dict.footer.vatLabel} {site.legal.vat}
        </li>
        <li>REA {site.legal.rea}</li>
        <li>
          {dict.footer.capitalLabel} {dict.footer.capital}
        </li>
      </ul>
    </footer>
  )
}

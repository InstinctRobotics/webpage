import company from '@/data/company.json'
import type { Dict } from '@/content/it'
import { pagePath, site } from '@/content/site'
import { BrandTile, Footer, LangTile } from './Chrome'
import { Arrow } from './Icons'

// L'informativa sulla privacy: i testi restano quelli di data/company.json.

export default function PrivacyPage({ dict }: { dict: Dict }) {
  const l = dict.locale
  const p = company.privacy
  return (
    <>
      <a className="skip" href="#contenuto">
        {dict.common.skip}
      </a>
      <main id="contenuto">
        <div className="page-top page-top--side">
          <header className="hero-top">
            <BrandTile dict={dict} />
            <LangTile dict={dict} page="privacy" />
          </header>
          <div className="tile page-title">
            <h1 className="t-head">{p.title[l]}</h1>
            <p className="t-lead">{p.lead[l]}</p>
          </div>
          <div className="tile on-dark page-side">
            <p>{p.lastUpdated[l]}</p>
            <a className="link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </div>
          <a className="tile on-accent page-back" href={pagePath(l, 'home')}>
            <span>{dict.privacy.back}</span>
            <Arrow />
          </a>
        </div>
        <div className="prose">
          {p.sections.map((s, n) => (
            <section key={s.title.en} data-reveal style={{ ['--i' as string]: n }}>
              <h2>{s.title[l]}</h2>
              <p>{s.desc[l]}</p>
            </section>
          ))}
        </div>
      </main>
      <Footer dict={dict} spaced />
    </>
  )
}

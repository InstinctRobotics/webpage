import type { Dict } from '@/content/it'
import { pagePath, site } from '@/content/site'
import AppDashboard from './AppDashboard'
import AppWorkflow from './AppWorkflow'
import AutoVideo from './AutoVideo'
import { BrandTile, Footer, LangTile } from './Chrome'
import ContactForm from './ContactForm'
import { Arrow } from './Icons'

// La pagina di scarico: il pacchetto, che cosa serve, i primi comandi.

const i = (n: number) => ({ ['--i' as string]: n }) as React.CSSProperties

export default function DownloadPage({ dict }: { dict: Dict }) {
  const t = dict.download
  const stages = dict.how.stages
  return (
    <>
      <a className="skip" href="#contenuto">
        {dict.common.skip}
      </a>
      <main id="contenuto">
        <div className="page-top page-top--media">
          <header className="hero-top">
            <BrandTile dict={dict} />
            <LangTile dict={dict} page="download" />
          </header>
          <div className="tile page-title">
            <h1 className="t-head">{t.heading}</h1>
            <p className="t-lead">{t.lead}</p>
          </div>
          <div className="tile page-video">
            <AutoVideo className="cover" src="/media/ui-sim.mp4" poster="/media/ui-sim.webp" label={stages[1].caption} />
            <p className="chip">{stages[1].caption}</p>
          </div>
        </div>
        <div className="dl-grid">
          <div className="dl-get" data-reveal>
            <a className="tile on-accent dl-cta" href={site.downloadUrl}>
              <span>
                {t.cta}
                <small>{t.file}</small>
              </span>
              <Arrow />
            </a>
            <a className="tile on-dark dl-cta dl-key" href="#h-key">
              <span>
                {t.noKey}
                <small>{t.noKeyText}</small>
              </span>
              <Arrow />
            </a>
          </div>
          <section className="tile dl-tile dl-needs" aria-labelledby="h-needs" data-reveal style={i(1)}>
            <h2 id="h-needs">{t.needsHeading}</h2>
            <ul className="dl-list">
              {t.needs.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </section>
          <section className="tile dl-tile dl-steps" aria-labelledby="h-steps" data-reveal style={i(2)}>
            <h2 id="h-steps">{t.stepsHeading}</h2>
            <p>{t.steps}</p>
            <pre>
              <code>{t.code}</code>
            </pre>
            <p>{t.updates}</p>
          </section>
        </div>
        <section className="section" aria-labelledby="h-shots">
          <div className="section-head">
            <h2 id="h-shots" className="t-head" data-reveal>
              {t.shotsHeading}
            </h2>
          </div>
          <div className="shots">
            <figure className="tile shot shot--main" data-reveal>
              <img className="cover" src="/media/ui-full.webp" alt={t.photoAlt} width={1920} height={1200} loading="lazy" />
              <figcaption className="chip">{t.photoAlt}</figcaption>
            </figure>
            <figure className="shot-app" data-reveal>
              <AppWorkflow t={dict.how.workflow} label={stages[2].caption} />
              <figcaption>{stages[2].caption}</figcaption>
            </figure>
            <figure className="shot-app" data-reveal>
              <AppDashboard t={dict.how.dashboard} label={stages[4].caption} locale={dict.locale} />
              <figcaption>{stages[4].caption}</figcaption>
            </figure>
          </div>
        </section>
        <section className="contact contact--page" aria-labelledby="h-key">
          <div className="contact-body">
            <h2 id="h-key" className="t-head" data-reveal>
              {t.formHeading}
            </h2>
            <p className="t-lead" data-reveal style={i(1)}>
              {t.formText}
            </p>
            <div data-reveal style={i(2)}>
              <ContactForm t={dict.contact} privacyHref={pagePath(dict.locale, 'privacy')} messageLabel={t.message} submitLabel={t.submit} />
            </div>
          </div>
        </section>
      </main>
      <Footer dict={dict} invite={{ label: dict.common.cta, href: `${pagePath(dict.locale, 'home')}#contatto` }} />
    </>
  )
}

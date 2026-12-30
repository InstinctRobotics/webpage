import type { Dict } from '@/content/it'
import heroData from '@/content/hero-objects.json'
import fairData from '@/content/fair-objects.json'
import { catalogLogos, pagePath, site } from '@/content/site'
import AutoVideo from './AutoVideo'
import { Footer, LangTile } from './Chrome'
import ContactForm from './ContactForm'
import HeroLens from './HeroLens'
import Hub from './Hub'
import { Arrow, Logo } from './Icons'
import Stages from './Stages'
import VisionBoard, { type VisionRow } from './VisionBoard'

// La home: un tabellone di tessere. Ogni sezione ha una composizione sua.

const STRIP = [
  { file: 's13', w: 450 },
  { file: 's01', w: 400 },
  { file: 's15', w: 400 },
  { file: 's03', w: 450 },
  { file: 's14', w: 450 },
  { file: 's02', w: 300 },
  { file: 's07', w: 450 },
  { file: 's04', w: 226 },
  { file: 's09', w: 400 },
  { file: 's11', w: 450 },
  { file: 's05', w: 400 },
  { file: 's12', w: 226 },
]

const SIM_ROWS = ['pallet-parts', 'cnc']

function visionRows(dict: Dict): VisionRow[] {
  const real: VisionRow[] = []
  // Prima il pasticcino sulla navetta, poi i due visti dall'alto.
  const scenes = [...fairData.scenes].sort((a) => (a.id === 'shuttle' ? -1 : 1))
  for (const scene of scenes) {
    for (const o of scene.objects) {
      real.push({
        id: o.id,
        name: dict.vision.names[o.id] ?? o.id,
        method: 'example',
        prompt: null,
        area: o.area,
        rotation: o.rotation,
        real: true,
        src: `/media/${scene.src}`,
        width: scene.width,
        height: scene.height,
        bbox: o.bbox,
        poly: o.poly,
        refSrc: `/media/${o.ref}`,
      })
    }
  }
  const sim: VisionRow[] = SIM_ROWS.flatMap((id) => {
    const o = heroData.objects.find((x) => x.id === id)
    if (!o) return []
    return [
      {
        id: o.id,
        name: dict.hero.objects[o.id.replace(/-\d+$/, '')] ?? o.id,
        method: o.method === 'text' ? ('text' as const) : ('point' as const),
        prompt: o.prompt,
        area: o.area,
        rotation: null,
        real: false,
        src: '/media/hero-cell.webp',
        width: heroData.width,
        height: heroData.height,
        bbox: o.bbox,
        poly: o.poly,
        refSrc: null,
      },
    ]
  })
  return [...real, ...sim]
}

const i = (n: number) => ({ ['--i' as string]: n }) as React.CSSProperties

export default function Home({ dict }: { dict: Dict }) {
  const { hero, hub, how, vision, about, partners, contact } = dict
  const rows = visionRows(dict)

  return (
    <>
      <a className="skip" href="#piattaforma">
        {dict.common.skip}
      </a>
      <main>
        <section className="hero" aria-label={hero.name}>
          <div className="tile hero-name" style={i(0)}>
            <Logo />
            <h1 className="wordmark">{hero.name}</h1>
          </div>
          <div className="tile hero-statement" style={i(1)}>
            <p className="t-lead">{hero.statement}</p>
            <p>{hero.sub}</p>
          </div>
          <a className="tile on-dark hero-product" href="#piattaforma" style={i(2)}>
            <h2>{hero.product.name}</h2>
            <p className="t-lead">{hero.product.text}</p>
            <p className="hero-product-go">
              {hero.product.cta}
              <Arrow />
            </p>
          </a>
          <nav className="hero-nav" aria-label={hero.navLabel}>
            {hero.links.map((l, n) => (
              <a key={l.href} className="tile hero-link" href={l.href} style={i(2 + n)}>
                {l.label}
              </a>
            ))}
            <a className="tile on-accent hero-cta" href="#contatto" style={i(6)}>
              <span>{dict.common.cta}</span>
              <Arrow />
            </a>
          </nav>
          <LangTile dict={dict} page="home" style={i(7)} />
          <div className="hero-center" style={i(3)}>
            <HeroLens t={hero.lens} names={hero.objects} />
          </div>
          <div className="tile hero-video" style={i(5)}>
            <AutoVideo className="cover" src="/media/fair-loop.mp4" poster="/media/fair-loop.webp" label={hero.videoAlt} />
            <p className="chip">{hero.videoCaption}</p>
          </div>
        </section>

        <section id="piattaforma" className="section" aria-labelledby="h-hub">
          <div className="section-head section-head--split">
            <h2 id="h-hub" className="t-head" data-reveal>
              {hub.heading}
            </h2>
            <p className="t-lead" data-reveal style={i(1)}>
              {hub.text}
            </p>
          </div>
          <Hub t={hub} />
        </section>

        <section id="fasi" className="section" aria-labelledby="h-how">
          <div className="section-head section-head--split">
            <h2 id="h-how" className="t-head" data-reveal>
              {how.heading}
            </h2>
            <p data-reveal style={i(1)}>
              {how.text}
            </p>
          </div>
          <Stages t={how} locale={dict.locale} />
        </section>

        <section id="visione" className="section" aria-labelledby="h-vision">
          <div className="section-head section-head--split">
            <h2 id="h-vision" className="t-head" data-reveal>
              {vision.heading}
            </h2>
            <p data-reveal style={i(1)}>
              {vision.text}
            </p>
          </div>
          <VisionBoard rows={rows} t={vision} locale={dict.locale} />
        </section>

        <section id="azienda" className="section" aria-labelledby="h-about">
          <div className="about-head">
            <h2 id="h-about" className="t-head" data-reveal>
              {about.heading}
            </h2>
            <p className="t-lead" data-reveal style={i(1)}>
              {about.lead}
            </p>
          </div>
          <div className="about-grid">
            <div className="about-photo-wrap" data-reveal>
              <div className="tile about-photo">
                <img className="cover" src="/media/fair-robot.webp" alt={about.photoAlt} width={1200} height={1280} loading="lazy" />
              </div>
              <p className="about-note">{about.photoText}</p>
            </div>
            <div className="tile on-dark about-team" data-reveal style={i(1)}>
              <h3>{about.team}</h3>
              <ul>
                {about.people.map((p) => (
                  <li key={p.name}>
                    <img src={`/media/${p.photo}.webp`} alt={p.name} width={640} height={640} loading="lazy" />
                    <div>
                      <b>{p.name}</b>
                      <span>{p.role}</span>
                      <p>{p.bio}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="about-foot">
                <p>{about.together}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section partners" aria-labelledby="h-partners">
          <div className="section-head">
            <h2 id="h-partners" className="t-head" data-reveal>
              {partners.heading}
            </h2>
          </div>
          <ul className="partner-list">
            {partners.logos.map((l, k) => (
              <li key={l.name} className="tile" data-reveal style={i(k)}>
                <img src={`/media/loghi/${l.file}`} alt={l.name} width={l.w} height={l.h} loading="lazy" />
              </li>
            ))}
          </ul>
          <ul className="catalog-list" data-reveal>
            {catalogLogos.map((l) => (
              <li key={l.name} className="tile">
                <img src={`/media/loghi/${l.file}`} alt={l.name} width={l.w} height={l.h} loading="lazy" style={{ width: `${(4.1 * (l.scale ?? 1) * Math.sqrt(l.w / l.h)).toFixed(2)}rem` }} />
              </li>
            ))}
          </ul>
        </section>

        <section id="contatto" className="contact" aria-labelledby="h-contact">
          <div className="strip" role="img" aria-label={contact.stripAlt}>
            <div className="strip-track">
              {[...STRIP, ...STRIP].map((s, n) => (
                <img key={n} src={`/media/strip/${s.file}.webp`} alt="" width={s.w} height={300} decoding="async" />
              ))}
            </div>
          </div>
          <div className="contact-body">
            <h2 id="h-contact" className="t-head" data-reveal>
              {contact.heading}
            </h2>
            <p className="t-lead" data-reveal style={i(1)}>
              {contact.text}
            </p>
            <div data-reveal style={i(2)}>
              <ContactForm t={contact} privacyHref={pagePath(dict.locale, 'privacy')} />
              <noscript>
                <p className="t-small">
                  <a className="link" href={`mailto:${site.email}`}>
                    {site.email}
                  </a>
                </p>
              </noscript>
            </div>
          </div>
        </section>
      </main>
      <Footer dict={dict} />
    </>
  )
}

'use client'

import { useEffect, useMemo, useState } from 'react'
import type { Dict } from '@/content/it'

// Il tabellone di «che cosa vede il robot»: ogni riga è un risultato vero
// della visione, dalla camera della cella in fiera o dalla cella in simulazione.

export type VisionRow = {
  id: string
  name: string
  method: 'example' | 'text' | 'point'
  prompt: string | null
  area: number
  rotation: number | null
  real: boolean
  src: string
  width: number
  height: number
  bbox: number[]
  poly: number[][]
  refSrc: string | null
}

function Crop({ row, alt }: { row: VisionRow; alt: string }) {
  const [x0, y0, x1, y1] = row.bbox
  const m = Math.max(x1 - x0, y1 - y0) * 0.22
  const vx = Math.max(0, x0 - m)
  const vy = Math.max(0, y0 - m)
  const vw = Math.min(row.width, x1 + m) - vx
  const vh = Math.min(row.height, y1 + m) - vy
  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} role="img" aria-label={alt} style={{ aspectRatio: `${vw} / ${vh}` }}>
      <image href={row.src} width={row.width} height={row.height} />
      <polygon className="pic-mask" points={row.poly.map((p) => p.join(',')).join(' ')} />
    </svg>
  )
}

export default function VisionBoard({ rows, t, locale }: { rows: VisionRow[]; t: Dict['vision']; locale: string }) {
  const [open, setOpen] = useState(rows[0]?.id ?? '')
  // Senza script tutte le righe sono aperte: diventano pulsanti solo quando la
  // pagina può davvero aprirle e chiuderle.
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const int = useMemo(() => new Intl.NumberFormat(locale), [locale])

  const method = (r: VisionRow) => (r.method === 'example' ? t.byExample : r.method === 'text' ? `${t.byText} ${t.quote[0]}${r.prompt}${t.quote[1]}` : t.byPoint)
  const detail = (r: VisionRow) => (r.method === 'example' ? t.detailExample : r.method === 'text' ? t.detailText : t.detailPoint)

  return (
    <div className="board" data-ui>
      {rows.map((r, i) => {
        const isOpen = open === r.id
        return (
          <div key={r.id} className={`row${isOpen ? ' is-open' : ''}`} data-reveal style={{ ['--i' as string]: i }}>
            <h3>
              {ready ? (
                <button type="button" className="row-btn" aria-expanded={isOpen} aria-disabled={isOpen || undefined} aria-controls={`row-${r.id}`} onClick={() => setOpen(r.id)}>
                  <span className="row-name">{r.name}</span>
                  <span className="row-fact row-method">{method(r)}</span>
                  <span className={`row-status${r.real ? ' row-status--real' : ''}`}>{r.real ? t.real : t.sim}</span>
                </button>
              ) : (
                <span className="row-btn">
                  <span className="row-name">{r.name}</span>
                  <span className="row-fact row-method">{method(r)}</span>
                  <span className={`row-status${r.real ? ' row-status--real' : ''}`}>{r.real ? t.real : t.sim}</span>
                </span>
              )}
            </h3>
            <div className="row-detail" id={`row-${r.id}`} data-closed={isOpen ? undefined : ''}>
              <div>
                <p className="row-facts">
                  <span>{method(r)}</span>
                </p>
                <p>{detail(r)}</p>
              </div>
              <div className="row-pics">
                {r.refSrc && (
                  <figure className="pic">
                    <div className="pic-frame">
                      <img src={r.refSrc} alt={`${t.example}: ${r.name}`} loading="lazy" width={240} height={252} />
                    </div>
                    <figcaption>{t.example}</figcaption>
                  </figure>
                )}
                <figure className="pic">
                  <div className="pic-frame">
                    <Crop row={r} alt={`${t.foundAlt}: ${r.name}`} />
                  </div>
                  <figcaption className="tnum">
                    {t.found} · {t.area} {int.format(r.area)}{'\u00a0'}px{r.rotation != null ? ` · ${t.rotation} ${r.rotation}°` : ''}
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

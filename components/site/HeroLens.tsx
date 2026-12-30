'use client'

import { useEffect, useRef, useState } from 'react'
import data from '@/content/hero-objects.json'
import type { Dict } from '@/content/it'
import { Chevron, PauseIcon, PlayIcon } from './Icons'
import { isPaused, onPause, setPaused, usePaused } from './pause'
import { useUi } from './Ui'

// La lente del primo schermo: sotto il cursore l'immagine diventa «quello che
// vede il robot», cioè i contorni prodotti dai modelli di visione su questa
// stessa immagine (dati statici, nessuna inferenza nel browser).

type Obj = { id: string; method: string; prompt: string | null; bbox: number[]; area: number; poly: number[][] }

const W = data.width
const H = data.height
const objects = data.objects as Obj[]
// Dal più piccolo al più grande: l'oggetto più piccolo sotto il cursore vince.
const byArea = [...objects].sort((a, b) => a.area - b.area)
const byId = (id: string | null) => objects.find((o) => o.id === id)
// Giro automatico quando nessuno muove il cursore.
const TOUR = ['robot', 'pallet-parts', 'cnc', 'conveyor', 'cart', 'crate-1', 'pallet-empty', 'cabinet']

function inside(px: number, py: number, poly: number[][]) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

// Un punto sicuramente dentro il contorno: il centro del tratto più largo
// lungo una riga orizzontale (il centro del rettangolo può cadere fuori).
function centre(o: Obj): [number, number] {
  const [x0, y0, x1, y1] = o.bbox
  let best: [number, number] = [(x0 + x1) / 2, (y0 + y1) / 2]
  let width = 0
  for (const f of [0.5, 0.35, 0.65, 0.2, 0.8]) {
    const y = y0 + (y1 - y0) * f
    const xs: number[] = []
    for (let a = 0, b = o.poly.length - 1; a < o.poly.length; b = a++) {
      const [xa, ya] = o.poly[a]
      const [xb, yb] = o.poly[b]
      if (ya > y !== yb > y) xs.push(xa + ((y - ya) * (xb - xa)) / (yb - ya))
    }
    xs.sort((p, q) => p - q)
    for (let k = 0; k + 1 < xs.length; k += 2) {
      if (xs[k + 1] - xs[k] > width) {
        width = xs[k + 1] - xs[k]
        best = [(xs[k] + xs[k + 1]) / 2, y]
      }
    }
    if (width > (x1 - x0) * 0.3) break
  }
  return best
}

function baseId(id: string) {
  return id.replace(/-\d+$/, '')
}

export default function HeroLens({ t, names }: { t: Dict['hero']['lens']; names: Record<string, string> }) {
  const box = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<string | null>('robot')
  const [all, setAll] = useState(false)
  const [touch, setTouch] = useState(false)
  const [said, setSaid] = useState<string | null>(null)
  const activeRef = useRef<string | null>('robot')
  const go = useRef<(dir: 1 | -1) => void>(() => {})
  const paused = usePaused()
  const ui = useUi()

  useEffect(() => {
    const el = box.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setTouch(window.matchMedia('(hover: none)').matches)

    let rect = el.getBoundingClientRect()
    // Come object-fit: cover, per passare da pixel dell'immagine a pixel della tessera.
    const geo = () => {
      const s = Math.max(rect.width / W, rect.height / H)
      return { s, ox: (rect.width - W * s) / 2, oy: (rect.height - H * s) / 2 }
    }
    const toTile = (ix: number, iy: number) => {
      const g = geo()
      return [g.ox + ix * g.s, g.oy + iy * g.s]
    }
    const toImage = (x: number, y: number) => {
      const g = geo()
      return [(x - g.ox) / g.s, (y - g.oy) / g.s]
    }
    const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max)
    // L'oggetto è dentro la parte di immagine che la tessera mostra davvero?
    // Sugli schermi larghi il riquadro del nome copre un angolo della tessera:
    // un oggetto lì sotto non si vedrebbe.
    const shown = (o: Obj) => {
      const [x, y] = toTile(...centre(o))
      if (!(x > 16 && x < rect.width - 16 && y > 16 && y < rect.height - 16)) return false
      const c = card.current?.getBoundingClientRect()
      if (!c) return true
      const r = el.getBoundingClientRect()
      const px = r.left + x
      const py = r.top + y
      return !(px > c.left - 24 && px < c.right + 24 && py > c.top - 24 && py < c.bottom + 24)
    }

    const first = byId('robot') ?? objects[0]
    let [tx, ty] = toTile(...centre(first))
    let cx = tx
    let cy = ty
    // Oggetto scelto dal giro o dalla tastiera: resta quello finché non si muove il puntatore.
    let forced: string | null = first.id
    let speed = 0.07
    let lastUser = -1e9
    let hold = 4500
    let step = 0
    let raf = 0
    let timer = 0
    let visible = true

    const pick = (id: string | null) => {
      if (activeRef.current !== id) {
        activeRef.current = id
        setActive(id)
      }
    }
    const paint = () => {
      el.style.setProperty('--x', `${cx.toFixed(1)}px`)
      el.style.setProperty('--y', `${cy.toFixed(1)}px`)
    }
    const hit = () => {
      if (forced) return pick(forced)
      const [ix, iy] = toImage(cx, cy)
      const found = byArea.find((o) => ix >= o.bbox[0] && ix <= o.bbox[2] && iy >= o.bbox[1] && iy <= o.bbox[3] && inside(ix, iy, o.poly))
      pick(found ? found.id : null)
    }

    // Il ciclo di disegno gira solo mentre la lente si sta spostando.
    const frame = () => {
      raf = 0
      const far = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5
      if (far && !reduced) {
        cx += (tx - cx) * speed
        cy += (ty - cy) * speed
      } else {
        cx = tx
        cy = ty
      }
      paint()
      hit()
      if (far && !reduced && visible) raf = requestAnimationFrame(frame)
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const aim = (o: Obj, k: number) => {
      forced = o.id
      speed = k
      ;[tx, ty] = toTile(...centre(o))
      kick()
    }

    // Giro automatico: un timer, non il ciclo di disegno.
    const tour = () => {
      timer = 0
      if (!visible || reduced || isPaused()) return
      const idle = performance.now() - lastUser
      if (idle < hold) {
        timer = window.setTimeout(tour, hold - idle + 30)
        return
      }
      for (let n = 0; n < TOUR.length; n++) {
        step = (step + 1) % TOUR.length
        const o = byId(TOUR[step])
        if (o && shown(o)) {
          aim(o, 0.07)
          break
        }
      }
      timer = window.setTimeout(tour, 2600)
    }
    const wake = (delay: number) => {
      if (!timer) timer = window.setTimeout(tour, delay)
    }
    const sleep = () => {
      window.clearTimeout(timer)
      timer = 0
    }

    const onMove = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button')) return
      rect = el.getBoundingClientRect()
      tx = clamp(e.clientX - rect.left, rect.width)
      ty = clamp(e.clientY - rect.top, rect.height)
      forced = null
      speed = 0.32
      lastUser = performance.now()
      hold = 4500
      kick()
      wake(hold + 30)
    }

    // Da tastiera: oggetto precedente o successivo, da sinistra a destra.
    const order = [...objects].sort((a, b) => centre(a)[0] - centre(b)[0])
    go.current = (dir) => {
      rect = el.getBoundingClientRect()
      const list = order.filter(shown)
      if (!list.length) return
      const at = list.findIndex((o) => o.id === activeRef.current)
      const next = at < 0 ? (dir > 0 ? 0 : list.length - 1) : (at + dir + list.length) % list.length
      lastUser = performance.now()
      hold = 12000
      aim(list[next], 0.22)
      setSaid(list[next].id)
      wake(hold + 30)
    }

    const ro = new ResizeObserver(() => {
      rect = el.getBoundingClientRect()
      const o = byId(forced)
      if (o) [tx, ty] = toTile(...centre(o))
      else {
        tx = clamp(tx, rect.width)
        ty = clamp(ty, rect.height)
      }
      cx = tx
      cy = ty
      paint()
      hit()
    })
    ro.observe(el)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) {
        kick()
        wake(400)
      } else sleep()
    })
    io.observe(el)
    const off = onPause(() => {
      if (isPaused()) sleep()
      else wake(400)
    })
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerdown', onMove)
    paint()
    hit()
    wake(2600)

    return () => {
      cancelAnimationFrame(raf)
      sleep()
      io.disconnect()
      ro.disconnect()
      off()
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerdown', onMove)
    }
  }, [])

  // Le cassette e i pezzi sono più d'uno: il numero li distingue quando si
  // passa dall'uno all'altro.
  const nameOf = (o: Obj) => [names[baseId(o.id)] ?? o.id, o.id.match(/-(\d+)$/)?.[1]].filter(Boolean).join(' ')
  const factOf = (o: Obj) => (o.method === 'text' ? `${t.byText} ${t.quote[0]}${o.prompt}${t.quote[1]}` : t.byPoint)
  const current = byId(active) ?? null
  const spoken = byId(said) ?? null

  return (
    <>
      <div className="lens tile" ref={box} data-all={all}>
        <img className="cover" src="/media/hero-cell.webp" alt={t.alt} width={W} height={H} fetchPriority="high" decoding="async" />
        <div className="lens-vision" aria-hidden="true">
          <img className="cover" src="/media/hero-cell.webp" alt="" width={W} height={H} />
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
            {objects.map((o) => (
              <polygon
                key={o.id}
                className={`mask${o.method === 'point' ? ' mask--point' : ''}${o.id === active ? ' is-on' : ''}`}
                points={o.poly.map((p) => p.join(',')).join(' ')}
              />
            ))}
          </svg>
        </div>
        <svg className="lens-ring" viewBox="0 0 173.2 200" aria-hidden="true">
          <polygon points="86.6,2 171.2,51 171.2,149 86.6,198 2,149 2,51" />
        </svg>
        <button type="button" className="lens-toggle" aria-pressed={all} onClick={() => setAll((v) => !v)}>
          {t.showAll}
        </button>
        <button type="button" className="icon-btn lens-pause" onClick={() => setPaused(!paused)} aria-label={paused ? ui.resumeAll : ui.pauseAll} title={paused ? ui.resumeAll : ui.pauseAll}>
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
      </div>
      <div className="readout tile" ref={card}>
        <div className="readout-top">
          <p className="readout-name">{current ? nameOf(current) : t.idle}</p>
          <div className="readout-nav">
            <button type="button" className="icon-btn" onClick={() => go.current(-1)} aria-label={ui.prevObject} title={ui.prevObject}>
              <Chevron dir="prev" />
            </button>
            <button type="button" className="icon-btn" onClick={() => go.current(1)} aria-label={ui.nextObject} title={ui.nextObject}>
              <Chevron dir="next" />
            </button>
          </div>
        </div>
        <p className="readout-fact">{current ? factOf(current) : touch ? t.hintTouch : t.hint}</p>
        <p className="readout-caption">{t.caption}</p>
        <p className="sr-only" aria-live="polite">
          {spoken ? `${nameOf(spoken)}. ${factOf(spoken)}` : ''}
        </p>
      </div>
    </>
  )
}

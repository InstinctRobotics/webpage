'use client'

import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import type { Dict } from '@/content/it'
import { AppIcon } from './AppIcons'
import { isPaused } from './pause'
import { useLive } from './useLive'

// Una dashboard di RAPT-OS, ricostruita: a ogni ciclo cambiano gli indicatori,
// scorre il grafico e si aggiorna lo stato. I dati sono di esempio.

type T = Dict['how']['dashboard']

// L'apertura, con i tempi del prodotto: schede in cascata, numeri che salgono,
// anello che si riempie, grafico che si disegna.
const COUNT_MS = 900
const OPEN_MS = 1450
const LEAD_MS = 320 // il pannello finisce prima di allargarsi, poi si vede salire
const easeOut = (p: number) => 1 - Math.pow(1 - Math.min(1, p), 4)
const useLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

const STEP_MS = 620 // quanto dura uno stato del ciclo
const PHASES = 4 // attesa, presa, trasporto, posa
const KEEP = 61 // cicli tenuti in memoria
const W = 600
const H = 150
const LOW = 10.4
const HIGH = 13.6
const RANGES = [
  { id: '3 min', n: 15 },
  { id: '6 min', n: 30 },
  { id: '12 min', n: 60 },
]

// Valori di esempio, sempre gli stessi per lo stesso ciclo: server e browser coincidono.
const time = (i: number) => {
  const r = Math.sin(i * 12.9898) * 43758.5453
  const noise = r - Math.floor(r)
  return Math.round((11.4 + noise * 1.1 + Math.sin(i / 7) * 0.45 + (i % 23 === 0 ? 0.9 : 0)) * 10) / 10
}
const FIRST = 412
type State = { phase: number; count: number }
const next = (s: State): State => ({ phase: (s.phase + 1) % PHASES, count: s.phase === PHASES - 1 ? s.count + 1 : s.count })
const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length

export default function AppDashboard({ t, label, locale, open }: { t: T; label: string; locale: string; open?: boolean }) {
  const { ref, ready, live, toggle } = useLive<HTMLDivElement>()
  const [s, step] = useReducer(next, { phase: 0, count: FIRST })
  const [range, setRange] = useState(1)
  const [over, setOver] = useState<number | null>(null)
  const plot = useRef<HTMLDivElement>(null)

  // Quanto è avanti l'apertura, in ms; null quando è finita.
  const [opening, setOpening] = useState<number | null>(null)
  const [lead, setLead] = useState(0)
  const entering = opening !== null
  const play = useCallback((wait = 0) => {
    if (isPaused() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setLead(wait)
    setOpening((v) => v ?? -wait)
  }, [])

  // Parte quando si apre il pannello; dove il pannello non c'è, la prima volta che si vede.
  const shown = useRef(false)
  useLayout(() => {
    if (open) play(LEAD_MS)
  }, [open, play])
  useLayout(() => {
    if (open !== undefined || !live || shown.current) return
    shown.current = true
    play()
  }, [open, live, play])

  useEffect(() => {
    if (!entering) return
    let raf = 0
    let start = 0
    const tick = (now: number) => {
      start ||= now
      const ms = now - start - lead
      setOpening(ms < OPEN_MS ? ms : null)
      if (ms < OPEN_MS) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [entering, lead])

  useEffect(() => {
    if (!live || entering) return
    const timer = window.setInterval(step, STEP_MS)
    return () => window.clearInterval(timer)
  }, [live, entering])

  const fmt = (v: number, d = 1) => v.toLocaleString(locale === 'it' ? 'it-IT' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d })
  const up = (v: number, d = 1) => fmt(opening === null ? v : v * easeOut(Math.max(0, opening) / COUNT_MS), d)
  const data = Array.from({ length: KEEP }, (_, i) => time(s.count - KEEP + 1 + i))
  const last = data[KEEP - 1]
  const avg = mean(data)
  const before = mean(Array.from({ length: KEEP }, (_, i) => time(s.count - KEEP + i)))
  const missed = 4 + Math.floor((s.count - FIRST) / 40)
  const good = (s.count / (s.count + missed)) * 100

  const n = RANGES[range].n
  const seen = data.slice(-n - 1)
  const dx = W / n
  const y = (v: number) => H - ((v - LOW) / (HIGH - LOW)) * H
  const line = seen.map((v, i) => `${i ? 'L' : 'M'}${(i * dx).toFixed(1)} ${y(v).toFixed(1)}`).join('')
  const at = over === null ? null : Math.min(n, Math.max(0, over))

  const onMove = (e: React.PointerEvent) => {
    const r = plot.current!.getBoundingClientRect()
    setOver(Math.round(((e.clientX - r.left) / r.width) * n))
  }

  const delta = (v: number) => {
    const flat = Math.abs(v) < 0.05
    return (
      <span className="ap-delta">
        {!flat && <AppIcon name={v > 0 ? 'up' : 'down'} />}
        {flat ? '' : v > 0 ? '+' : '−'}
        {fmt(flat ? 0 : Math.abs(v))}
      </span>
    )
  }
  const kpis = [
    { name: t.last, value: last, d: 1, unit: 's', note: delta(last - data[KEEP - 2]) },
    { name: t.mean, value: avg, d: 1, unit: 's', note: delta(avg - before) },
    { name: t.picked, value: s.count, d: 0, unit: '', note: <span className="ap-delta">{t.today}</span> },
    { name: t.rate, value: 3600 / avg, d: 0, unit: t.rateUnit, note: delta(3600 / avg - 3600 / before) },
  ]
  const rows = [
    { name: t.robot, value: t.phases[s.phase], on: s.phase > 0 },
    { name: t.belt, value: s.phase === 1 ? t.beltOff : t.beltOn, on: s.phase !== 1 },
    { name: t.pallet, value: `${(s.count % 48) + 1}/48`, on: true },
    { name: t.missed, value: String(missed), on: false },
  ]

  return (
    <div className={`ap ap-dash${entering ? ' is-opening' : ''}`} ref={ref} style={{ ['--lead' as string]: `${lead}ms` }} data-ui role="group" aria-label={label}>
      <div className="ap-bar">
        <button type="button" className="ap-tab" onClick={() => entering || play()}>
          <AppIcon name="grid" />
          Dashboard
        </button>
        {ready && (
          <button type="button" className="ap-btn" aria-pressed={live} onClick={toggle}>
            <i className={`ap-dot${live ? ' is-ok' : ''}`} />
            {live ? t.live : t.paused}
          </button>
        )}
      </div>
      <div className="ap-grid">
        {kpis.map((k) => (
          <div className="ap-card ap-kpi" key={k.name}>
            <p className="ap-name">{k.name}</p>
            <p className="ap-num">
              <b key={fmt(k.value, k.d)}>{up(k.value, k.d)}</b> {k.unit && <span>{k.unit}</span>}
            </p>
            {k.note}
          </div>
        ))}
        <div className="ap-card ap-gauge">
          <p className="ap-name">{t.good}</p>
          <div className="ap-ring">
            <svg viewBox="0 0 200 108" aria-hidden="true">
              <path className="ap-ring-bg" d="M 14 100 A 86 86 0 0 1 186 100" />
              <path className="ap-ring-on" d="M 14 100 A 86 86 0 0 1 186 100" pathLength={100} strokeDasharray={`${good.toFixed(1)} 100`} />
            </svg>
            <p className="ap-num">
              <b>{up(good)}</b> <span>%</span>
            </p>
          </div>
        </div>
        <div className="ap-card ap-chart">
          <div className="ap-chart-h">
            <p className="ap-name">{t.chart}</p>
            {ready && (
              <div className="ap-seg" role="group" aria-label={t.rangeLabel}>
                {RANGES.map((r, i) => (
                  <button key={r.id} type="button" aria-pressed={i === range} onClick={() => setRange(i)}>
                    {r.id}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="ap-plot" ref={plot} onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setOver(null)}>
            {[13, 12, 11].map((v) => (
              <span key={v} className="ap-tick" style={{ top: `${(y(v) / H) * 100}%` }}>
                {v}
              </span>
            ))}
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              {[13, 12, 11].map((v) => (
                <path key={v} className="ap-guide" d={`M0 ${y(v)}H${W}`} />
              ))}
              <path className="ap-avg" d={`M0 ${y(avg)}H${W}`} />
              {/* A ogni ciclo la linea entra da destra e scorre di un passo. */}
              <g key={`${s.count}-${range}`} className={s.count > FIRST ? 'ap-slide' : undefined} style={{ ['--dx' as string]: `${dx}px` }}>
                <path className="ap-line" d={line} />
              </g>
            </svg>
            {at !== null && (
              <span className="ap-tip" data-left={at > n / 2 ? '' : undefined} style={{ left: `${(at / n) * 100}%` }}>
                <b>{fmt(seen[at])} s</b>
              </span>
            )}
          </div>
          <p className="ap-legend">
            <span>
              <i className="is-line" />
              {t.last} <b>{fmt(at === null ? last : seen[at])}</b>
            </span>
            <span>
              <i />
              {t.mean} <b>{fmt(avg)}</b>
            </span>
          </p>
        </div>
        <div className="ap-card ap-status">
          <p className="ap-name">{t.status}</p>
          <ul>
            {rows.map((r) => (
              <li key={r.name}>
                <i className={`ap-dot${r.on ? ' is-ok' : ''}`} />
                <b>{r.name}</b>
                <span>{r.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

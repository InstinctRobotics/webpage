'use client'

import { useEffect, useRef, useState } from 'react'
import type { Dict } from '@/content/it'
import AppDashboard from './AppDashboard'
import AppWorkflow from './AppWorkflow'
import AutoVideo from './AutoVideo'
import { Plus } from './Icons'

// Le cinque fasi come una fisarmonica di pannelli: dal più scuro al più chiaro.

type How = Dict['how']

function Modes({ t, mode, setMode }: { t: How; mode: string; setMode: (m: string) => void }) {
  const current = t.modes.find((m) => m.id === mode) ?? t.modes[2]
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  // Gruppo di scelte: un solo punto di tabulazione, frecce per cambiare.
  const onKey = (e: React.KeyboardEvent, index: number) => {
    const n = t.modes.length
    let next = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % n
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + n) % n
    if (next < 0) return
    e.preventDefault()
    setMode(t.modes[next].id)
    refs.current[next]?.focus()
  }
  return (
    <div className="mode-box">
      <div className="modes" role="radiogroup" aria-label={t.modesLabel}>
        {t.modes.map((m, i) => (
          <button
            key={m.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={m.id === current.id}
            tabIndex={m.id === current.id ? 0 : -1}
            className="mode"
            onClick={() => setMode(m.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {m.name}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        <b>{current.name}.</b> {current.text}
      </p>
    </div>
  )
}

function Media({ id, t, locale, open }: { id: string; t: How; locale: string; open: boolean }) {
  const stage = t.stages.find((s) => s.id === id)!
  if (id === 'configura') {
    return (
      <div className="stage-side">
        <div className="catalog" data-ui>
          <p className="catalog-title">{t.catalog.title}</p>
          {t.catalog.rows.map((r) => (
            <p className="catalog-row" key={r.name}>
              <b>{r.name}</b>
              <span>{r.value}</span>
            </p>
          ))}
        </div>
        <p className="stage-caption">{stage.caption}</p>
      </div>
    )
  }
  if (id === 'simula') {
    return (
      <div className="stage-side">
        <div className="stage-media" style={{ ['--pos' as string]: '62% 50%' }}>
          <AutoVideo src="/media/ui-sim.mp4" poster="/media/ui-sim.webp" label={stage.caption} />
        </div>
        <p className="stage-caption">{stage.caption}</p>
      </div>
    )
  }
  if (id === 'programma') {
    return (
      <div className="stage-side">
        <AppWorkflow t={t.workflow} label={stage.caption} />
        <p className="stage-caption">{stage.caption}</p>
      </div>
    )
  }
  if (id === 'esegui') {
    return (
      <div className="stage-side">
        <div className="stage-media" style={{ ['--pos' as string]: '30% 50%' }}>
          <AutoVideo src="/media/fair-loop.mp4" poster="/media/fair-loop.webp" label={stage.caption} />
        </div>
        <p className="stage-caption">{stage.caption}</p>
      </div>
    )
  }
  return (
    <div className="stage-side">
      <AppDashboard t={t.dashboard} label={stage.caption} locale={locale} open={open} />
      <p className="stage-caption">{stage.caption}</p>
    </div>
  )
}

export default function Stages({ t, locale }: { t: How; locale: string }) {
  // Si parte dalla simulazione: è la fase che si vede muovere.
  const [open, setOpen] = useState(1)
  const [mode, setMode] = useState('real')
  // Senza script tutti i pannelli sono aperti: l'intestazione diventa un
  // pulsante solo quando la pagina può davvero aprirli e chiuderli.
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])

  return (
    <div className="stages" data-reveal>
      {t.stages.map((s, i) => {
        const isOpen = open === i
        return (
          <div key={s.id} className={`stage${isOpen ? ' is-open' : ''}`}>
            <h3 className="stage-h">
              {ready ? (
                <button type="button" className="stage-btn" id={`stage-btn-${s.id}`} aria-expanded={isOpen} aria-disabled={isOpen || undefined} aria-controls={`stage-${s.id}`} onClick={() => setOpen(i)}>
                  <span>{s.name}</span>
                  <Plus />
                </button>
              ) : (
                <span className="stage-btn" id={`stage-btn-${s.id}`}>
                  <span>{s.name}</span>
                  <Plus />
                </span>
              )}
            </h3>
            <div className={`stage-body${s.id === 'programma' || s.id === 'monitora' ? ' stage-body--app' : ''}`} id={`stage-${s.id}`} role="region" aria-labelledby={`stage-btn-${s.id}`} data-closed={isOpen ? undefined : ''}>
              <div className="stage-text">
                <p>{s.text}</p>
                {s.id === 'esegui' && <Modes t={t} mode={mode} setMode={setMode} />}
              </div>
              <Media id={s.id} t={t} locale={locale} open={isOpen} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

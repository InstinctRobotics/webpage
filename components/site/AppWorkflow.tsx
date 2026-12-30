'use client'

import { useEffect, useReducer, useRef } from 'react'
import type { Dict } from '@/content/it'
import { AppIcon } from './AppIcons'
import { useLive } from './useLive'

// L'editor dei workflow di RAPT-OS, ricostruito: si scrive una richiesta, i
// blocchi compaiono, poi il ciclo gira. Robot e nastro lavorano insieme.
// Le richieste pronte sotto la chat modificano davvero il ciclo in corso.

type T = Dict['how']['workflow']
type Change = 'layers' | 'max'
type Said = { who: 'me' | 'ai'; text: string }
type State = {
  mode: 'done' | 'type' | 'think' | 'build' | 'run'
  n: number // lettere scritte, blocchi comparsi o passo del ciclo
  pieces: number
  layers: number
  max: boolean
  ring: Change | null // il blocco appena cambiato
  asked: Change | null // richiesta in attesa di risposta
  used: Change[]
  chat: Said[]
}
type Action = { type: 'start' } | { type: 'next' } | { type: 'ask'; id: Change } | { type: 'answer' } | { type: 'calm' }

// Un giro: che cosa fanno insieme il robot e il nastro, e per quanto (ms).
const CYCLE: [string, string, number][] = [
  ['wait', 'stop', 500],
  ['pick', 'gone', 750],
  ['close', 'gone', 500],
  ['over', 'go', 800],
  ['down', 'come', 600],
  ['open', 'come', 450],
  ['up', 'come', 600],
  ['back', 'come', 750],
  ['wait', 'come', 700],
]
const PLACED = 6 // il pezzo conta quando il robot risale
const ROWS = 14 // blocchi da far comparire
const FULL = 4 * 4

const make = (t: T) =>
  function reduce(s: State, a: Action): State {
    if (a.type === 'start') return { ...s, mode: 'type', n: 0, chat: [] }
    if (a.type === 'calm') return { ...s, ring: null }
    if (a.type === 'ask') {
      if (s.asked || s.used.includes(a.id)) return s
      return { ...s, asked: a.id, used: [...s.used, a.id], chat: [...s.chat, { who: 'me', text: t.changes[a.id].ask }] }
    }
    if (a.type === 'answer') {
      if (!s.asked) return s
      return {
        ...s,
        asked: null,
        ring: s.asked,
        layers: s.asked === 'layers' ? 4 : s.layers,
        max: s.max || s.asked === 'max',
        chat: [...s.chat, { who: 'ai', text: t.changes[s.asked].answer }],
      }
    }
    if (s.mode === 'type') return s.n < t.request.length ? { ...s, n: s.n + 1 } : { ...s, mode: 'think', n: 0, chat: [{ who: 'me', text: t.request }] }
    if (s.mode === 'think') return { ...s, mode: 'build', n: 1 }
    if (s.mode === 'build') return s.n < ROWS ? { ...s, n: s.n + 1 } : { ...s, mode: 'run', n: CYCLE.length - 1, chat: [...s.chat, { who: 'ai', text: t.reply }] }
    const n = s.mode === 'run' ? (s.n + 1) % CYCLE.length : 0
    const placed = n === PLACED
    return { ...s, mode: 'run', n, pieces: s.pieces + (placed ? 1 : 0) }
  }

const delay = (s: State) => (s.mode === 'type' ? 34 : s.mode === 'think' ? 700 : s.mode === 'build' ? 150 : s.mode === 'run' ? CYCLE[s.n][2] : 300)

export default function AppWorkflow({ t, label }: { t: T; label: string }) {
  const { ref, ready, live, toggle } = useLive<HTMLDivElement>()
  const log = useRef<HTMLDivElement>(null)
  const started = useRef(false)
  // Senza script, o con «riduci movimento», si vede il ciclo già pronto.
  const [s, send] = useReducer(make(t), {
    mode: 'done',
    n: 0,
    pieces: 0,
    layers: 3,
    max: false,
    ring: null,
    asked: null,
    used: [],
    chat: [
      { who: 'me', text: t.request },
      { who: 'ai', text: t.reply },
    ],
  })

  useEffect(() => {
    if (!live) return
    if (!started.current) {
      started.current = true
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return send({ type: 'start' })
    }
    const timer = window.setTimeout(() => send({ type: 'next' }), delay(s))
    return () => window.clearTimeout(timer)
    // Riparte a ogni passo, non quando cambia la chat.
  }, [live, s.mode, s.n]) // eslint-disable-line react-hooks/exhaustive-deps

  // Dopo due pezzi, se nessuno ha toccato niente, arriva una modifica da sola.
  useEffect(() => {
    if (live && s.pieces === 2 && !s.used.length) send({ type: 'ask', id: 'layers' })
  }, [live, s.pieces, s.used.length])

  useEffect(() => {
    if (!s.asked) return
    const timer = window.setTimeout(() => send({ type: 'answer' }), 900)
    return () => window.clearTimeout(timer)
  }, [s.asked])

  useEffect(() => {
    if (!s.ring) return
    const timer = window.setTimeout(() => send({ type: 'calm' }), 2400)
    return () => window.clearTimeout(timer)
  }, [s.ring])

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [s.chat.length, s.asked])

  const shown = s.mode === 'type' || s.mode === 'think' ? 0 : s.mode === 'build' ? s.n : ROWS
  const running = s.mode === 'run' && live
  const [robotAt, beltAt] = s.mode === 'run' ? CYCLE[s.n] : ['', '']
  const total = FULL * s.layers
  // Il posto in corso; a pallet pieno si ricomincia da uno.
  const spot = (Math.max(0, s.pieces - (s.mode === 'run' && s.n >= PLACED ? 1 : 0)) % total) + 1

  // Un blocco: tinta e icona del tipo, verbo, valori.
  let order = 0
  const row = (at: string, kind: string, on: string, extra?: React.ReactNode, ring?: boolean) => {
    const [verb, ...values] = t.blocks[at as keyof T['blocks']]
    order += 1
    return (
      <li key={at} className={`ap-row${on === at ? ' is-on' : ''}${ring ? ' is-new' : ''}`} data-off={order > shown ? '' : undefined}>
        <AppIcon name={kind} />
        <b>{verb}</b>
        {values.map((v) => (
          <span key={v}>{v}</span>
        ))}
        {extra}
      </li>
    )
  }

  const left = (['layers', 'max'] as Change[]).filter((id) => !s.used.includes(id))
  const busy = s.mode === 'type' || s.mode === 'think' || s.mode === 'build' || !!s.asked

  const status = running ? t.running : s.mode === 'run' || s.mode === 'done' ? t.stopped : t.draft

  return (
    <div className="ap ap-flow" ref={ref} data-ui role="group" aria-label={label}>
      <div className="ap-bar">
        <p className="ap-title">{t.title}</p>
        <p className="ap-count">
          {t.pieces} <b>{s.pieces}</b>
        </p>
        <p className={`ap-state${running ? ' is-ok' : ''}`}>{status}</p>
        {ready && (
          <button type="button" className={`ap-btn ${live ? 'is-stop' : 'is-go'}`} onClick={toggle}>
            <AppIcon name={live ? 'stop' : 'play'} />
            {live ? t.stop : t.start}
          </button>
        )}
      </div>
      <div className="ap-cols">
        <section className="ap-col">
          <p className="ap-col-h">{t.robot}</p>
          <div className="ap-loop">
            <p className="ap-loop-h">
              <AppIcon name="loop" />
              <b>{t.cycle}</b> {t.forever}
            </p>
            <ol>
              {row('wait', 'wait', robotAt, s.max && <span className="is-soft">{t.max}</span>, s.ring === 'max')}
              {row('pick', 'move', robotAt)}
              {row('close', 'grip', robotAt)}
              <li className={`ap-group${s.ring === 'layers' ? ' is-new' : ''}`} data-off={shown < 4 ? '' : undefined}>
                <p className="ap-row">
                  <AppIcon name="data" />
                  <b>{t.place}</b>
                  <span>4 × 4 × {s.layers}</span>
                  <em>
                    {spot}/{total}
                  </em>
                </p>
                <ol>
                  {row('over', 'move', robotAt)}
                  {row('down', 'move', robotAt)}
                  {row('open', 'grip', robotAt)}
                  {row('up', 'move', robotAt)}
                </ol>
              </li>
              {row('back', 'move', robotAt)}
            </ol>
          </div>
        </section>
        <div className="ap-side">
          <section className="ap-col">
            <p className="ap-col-h">{t.belt}</p>
            <div className="ap-loop">
              <p className="ap-loop-h">
                <AppIcon name="loop" />
                <b>{t.cycle}</b> {t.forever}
              </p>
              <ol>
                {row('go', 'dev', beltAt)}
                {row('come', 'wait', beltAt)}
                {row('stop', 'dev', beltAt)}
                {row('gone', 'wait', beltAt)}
              </ol>
            </div>
          </section>
          <section className="ap-col ap-chat">
            <div className="ap-log" ref={log}>
              {s.chat.map((m, i) => (
                <p key={i} className={`ap-msg is-${m.who}`}>
                  {m.text}
                </p>
              ))}
              {(s.mode === 'think' || s.asked) && (
                <p className="ap-msg is-ai ap-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </p>
              )}
            </div>
            {ready && s.mode !== 'type' && left.length > 0 && (
              <div className="ap-asks">
                <button type="button" className="ap-ask" onClick={() => send({ type: 'ask', id: left[0] })} disabled={busy}>
                  {t.changes[left[0]].ask}
                </button>
              </div>
            )}
            {/* Con il mouse la barra manda la richiesta pronta; da tastiera c'è il pulsante sopra. */}
            <button type="button" className="ap-input" aria-hidden="true" tabIndex={-1} disabled={busy || !left.length} data-empty={left.length ? undefined : ''} onClick={() => send({ type: 'ask', id: left[0] })}>
              <span>{s.mode === 'type' ? t.request.slice(0, s.n) : <i>{t.placeholder}</i>}</span>
              <span className="ap-send">
                <AppIcon name="send" />
              </span>
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}

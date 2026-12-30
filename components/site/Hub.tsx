'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Dict } from '@/content/it'
import { Arrow, Logo, PauseIcon, PlayIcon } from './Icons'
import { isPaused, onPause, setPaused, usePaused } from './pause'
import { useUi } from './Ui'

// Il centro della home: i dispositivi attorno, RAPT-OS in mezzo, una domanda
// alla volta che si scrive da sola. I dispositivi coinvolti si accendono e
// arriva la risposta (di esempio). Toccando un dispositivo parte una domanda sua.
// Con «riduci movimento» niente parte da solo e il testo compare intero.

const TYPE_MS = 42
const THINK_MS = 650
const HOLD_MS = 4200

export default function Hub({ t }: { t: Dict['hub'] }) {
  const box = useRef<HTMLDivElement>(null)
  const [ask, setAsk] = useState(0)
  const [chars, setChars] = useState(t.asks[0].q.length)
  const [answered, setAnswered] = useState(true)
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [said, setSaid] = useState('')
  // Sul telefono il dettaglio del dispositivo toccato prende il posto del suggerimento.
  const [picked, setPicked] = useState('')
  const paused = usePaused()
  const ui = useUi()
  // Una domanda scelta a mano si completa anche con le animazioni in pausa.
  const [manual, setManual] = useState(false)

  useEffect(() => {
    setReady(true)
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 })
    if (box.current) io.observe(box.current)
    const off = onPause(() => {
      if (isPaused()) setManual(false)
    })
    return () => {
      mq.removeEventListener('change', sync)
      io.disconnect()
      off()
    }
  }, [])

  const current = t.asks[ask]

  const show = useCallback(
    (index: number, byHand: boolean) => {
      const next = t.asks[index]
      const whole = reduced || (byHand && isPaused())
      setAsk(index)
      setChars(whole ? next.q.length : 0)
      setAnswered(whole)
      if (byHand) {
        setManual(true)
        setSaid(`${next.q} ${next.a}`)
      }
    },
    [reduced, t.asks],
  )

  useEffect(() => {
    if (!ready || !visible || reduced) return
    if (paused && !manual) return
    let wait = TYPE_MS
    let step = () => setChars((c) => c + 1)
    if (chars >= current.q.length) {
      if (!answered) {
        wait = THINK_MS
        step = () => setAnswered(true)
      } else {
        if (paused) return
        wait = HOLD_MS
        step = () => show((ask + 1) % t.asks.length, false)
      }
    }
    const timer = window.setTimeout(step, wait)
    return () => window.clearTimeout(timer)
  }, [ready, visible, reduced, paused, manual, chars, answered, ask, current, show, t.asks.length])

  // La prossima domanda che appartiene a quel dispositivo, dopo quella in corso.
  const askNode = (id: string) => {
    setPicked(id)
    const n = t.asks.length
    for (let k = 1; k <= n; k++) {
      const at = (ask + k) % n
      if (t.asks[at].nodes[0] === id) return show(at, true)
    }
  }

  const detail = t.nodes.find((n) => n.id === picked)

  // I dispositivi si accendono quando la domanda è scritta tutta.
  const lit = chars >= current.q.length ? current.nodes : []
  const node = (n: Dict['hub']['nodes'][number]) => {
    const cls = `hub-node${lit.includes(n.id) ? ' is-on' : ''}`
    const body = (
      <>
        <b>{n.name}</b>
        <span>{n.detail}</span>
      </>
    )
    return ready ? (
      <button key={n.id} type="button" className={cls} onClick={() => askNode(n.id)}>
        {body}
      </button>
    ) : (
      <div key={n.id} className={cls}>
        {body}
      </div>
    )
  }

  return (
    <>
      <div className="hub" ref={box} role="group" aria-label={t.nodesLabel} data-reveal>
        <div className="hub-side">{t.nodes.slice(0, 3).map(node)}</div>
        <div className="tile on-dark hub-core">
          <div className="hub-top">
            <Logo />
            <p>RAPT-OS</p>
            <button type="button" className="icon-btn hub-pause" onClick={() => setPaused(!paused)} aria-label={paused ? ui.resumeAll : ui.pauseAll} title={paused ? ui.resumeAll : ui.pauseAll}>
              {paused ? <PlayIcon /> : <PauseIcon />}
            </button>
          </div>
          <div className="hub-bar">
            <p className="hub-q" aria-hidden="true">
              <span>
                {current.q.slice(0, chars)}
                <i className="hub-caret" />
              </span>
            </p>
            {ready && (
              <button type="button" className="hub-next" onClick={() => show((ask + 1) % t.asks.length, true)} aria-label={t.next} title={t.next}>
                <Arrow />
              </button>
            )}
          </div>
          <p className="hub-a" aria-hidden="true" data-wait={answered ? undefined : ''}>
            {current.a}
          </p>
          <p className="sr-only" aria-live="polite">
            {said}
          </p>
          <div className="hub-foot">
            {ready && (
              <p className="hub-hint" data-picked={detail ? '' : undefined}>
                <span>{t.hint}</span>
                {detail && (
                  <span>
                    <b>{detail.name}.</b> {detail.detail}.
                  </span>
                )}
              </p>
            )}
            <p>{t.note}</p>
          </div>
        </div>
        <div className="hub-side hub-side--b">{t.nodes.slice(3).map(node)}</div>
      </div>
      <noscript>
        <ul className="hub-list">
          {t.asks.slice(1).map((x) => (
            <li key={x.q}>
              <b>{x.q}</b> {x.a}
            </li>
          ))}
        </ul>
      </noscript>
    </>
  )
}

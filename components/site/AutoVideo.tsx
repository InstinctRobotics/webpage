'use client'

import { useEffect, useRef, useState } from 'react'
import { PauseIcon, PlayIcon } from './Icons'
import { isPaused, onPause } from './pause'
import { useUi } from './Ui'

// Un filmato muto in ciclo: parte quando entra nello schermo, si ferma quando
// esce. Ha sempre il suo pulsante avvia/ferma. Con «riduci movimento» o con le
// animazioni in pausa resta fermo finché non lo si avvia a mano.

export default function AutoVideo({ src, poster, label, className }: { src: string; poster: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const held = useRef(false) // fermato a mano
  const wanted = useRef(false) // avviato a mano
  const [playing, setPlaying] = useState(false)
  const ui = useUi()

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let inView = false

    const sync = () => {
      const auto = !reduced && !isPaused() && !held.current
      if (inView && (auto || wanted.current)) v.play().catch(() => {})
      else v.pause()
    }
    const onPlay = () => setPlaying(true)
    const onStop = () => setPlaying(false)
    v.addEventListener('play', onPlay)
    v.addEventListener('pause', onStop)

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
        sync()
      },
      { threshold: 0.2 },
    )
    io.observe(v)
    // La pausa generale ferma anche i filmati avviati a mano; la ripresa li riavvia tutti.
    const off = onPause(() => {
      if (isPaused()) wanted.current = false
      else held.current = false
      sync()
    })

    return () => {
      io.disconnect()
      off()
      v.removeEventListener('play', onPlay)
      v.removeEventListener('pause', onStop)
    }
  }, [])

  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) {
      wanted.current = true
      held.current = false
      v.play().catch(() => {})
    } else {
      held.current = true
      wanted.current = false
      v.pause()
    }
  }

  return (
    <>
      <video ref={ref} className={className} muted loop playsInline preload="none" poster={poster} aria-label={label}>
        <source src={src} type="video/mp4" />
      </video>
      <button type="button" className="icon-btn video-toggle" onClick={toggle} aria-label={playing ? ui.pauseVideo : ui.playVideo} title={playing ? ui.pauseVideo : ui.playVideo}>
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
    </>
  )
}

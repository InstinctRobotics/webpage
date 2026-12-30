'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { isPaused, onPause } from './pause'

// Quando un'interfaccia dimostrativa si muove: solo se è sullo schermo, se le
// animazioni non sono in pausa e se chi guarda non l'ha fermata. Con «riduci
// movimento» resta ferma finché non la si avvia a mano. Come i filmati.

export function useLive<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const held = useRef(false) // fermata a mano
  const wanted = useRef(false) // avviata a mano
  const sync = useRef(() => {})
  const [ready, setReady] = useState(false)
  const [live, setLive] = useState(false)

  useEffect(() => {
    setReady(true)
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inView = false
    sync.current = () => setLive(inView && (wanted.current || (!mq.matches && !isPaused() && !held.current)))
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting
        sync.current()
      },
      { threshold: 0.2 },
    )
    if (ref.current) io.observe(ref.current)
    const onMq = () => sync.current()
    mq.addEventListener('change', onMq)
    const off = onPause(() => {
      if (isPaused()) wanted.current = false
      else held.current = false
      sync.current()
    })
    return () => {
      io.disconnect()
      off()
      mq.removeEventListener('change', onMq)
    }
  }, [])

  const toggle = useCallback(() => {
    held.current = live
    wanted.current = !live
    sync.current()
  }, [live])

  return { ref, ready, live, toggle }
}

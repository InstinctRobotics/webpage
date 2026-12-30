'use client'

import { useEffect } from 'react'

// Entrate delle parti di ogni sezione. Il contenuto è nascosto solo dopo che
// questo script è partito (classe motion-ready): se lo script non parte, la
// pagina resta tutta visibile. Il controllo è geometrico, fatto a ogni
// scorrimento e a ogni cambio di altezza della pagina: non dipende dal fatto
// che la scheda stia disegnando.
// Lo stato «entrato» è un attributo (data-in), non una classe: React riscrive
// l'intero className quando un componente cambia stato e lo cancellerebbe.

export default function Motion() {
  useEffect(() => {
    const root = document.documentElement
    let pending = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (!pending.length) return

    const check = () => {
      const limit = window.innerHeight * 0.94
      pending = pending.filter((el) => {
        const r = el.getBoundingClientRect()
        // Visibile, oppure già superato scorrendo: in entrambi i casi si mostra.
        if (r.top < limit) {
          el.setAttribute('data-in', '')
          return false
        }
        return true
      })
      if (!pending.length) stop()
    }
    // Un pannello che si chiude accorcia la pagina senza scorrimento: si ricontrolla.
    const grown = 'ResizeObserver' in window ? new ResizeObserver(() => check()) : null
    const stop = () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
      grown?.disconnect()
    }

    check()
    root.classList.add('motion-ready')
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    grown?.observe(document.body)
    return stop
  }, [])

  return null
}

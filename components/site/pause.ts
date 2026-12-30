'use client'

import { useSyncExternalStore } from 'react'

// Un solo interruttore per tutto ciò che si muove da solo: il giro della
// lente, le scritte scorrevoli, i filmati. Lo stato vive su <html data-paused>,
// così lo vede anche il CSS.

const EVENT = 'site:pause'

export function isPaused() {
  return typeof document !== 'undefined' && document.documentElement.hasAttribute('data-paused')
}

export function setPaused(value: boolean) {
  document.documentElement.toggleAttribute('data-paused', value)
  window.dispatchEvent(new Event(EVENT))
}

export function onPause(fn: () => void) {
  window.addEventListener(EVENT, fn)
  return () => window.removeEventListener(EVENT, fn)
}

export function usePaused() {
  return useSyncExternalStore(onPause, isPaused, () => false)
}

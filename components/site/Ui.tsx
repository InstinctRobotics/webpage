'use client'

import { createContext, useContext } from 'react'
import { ui, type UiText } from '@/content/ui'

// Le etichette dei comandi comuni, disponibili a ogni componente della pagina.

const Ctx = createContext<UiText>(ui.it)

export function UiProvider({ locale, children }: { locale: 'it' | 'en'; children: React.ReactNode }) {
  return <Ctx.Provider value={ui[locale]}>{children}</Ctx.Provider>
}

export function useUi() {
  return useContext(Ctx)
}

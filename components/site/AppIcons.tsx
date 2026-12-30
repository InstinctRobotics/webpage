// Le icone dell'interfaccia di RAPT-OS usate nelle ricostruzioni del sito.
// Tratti da Lucide (licenza ISC), tranne la pinza.

const PATHS: Record<string, React.ReactNode> = {
  move: <path d="M7 7h10v10M7 17 17 7" />,
  grip: <path d="M12 3v6M6 21v-6l6-6 6 6v6M6 21h3M18 21h-3" />,
  wait: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  data: <path d="m7.5 4.27 9 5.15M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16ZM3.3 7l8.7 5 8.7-5M12 22V12" />,
  dev: <path d="M12 2v10M18.4 6.6a9 9 0 1 1-12.77.04" />,
  loop: <path d="m17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3" />,
  play: <path d="M6 3 20 12 6 21Z" />,
  stop: <rect x="4" y="4" width="16" height="16" rx="2" />,
  send: <path d="m5 12 7-7 7 7M12 19V5" />,
  up: <path d="m5 12 7-7 7 7M12 19V5" />,
  down: <path d="M12 5v14M19 12l-7 7-7-7" />,
  flow: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <path d="M7 11v4a2 2 0 0 0 2 2h4" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </>
  ),
}

export function AppIcon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" className="ap-ico" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {PATHS[name]}
    </svg>
  )
}

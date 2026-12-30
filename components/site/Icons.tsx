// Poche icone disegnate a mano: il marchio, la freccia, il più, i comandi.

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 186 193" className={className} aria-hidden="true" focusable="false">
      <g transform="translate(0,193) scale(0.1,-0.1)" fill="currentColor">
        <path d="M785 1799 c-197 -102 -453 -244 -480 -266 -30 -25 -105 -127 -105 -144 0 -5 24 2 54 15 30 14 89 32 132 42 142 31 234 11 558 -125 195 -82 235 -88 287 -44 77 65 77 131 1 322 l-57 143 -80 47 c-73 42 -86 46 -155 49 -71 2 -79 0 -155 -39z" />
        <path d="M1324 1598 c57 -124 68 -219 40 -338 -8 -36 -49 -157 -90 -270 -81 -219 -85 -246 -46 -300 28 -38 79 -68 125 -75 56 -8 289 64 330 103 45 42 49 75 45 362 -3 251 -4 267 -25 306 -36 67 -74 97 -240 189 -87 48 -161 90 -165 92 -4 2 8 -29 26 -69z" />
        <path d="M305 1308 c-205 -64 -197 -46 -195 -406 1 -382 -8 -364 275 -523 86 -49 155 -83 152 -77 -3 7 -20 47 -38 88 -28 65 -33 89 -37 177 -5 120 3 152 105 418 55 145 64 177 60 218 -6 73 -65 128 -152 140 -31 5 -71 -3 -170 -35z" />
        <path d="M634 700 c-52 -21 -101 -115 -90 -173 9 -46 106 -289 124 -310 9 -10 52 -36 96 -58 76 -38 86 -40 151 -37 68 4 76 7 335 147 146 78 278 154 294 169 26 25 86 118 86 134 0 4 -25 -4 -56 -18 -119 -53 -237 -66 -349 -39 -60 14 -229 78 -408 154 -94 40 -141 48 -183 31z" />
      </g>
    </svg>
  )
}

export function Arrow({ className = 'arrow' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="square">
      <path d="M10 38 L38 10" />
      <path d="M16 10 H38 V32" />
    </svg>
  )
}

export function Plus() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="3">
      <path d="M10 2 V18 M2 10 H18" />
    </svg>
  )
}

export function PauseIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" fill="currentColor">
      <rect x="4" y="3" width="4" height="14" />
      <rect x="12" y="3" width="4" height="14" />
    </svg>
  )
}

export function PlayIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M5 3 L17 10 L5 17 Z" />
    </svg>
  )
}

export function Chevron({ dir }: { dir: 'prev' | 'next' }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square">
      <path d={dir === 'prev' ? 'M12 4 L6 10 L12 16' : 'M8 4 L14 10 L8 16'} />
    </svg>
  )
}

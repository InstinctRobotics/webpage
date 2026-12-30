![crop](https://github.com/user-attachments/assets/7ac43b21-359d-4a4c-ab78-573faea362a2)<div align="center">
<?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 20010904//EN"
 "http://www.w3.org/TR/2001/REC-SVG-20010904/DTD/svg10.dtd">
<svg version="1.0" xmlns="http://www.w3.org/2000/svg"
 width="186.000000pt" height="193.000000pt" viewBox="0 0 186.000000 193.000000"
 preserveAspectRatio="xMidYMid meet">

<g transform="translate(0.000000,193.000000) scale(0.100000,-0.100000)"
fill="#000000" stroke="none">
<path d="M785 1799 c-197 -102 -453 -244 -480 -266 -30 -25 -105 -127 -105
-144 0 -5 24 2 54 15 30 14 89 32 132 42 142 31 234 11 558 -125 195 -82 235
-88 287 -44 77 65 77 131 1 322 l-57 143 -80 47 c-73 42 -86 46 -155 49 -71 2
-79 0 -155 -39z"/>
<path d="M1324 1598 c57 -124 68 -219 40 -338 -8 -36 -49 -157 -90 -270 -81
-219 -85 -246 -46 -300 28 -38 79 -68 125 -75 56 -8 289 64 330 103 45 42 49
75 45 362 -3 251 -4 267 -25 306 -36 67 -74 97 -240 189 -87 48 -161 90 -165
92 -4 2 8 -29 26 -69z"/>
<path d="M305 1308 c-205 -64 -197 -46 -195 -406 1 -382 -8 -364 275 -523 86
-49 155 -83 152 -77 -3 7 -20 47 -38 88 -28 65 -33 89 -37 177 -5 120 3 152
105 418 55 145 64 177 60 218 -6 73 -65 128 -152 140 -31 5 -71 -3 -170 -35z"/>
<path d="M634 700 c-52 -21 -101 -115 -90 -173 9 -46 106 -289 124 -310 9 -10
52 -36 96 -58 76 -38 86 -40 151 -37 68 4 76 7 335 147 146 78 278 154 294
169 26 25 86 118 86 134 0 4 -25 -4 -56 -18 -119 -53 -237 -66 -349 -39 -60
14 -229 78 -408 154 -94 40 -141 48 -183 31z"/>
</g>
</svg>

</div>

# Instinct Robotics

The public website of Instinct Robotics and of RAPT-OS, the software that runs a whole robot cell: configuration, simulation, programming, execution and monitoring.

It is a static site: Next.js (static export), React, one hand-written stylesheet. Italian is served at `/`, English at `/en/`.

## Run locally

Needs Node.js 22.

1. Install the dependencies: `npm ci`
2. Copy `.env.example` to `.env.local` and fill in the three EmailJS values. Without them the contact form opens the visitor's mail program instead of sending.
3. Start the dev server: `npm run dev`

`npm run build` writes the static site to `out/`.

## Where things are

- `app/(it)` and `app/(en)/en`: the pages (home, `rapt-os` download page, `privacy`).
- `components/site`: the page sections and the interactive parts (the vision lens, the stages, the vision board, the hardware tabs, the contact form).
- `content/it.ts` and `content/en.ts`: all the copy, same shape in both languages.
- `content/hero-objects.json` and `content/fair-objects.json`: the outlines shown by the lens and by the vision board. They are the real output of the product's vision on the pictures in `public/media`.
- `data/company.json`: company data, installer link and privacy texts.

## Deploy

A push to `main` runs `.github/workflows/deploy.yml`: it loads the `NEXT_PUBLIC_*` values from Bitwarden Secrets Manager, builds the site and publishes it to GitHub Pages (`public/CNAME` sets the domain). The deploy stops if the EmailJS public key is missing.

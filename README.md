# 🎄 Philippine 13th Month Pay Calculator

A festive, fully client-side calculator that estimates 13th month pay, tax
deductions, and take-home amount under Philippine labor and tax rules.

**Frontend only** — no backend, no database, no API, no authentication.
Every calculation runs in the browser.

---

## Tech Stack

- HTML5
- Tailwind CSS (Play CDN — no build step required)
- Vanilla JavaScript (ES modules)
- Google Fonts: Fraunces, Inter, IBM Plex Mono

No frameworks, no bundler required to run the app. A `package.json` with a
Vite dev-server script is included as an *optional* convenience for local
development with hot reload.

---

## Quick Start (no install needed)

Because the app uses native ES modules and the Tailwind Play CDN, you can
run it with any static file server:

```bash
# Option A — Python (already on most machines)
cd 13th-month-calculator
python3 -m http.server 5173
# then open http://localhost:5173

# Option B — Node's npx serve
npx serve .
```

> Opening `index.html` directly via `file://` will *not* work for the ES
> module imports in most browsers — always serve it over `http://localhost`.

## Quick Start (with Vite, optional)

```bash
cd 13th-month-calculator
npm install
npm run dev
```

Then open the printed local URL. `npm run build` produces a static
`dist/` folder you can deploy anywhere (Netlify, Vercel, GitHub Pages, S3…).

---

## Project Structure

```
13th-month-calculator/
├── index.html                 # Single-page app shell (all sections)
├── README.md
├── package.json                # Optional Vite convenience scripts
├── src/
│   ├── main.js                 # Wires the UI together
│   ├── constants/
│   │   └── taxConfig.js        # ALL tax rates & thresholds live here
│   ├── utils/
│   │   ├── calculations.js     # 13th month pay + tax math (pure functions)
│   │   ├── formatters.js       # Currency/number/date formatting
│   │   └── storage.js          # localStorage + share-link encoding
│   ├── components/
│   │   ├── snowfall.js         # Canvas snow animation
│   │   ├── confetti.js         # Success confetti burst
│   │   ├── toast.js            # Toast notifications
│   │   └── countUp.js          # Animated number counters
│   └── styles/
│       └── main.css            # Theme tokens, decorative motifs, print CSS
└── assets/                     # (icons/images, if you add any)
```

---

## How the Math Works

**13th Month Pay**

```
13th Month Pay = Total Basic Salary Earned in the Calendar Year ÷ 12
```

Only **basic salary** counts. Overtime, night differential, holiday pay,
allowances, and bonuses are excluded by default, per DOLE / PD 851.

**Tax Treatment (TRAIN Law)**

- 13th month pay + other benefits are non-taxable up to a combined ceiling
  (currently **₱90,000/year** — see `src/constants/taxConfig.js`).
- Any amount above the ceiling is treated as taxable income.
- The calculator estimates a **marginal withholding rate** from the BIR
  annual tax table based on your estimated annual basic salary, then
  applies that rate to the taxable excess.

⚠️ **This is an estimate, not a payroll-grade computation.** Actual
withholding depends on your full annual taxable income, deductions, and
your employer's payroll system. Always confirm with BIR, DOLE, or a
licensed accountant for anything official.

---

## Keeping Tax Rules Up to Date

All configurable numbers — the non-taxable threshold, the annual tax
brackets, government contribution estimates, and even the theme colors —
live in **`src/constants/taxConfig.js`**. Update that one file when BIR or
DOLE issues new figures; no other file needs to change.

---

## Features

- Live, animated results as you type (debounced via native input events)
- Full tax breakdown table (basic salary → ÷12 → gross → exemption →
  taxable excess → estimated tax → net pay)
- Export to PDF / Print (via the browser print dialog + dedicated print
  stylesheet)
- Copy results to clipboard
- Shareable link (form state encoded into the URL)
- Save/load past calculations (stored in `localStorage`)
- Dark mode / light mode toggle (persisted)
- Reset button and one-click example calculation
- Accessible: keyboard navigation, ARIA attributes on the accordion and
  toggles, visible focus states, skip-to-calculator link, reduced-motion
  support for snow/confetti/light animations

---

## Accessibility Notes

- All interactive controls are reachable by keyboard (`Tab` / `Shift+Tab`).
- The FAQ/Guide accordion uses `aria-expanded` and animates height via
  CSS grid so screen readers announce state changes correctly.
- Snowfall, confetti, and the string-light glow all respect
  `prefers-reduced-motion: reduce`.
- Color choices maintain readable contrast in both light and dark themes.

---

## Disclaimer

This calculator provides an estimate only and should not be considered
legal or accounting advice.

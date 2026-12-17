# Trattoria Bellavista — Cucina & Cantina (Est. 1958)

An heirloom Italian trattoria web application combining warm cream-and-espresso archival print craft inspired by *Menu Design in America: A Visual and Culinary History of Graphic Styles and Design (1850–1985)* with an interactive single-context Three.js 3D Italian culinary showcase.

## Key Features

- **La Tavola in 3D (Interactive 3D Italian Dishes):**
  - Single shared `THREE.WebGLRenderer` canvas (`DPR <= 2`, procedural `<= 512px` canvas PBR textures, deterministic recursive resource disposal on dish switch and unmount).
  - Four sculpted multi-part procedural Italian dishes: *Tagliatelle al Tartufo Nero*, *Pizza Margherita Napoletana*, *Tiramisù della Casa*, and *Espresso & Cannolo Siciliano*.
  - 360° damped pointer orbit, clamped zoom, camera reset (`R` key or button), idle turntable toggle (respects `prefers-reduced-motion`), *Pomeriggio* (Warm Daylight) vs. *Lume di Candela* (Candlelight Service) lighting toggle, keyboard dish cycling (`ArrowLeft` / `ArrowRight`), and 12 3D-projected tasting/ingredient hotspots.
  - Explicit WebGL context-loss & unavailable fallback diagnostics with hand-crafted inline SVG culinary illustrations (testable deterministically via `/?webgl=fallback`).
- **La Carta (Archival Curated Menu & Historical Print Style Switcher):**
  - 5 Italian folios (*Antipasti & Crudi*, *Primi Piatti*, *Secondi & Contorni*, *Dolci & Caffè*, *Vini & Aperitivi*) and 24 curated dishes with integer-cent pricing.
  - Interactive 3-era **Historical Print Style Switcher** (*1880s Belle Époque Engraved*, *1930s Art Deco Supper Club*, *1958 Mid-Century Trattoria Woodblock*) transforming borders, corner SVG ornaments, course headers, dividers/vignettes, and price alignment.
  - Course tabs, dietary & `3D Featured` filters, live keyword search, empty-state recovery, and bidirectional `Inspect in 3D` ↔ `View in La Carta` linkage.
- **Il Tuo Percorso (Evening Tasting Folio) & Prenota un Tavolo (Table Reservations):**
  - Versioned `v1` schema-validated `localStorage` persistence surviving page reloads and malformed storage safely.
  - Actionable field-level reservation validation, deterministic `BV-1958-XXXX` reference codes, and Chianti-framed inline confirmation guards on `Clear All` (with `Undo Clear`) and `Cancel Reservation`.
- **Zero External Network Dependencies:** Offline-safe editorial font stacks, inline SVG paper grain/ornaments/fallbacks, and procedural canvas textures ensure zero network 404s.

## Local Setup & Verification

Requires **Node.js 20+** and **npm 10+** (verified on Node `v24.9.0` / npm `11.6.0`).

```bash
# Install dependencies
npm install

# Run local development server (http://127.0.0.1:5173)
npm run dev

# Type-check and build production bundle into dist/
npm run build

# Preview production build locally (http://127.0.0.1:4173)
npm run preview

# Run Vitest unit & behavioral component suites
npm run test

# Run live Chromium Playwright E2E suite against the built production preview
npm run build && npm run test:e2e
```

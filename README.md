# Aetheris AI

**Intelligence Designed To Evolve** — an interactive, enterprise AI infrastructure showcase built with React 19, TypeScript, Tailwind CSS v4, and Vite.

Instead of a static marketing page or another generic chatbot widget, Aetheris AI ships with **live client-side engineering labs** that let visitors test regional failover, replay speculative reasoning pipelines, verify real SHA-256 audit receipts, and inspect the site's own layout geometry.

---

## Key Features

### Core Showcase
- **Hero & Optical Lattice (`HeroSection`)** — Luminous obsidian wave artwork layered with a subtle, pointer-reactive `NeuralLatticeCanvas` (automatically disabled under `prefers-reduced-motion`) and jumpable SLA metric cards.
- **Platform Architecture (`ProductSection`)** — Interactive capability tabs (`Inference`, `Reliability`, `Autonomous Runtime`, `Context Memory`), multi-language SDK snippets (`TypeScript`, `Python`, `cURL`) with copy-to-clipboard, and a live **Latency & Capacity Estimator**.
- **Production Case Studies (`CaseStudiesSection`)** — Filterable deployments across Finance, Logistics, Healthcare, and Developer Tools with detailed modal deep-dives.
- **Starter Configurator (`GetStartedModal`)** — 3-step topology/region selector that generates and downloads a ready-to-use JSON deployment configuration.
- **Contact & Legal (`ContactSection` / `Modals`)** — Validated lead-capture form with local persistence, regional data residency overview, and Privacy / Terms / Security documentation dialogs.

### Interactive Engineering Labs (Standout Features)
1. **Global Routing & Failover Lab (`RoutingLabSection`)**
   - Dot-matrix world map rendered procedurally from geographic continent polygons (zero external map libraries).
   - Switch caller origins (`New York`, `London`, `Mumbai`, `São Paulo`, `Sydney`, `Zurich`) to compute great-circle RTT and estimated TTFT.
   - Click any regional cluster node (`us-west-1`, `eu-central-1`, `ap-northeast-1`, `ap-southeast-1`) to **inject a live outage** and watch circuit-breaking reroute traffic along animated packet arcs.
   - Toggle **EU Residency Pin** to verify fail-closed compliance behavior when the pinned EU cluster goes offline.
2. **Speculative Reasoning Trace Studio (`ExecutionTraceSection`)**
   - Replay real enterprise execution scenarios step-by-step across 5 stages: *Prefix Cache → Speculative Draft/Verify → Byte-Offset Citations → Policy Gate → Signed Audit Receipt*.
   - Includes an interactive **Human Approval Gate** on high-value workflows (e.g., `$34,200` maritime reroute pause).
   - Computes a **real browser-side SHA-256 digest** via the Web Crypto API (`crypto.subtle.digest`) with a live *Verify Hash* check.
3. **Command Palette (`⌘K` / `Ctrl+K`)**
   - Keyboard-first fuzzy navigation across sections, labs, capability tabs, case studies, deployment configurator, security overview, and visual overlays.
4. **Blueprint X-Ray Mode**
   - Toggle via the navbar layers icon or `⌘K` to overlay a faint architectural grid, section boundary labels, and a live HUD displaying viewport dimensions, active section, DOM node count, and motion preference.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 19 + TypeScript |
| Bundler | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Icons | `lucide-react` |
| Typography | `Pixelify Sans`, `Instrument Sans`, `Source Code Pro` (Google Fonts) |
| Hosting | Vercel (static SPA with `vercel.json` rewrites & security headers) |

---

## Project Structure

```text
aetheris-ai/
├── public/
│   ├── favicon.svg              # Vector brand mark
│   ├── og-hero.jpg              # Social preview image (OpenGraph / Twitter)
│   └── robots.txt               # Crawler directives
├── src/
│   ├── assets/images/           # Bundled & hashed visual assets via ES imports
│   ├── components/
│   │   ├── BlueprintHud.tsx     # Opt-in X-Ray telemetry HUD
│   │   ├── CaseStudiesSection.tsx
│   │   ├── CommandPalette.tsx   # Cmd/Ctrl+K fuzzy navigation overlay
│   │   ├── ContactSection.tsx
│   │   ├── ExecutionTraceSection.tsx  # Speculative trace & SHA-256 receipt studio
│   │   ├── Footer.tsx
│   │   ├── HeroSection.tsx
│   │   ├── Modals.tsx           # Sign In, Get Started, Case Study & Legal modals
│   │   ├── Navbar.tsx
│   │   ├── NeuralLatticeCanvas.tsx    # Pointer-reactive optical hero lattice
│   │   ├── ProductSection.tsx
│   │   └── RoutingLabSection.tsx      # Dot-matrix failover & residency simulator
│   ├── data/
│   │   ├── aetherisData.ts      # Capabilities, metrics, case studies, legal docs
│   │   └── labData.ts           # Routing clusters, origins & trace scenarios
│   ├── App.tsx                  # Root layout, scroll-spy, shortcuts & state
│   ├── index.css                # Design tokens, animations & Blueprint mode CSS
│   └── main.tsx                 # React entry point
├── .env.example                 # Optional environment variable template
├── .vercelignore                # Excludes design/ and local artifacts from uploads
├── index.html                   # SEO, OpenGraph, favicon & font links
├── package.json
├── tsconfig.json
├── vercel.json                  # Vercel build config, SPA rewrites & headers
└── vite.config.ts               # ESM-safe Vite configuration
```

---

## Local Development

**Prerequisites:** Node.js `>= 20.0.0` and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (http://localhost:3000)
npm run dev

# 3. Type-check
npm run typecheck

# 4. Build for production (outputs to dist/)
npm run build

# 5. Preview the production build locally
npm run preview
```

---

## Deploying to Vercel

This repository is pre-configured for zero-friction Vercel deployment via [`vercel.json`](./vercel.json).

### Option A: Deploy via GitHub (Recommended)
1. Push your repository to GitHub.
2. Open [vercel.com/new](https://vercel.com/new) and import `aetheris-ai`.
3. Vercel automatically detects the Vite framework settings from `vercel.json`:
   - **Install Command:** `npm install`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**.

### Option B: Deploy via Vercel CLI
```bash
npm i -g vercel
vercel --prod
```

### What `vercel.json` Configures
- **SPA Fallback Rewrite** — Routes non-asset paths cleanly to `/index.html` while preserving static files (`/assets/*`, `/favicon.svg`, `/robots.txt`, `/og-hero.jpg`).
- **Immutable Asset Caching** — `Cache-Control: public, max-age=31536000, immutable` on hashed `/assets/*` bundles.
- **Security Headers** — `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.

---

## Environment Variables

No environment variables are required to build or run the interactive frontend. If you extend the site with custom endpoints or serverless functions, copy `.env.example` to `.env.local`:

```bash
# Optional client-side variables (exposed in Vite builds)
VITE_SITE_URL="https://your-domain.vercel.app"
VITE_API_ENDPOINT="https://api.aetheris.ai/v1"

# Optional server-side secret (ONLY for Vercel Serverless Functions under /api)
# Never prefix secrets with VITE_
# GEMINI_API_KEY="your_gemini_api_key"
```

---

## Connecting a Live Backend (Optional)

All interactive labs currently run 100% client-side with illustrative telemetry and real browser Web Crypto hashing. To back them with a live Gemini model on Vercel:
1. Install `@google/genai` as a dependency.
2. Create a Vercel Serverless Function at `api/infer.ts` that reads `process.env.GEMINI_API_KEY`.
3. Add `GEMINI_API_KEY` inside **Vercel Project Settings → Environment Variables** and point the frontend to `/api/infer`.

---

## Accessibility & Performance

- Respects `prefers-reduced-motion: reduce` across CSS keyframe animations, smooth scrolling, and the Hero `NeuralLatticeCanvas`.
- Full keyboard support for modals (`Escape`), the Command Palette (`⌘K` / `↑` / `↓` / `↵`), and interactive map cluster toggles (`Enter` / `Space`).
- Static ES imports for all images ensure Vite hashes, bundles, and serves assets with optimal immutable caching on Vercel's edge network.

---

## License

Private / MIT — update this section to match your preferred license before open-sourcing.

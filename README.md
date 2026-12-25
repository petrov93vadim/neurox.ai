# NeuroX.AI — Multimodal AI Workspace & Unified Inference Gateway

[![Deploy NeuroX.AI to GitHub Pages](https://github.com/petrov93vadim/neurox.ai/actions/workflows/deploy.yml/badge.svg)](https://github.com/petrov93vadim/neurox.ai/actions/workflows/deploy.yml)
![Architecture](https://img.shields.io/badge/architecture-zero--build%20static-6366F1)
![Styling](https://img.shields.io/badge/tailwind-local%20JIT%20v3.4-06B6D4)
![Runtime](https://img.shields.io/badge/runtime-vanilla%20JS%20%2B%202D%20canvas-10B981)

**Live Production:** [https://petrov93vadim.github.io/neurox.ai/](https://petrov93vadim.github.io/neurox.ai/)

**NeuroX.AI** is a unified multimodal AI workspace (Web Studio, mobile web, and synchronized Telegram Mini App) paired with an OpenAI-compatible inference gateway (`https://api.neurox.ai/v1`). It consolidates 100+ frontier text, code, visual, video, and audio models under a single non-expiring RUB token balance with transparent per-1M Input/Output token pricing, Smart Failover cluster routing, instant local checkout (`SBP QR`, `Mir Pay`, `SberPay`, `T-Pay`, 54-FZ fiscal receipts), and B2B EDO invoicing.

---

## Model Stack

- **Text, Code & Document Analytics:** `Claude Opus 5.6`, `Claude Sonnet 5.6`, `GPT-6.3 Astra`, `Gemini 4 Neon`, `DeepSeek V4 Pro`
- **Image Synthesis & E-Commerce Infographics:** `Nano Banana 3`, `Midjourney V9`, `FLUX 3.1`, `Kling Image 4.0`
- **Video Generation & Motion:** `Google Veo 3.1`, `Kling 4.0`, `Seedance 2.6`, `Runway Gen-4.5`
- **Music & Neural Voiceover:** `Suno v6`, `ElevenLabs v4`

---

## Architectural & Engineering Highlights

### 1. Zero-Build Local Tailwind JIT Pipeline
- **Eliminated Build Tooling & FOUC:** Runs directly on a vendored standalone Tailwind v3.4 JIT runtime (`./js/vendor/tailwind.js`) with an inline critical obsidian paint (`#05070f`) on `<html>`, preventing Flash of Unstyled Content without external CSS requests or Node.js bundlers.
- **Subpath-Safe Asset Resolution:** Every script, vector icon, and WebP asset uses strict `./` relative paths, guaranteeing identical behavior across `file://`, root domains, and GitHub Pages project subpaths (`/neurox.ai/`).

### 2. Zero-Allocation 60 FPS Ambient Silk Canvas (`js/ambient-bg.js`)
- **Typed Ring Buffers:** Evaluates 5 intertwining C1-continuous midpoint quadratic spline ribbons over pre-allocated `Float32Array` buffers (`0` heap array allocations per animation frame).
- **Two-Stage Offscreen Compositing:** Renders additive `screen`-blended ribbons into a scaled offscreen surface, applies a single-pass `blur(4.5px)` silk filter, and composites pre-baked `64×64` radial spark and bokeh sprites onto the main `DPR`-clamped (`<= 1.75`) viewport.
- **Refresh-Rate & Viewport Invariance:** Normalizes motion via clamped `deltaTime` (`60–240 Hz` displays), locks ribbon wavelength and amplitude to world-space reference coordinates (`refW / refH`) so narrow or split-screen windows never compress wave geometry, suspends `requestAnimationFrame` on hidden tabs, respects `prefers-reduced-motion`, and reveals the canvas via a `1.65s cubic-bezier(0.22, 1, 0.36, 1)` GPU opacity transition only after double-`rAF` first-frame readiness.

### 3. Interactive `NeuroX Studio` & Hardware-Decoded Media (`js/playground.js`)
- **Animated WebP Motion Stream:** Replaces heavy `<video>` decoder pipelines with a hardware-decoded 720p seamless animated WebP loop (`RIFF/WEBP` `ANIM` + `ANMF` chunks) for zero-overhead continuous playback across desktop and mobile webviews.
- **Pointer-Captured Comparison Stage:** Interactive e-commerce `Before / After` product showcase driven by unified `PointerEvent` + `setPointerCapture` drag tracking, keyboard accessibility (`role="slider"`), and two-way range synchronization.
- **1-Click Multi-Model Context Switch:** Live comparison across `Claude`, `ChatGPT`, and `Gemini` within a shared prompt context, plus instant `Web Studio ↔ Telegram Mini App` viewport switching and Hero deep-jump triggers (`data-jump-preset`).

### 4. Deterministic Token Economics & 7-Day Attribution (`js/config.js`, `js/calculator.js`, `js/analytics.js`)
- **Transparent Token Ledger:** Interactive workload estimator and per-1M Input/Output RUB rate matrix with 1-click clipboard copy for `model_id` identifiers and OpenAI-compatible `Base URL` endpoints (`VS Code`, `Cursor`, `Cline`, `Aider`).
- **Cross-Session Creator Attribution:** Captures `utm_*` campaign parameters and influencer promo codes into a 7-day TTL dual store (`localStorage` + `sessionStorage`), dynamically rewrites Telegram Bot deep links, and dispatches conversion events (`auth_success`, `promo_activated`, `first_payment_sbp`) to Yandex Metrica and `window.dataLayer`.

### 5. Zero-Shift Overlays, Ultra-HD Scaling & Typography (`js/app.js`)
- **0.00px Modal Layout Shift:** Combines `scrollbar-gutter: stable` with non-mutating `wheel`, `touchmove`, and keyboard scroll guards—eliminating horizontal page jumps during symmetric `0.6s` blur/fade modal and mobile bottom-sheet transitions.
- **Ultra-HD & Typographic Precision:** Responsive root scaling up to `2K` (`2400px+`) and `4K` (`3400px+`), client-side Russian typographic non-breaking rule engine (`window.NX.typografRoot`), and full Schema.org JSON-LD `@graph` (`Organization`, `WebApplication`, `OfferCatalog`, `FAQPage`).

---

## Repository Structure

```text
.
├── index.html                       # Production entry point, Tailwind JIT config & JSON-LD @graph
├── 404.html                         # Custom 404 page with subpath-safe recovery & ambient canvas
├── .nojekyll                        # Disables Jekyll processing on GitHub Pages
├── .github/workflows/deploy.yml     # Atomic static bundle staging & GitHub Pages deployment
├── js/
│   ├── vendor/tailwind.js           # Vendored standalone Tailwind CSS v3.4 JIT engine
│   ├── config.js                    # Pricing tiers, per-1M token matrix, promo presets & typographer
│   ├── ambient-bg.js                # Offscreen 60 FPS harmonic silk wave & particle engine
│   ├── analytics.js                 # 7-day UTM/promo attribution, TG deep-links & conversion goals
│   ├── playground.js                # NeuroX Studio tabs, animated WebP loop & Before/After stage
│   ├── calculator.js                # Token workload & stacked annual/promo billing calculator
│   └── app.js                       # 0.6s zero-shift modals, 1-click OAuth flow, SBP QR & FAQ
└── assets/
    ├── img/studio/                  # 720p animated WebP car loop & pixel-aligned Before/After renders
    ├── img/marketplace/             # 1080x1440 Ozon, Wildberries & Yandex Market showcase cards
    └── svg/                         # Brand mark, SBP / Mir Pay / SberPay / T-Pay icons & QR vector
```

---

## Local Quickstart & Deployment

No package installation or build step is required. Serve the root directory with any static HTTP server:

```bash
python -m http.server 8000
# Open http://localhost:8000/
```

**CI/CD:** Pushing to `main` triggers `.github/workflows/deploy.yml`, which stages an isolated `_site/` production artifact (`index.html`, `404.html`, `.nojekyll`, `js/`, `assets/`), verifies asset integrity, and deploys atomically via `actions/deploy-pages@v4`.

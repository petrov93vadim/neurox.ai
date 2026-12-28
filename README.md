# NeuroX.AI — Multimodal AI Workspace & Unified Inference Gateway

[![Deploy NeuroX.AI to GitHub Pages](https://github.com/petrov93vadim/neurox.ai/actions/workflows/deploy.yml/badge.svg)](https://github.com/petrov93vadim/neurox.ai/actions/workflows/deploy.yml)
![Architecture](https://img.shields.io/badge/architecture-zero--build%20static-6366F1)
![Styling](https://img.shields.io/badge/tailwind-local%20JIT%20v3.4-06B6D4)
![Runtime](https://img.shields.io/badge/runtime-vanilla%20JS%20%2B%202D%20canvas-10B981)
![Quality Gate](https://img.shields.io/badge/quality%20gate-100%2F100%20checks-22C55E)

**Live Production:** [https://petrov93vadim.github.io/neurox.ai/](https://petrov93vadim.github.io/neurox.ai/)

**NeuroX.AI** is a commercial multimodal AI workspace (desktop Web Studio, mobile web, and synchronized Telegram Mini App `@neurox_ai_bot`) paired with an OpenAI-compatible inference gateway (`https://api.neurox.ai/v1`). It consolidates 100+ frontier text, code, visual, video, and audio models under a single non-expiring RUB token balance with transparent per-1M Input/Output pricing, Smart Failover cluster routing, instant local checkout (`SBP QR`, `Mir Pay`, `SberPay`, `T-Pay`, 54-FZ fiscal receipts), and B2B EDO invoicing.

---

## Marketing, Conversion & Attribution Architecture

- **Scenario-Driven Segmentation Across 4 Applied Personas:** Built around measurable workflow economics rather than generic AI buzzwords:
  - **Marketplace Sellers (`Ozon`, `Wildberries`, `Yandex Market`):** Studio-grade `1080×1440` product cards (`Nano Banana 3`) and SEO copy generated in 10 minutes instead of `1,500–3,000 ₽` per SKU paid to external contractors.
  - **Video Editors & Motion Designers:** Sound-enabled motion generation (`Google Veo 3.1`, `Kling 4.0`), neural voiceover and audio cleanup (`ElevenLabs v4`), and royalty-free tracks (`Suno v6`) in one window.
  - **Developers & Data Analysts:** 1-click multi-model context switching (`Claude Opus 5.6 ↔ GPT-6.3 Astra ↔ Gemini 4 Neon`) without losing code or PDF context, plus a unified `https://api.neurox.ai/v1` gateway with `Smart Failover 99.9%` for `VS Code`, `Cursor`, `Cline`, `Kilo Code`, `Aider`, and `Codex`.
  - **Occasional Specialists & Researchers:** Zero-subscription entry via a one-time non-expiring `Start` Pay-as-you-go pack (`290 ₽` for `1M` tokens).
- **Transparent Token Economics & Financial Barrier Reducers:** Eliminates the two largest trust barriers in AI aggregators—*subscription sprawl* (`7,500–9,000 ₽/mo` across 4 separate international services, benchmarked at `8,400 ₽/mo`) and *opaque token burn*:
  - **Interactive 3-Slider Task Workload Calculator (`js/calculator.js`):** Translates abstract tokens into tangible deliverables (`20K` tokens per marketplace card, `110K` per sound-enabled video, `5K` per code/PDF task), recommends the optimal tier, and displays annual savings in real time.
  - **Explicit Per-1M Input/Output RUB Rate Matrix (`js/config.js`):** Shows exact per-million input and output RUB rates with 1-click `model_id` copy (e.g., `Claude Sonnet 5.6` at `217 ₽ / 1,088 ₽` per 1M—roughly `~1.96 ₽` for a 4K-token contract analysis + 1K summary).
  - **4-Tier Pricing & Deterministic Stacked Discounts:** `Free` (`0 ₽`, `100K` starter tokens) · one-time non-expiring `Start` (`290 ₽`, `1M` tokens) · `Standard` (`990 ₽/mo`, `4M` tokens) · `Pro` (`1,490 ₽/mo`, `8M` tokens). Supports `-15%` creator promo codes (`247 / 842 / 1,267 ₽` + `300K` bonus tokens) and stacked `-15%` annual + `-10%` promo billing (`758 / 1,140 ₽/mo`).
- **Low-Friction Freemium Onboarding & Device-Aware Checkout:**
  - **Cardless 1-Click OAuth (`VK ID`, `Yandex ID`, `Telegram`, or email):** Credits `100,000` starter tokens immediately, boosted to `400,000` test tokens (`+300K` bonus, valid 7 days) when arriving with a creator promo code.
  - **Adaptive Local Payment UX:** Mobile bottom sheets prioritize a 1-tap `SBP 0%` direct bank-app launch button (with collapsible QR), while desktop modals present a vector `SBP QR` scanner alongside `Mir Pay`, `SberPay`, `T-Pay`, and corporate `B2B EDO` invoicing for LLCs and sole proprietors.
- **7-Day Cross-Device Creator Attribution & Analytics Funnel (`js/analytics.js`):**
  - Captures `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, and influencer promo codes (`PROMO_YT`, `PROMO_VK`, `PROMO_TG`, `PROMO_RT`, `MOTION15`, `SELLER15`, etc.) into a 7-day TTL dual store (`localStorage` + `sessionStorage`) to bridge Smart TV / mobile video views with later desktop conversions.
  - Dynamically rewrites every Telegram Mini App deep-link (`?start=src_..._ch_..._promo_...`) to preserve campaign attribution across web and messenger surfaces.
  - Dispatches conversion goals (`auth_success`, `promo_activated`, `first_payment_sbp`) to **Yandex Metrica** (`window.ym`) and `window.dataLayer`, verifiable live via the built-in **Marketing & UTM Inspector** (`Alt + M` or `?debug=1`).
- **Regulatory & Ad-Law Compliance (`152-FZ`, `54-FZ`, `38-FZ` ORD, Civil Code Art. 437):** Explicit personal data consent, automated `54-FZ` fiscal receipt delivery, `RevShare 15–20%` creator partner program with mandatory `ORD` (`erid`) ad labeling under `38-FZ`, and synchronized Schema.org JSON-LD `@graph` (`Organization`, `WebApplication`, `OfferCatalog`, `FAQPage`).

---

## Model Stack

- **Text, Code & Document Analytics:** `Claude Opus 5.6`, `Claude Sonnet 5.6`, `GPT-6.3 Astra`, `Gemini 4 Neon`, `DeepSeek V4 Pro`
- **Image Synthesis & E-Commerce Infographics:** `Nano Banana 3`, `Midjourney V9`, `FLUX 3.1`, `Kling Image 4.0`
- **Video Generation & Motion:** `Google Veo 3.1`, `Kling 4.0`, `Seedance 2.6`, `Runway Gen-4.5`
- **Music & Neural Voiceover:** `Suno v6`, `ElevenLabs v4`

---

## Architectural & Engineering Highlights

### 1. Zero-Build Local Tailwind JIT Pipeline
- **Eliminated Build Tooling & FOUC:** Runs directly on a vendored standalone Tailwind v3.4 JIT runtime (`./js/vendor/tailwind.js`) with an inline critical obsidian paint (`#05070f`) on `<html>` and `<link rel="preload">` hints, preventing Flash of Unstyled Content without external CSS requests or Node.js bundlers.
- **Subpath-Safe Asset Resolution:** Every script, vector icon, and WebP asset uses strict `./` relative paths, guaranteeing identical behavior across `file://`, root domains, and GitHub Pages project subpaths (`/neurox.ai/`).

### 2. Zero-Allocation 60 FPS Ambient Silk Canvas (`js/ambient-bg.js`)
- **Typed Ring Buffers:** Evaluates 5 intertwining C1-continuous midpoint quadratic spline ribbons over pre-allocated `Float32Array` buffers (`0` heap array allocations per animation frame), using smooth `Math.sqrt` fold attenuation instead of sharp stroke kinks.
- **Two-Stage Offscreen Compositing:** Renders additive `screen`-blended ribbons into a scaled offscreen surface, applies a single-pass `blur(4.5px)` silk filter, and composites pre-baked `64×64` radial spark and soft bokeh sprites onto the main `DPR`-clamped (`<= 1.75`) viewport.
- **Refresh-Rate & Viewport Invariance:** Normalizes motion via clamped `deltaTime` (`60–240 Hz` displays), locks ribbon wavelength and amplitude to world-space reference coordinates (`refW / refH`) so narrow or split-screen windows never compress wave geometry, suspends `requestAnimationFrame` on hidden tabs, respects `prefers-reduced-motion`, and reveals the canvas via a `1.65s cubic-bezier(0.22, 1, 0.36, 1)` GPU opacity transition after double-`rAF` first-frame readiness.

### 3. Interactive `NeuroX Studio` & Hardware-Decoded Media (`js/playground.js`)
- **Animated WebP Motion Stream:** Replaces heavy `<video>` decoder pipelines with a hardware-decoded 720p seamless animated WebP loop (`RIFF/WEBP` `ANIM` + `ANMF` chunks) for zero-overhead continuous playback across desktop and mobile webviews.
- **Pointer-Captured Comparison Stage:** Interactive e-commerce `Before / After` product showcase driven by unified `PointerEvent` + `setPointerCapture` drag tracking, keyboard accessibility (`role="slider"`), and two-way range synchronization.
- **Interactive Viewport & Preset Routing:** Live 1-click multi-model switching (`Claude`, `ChatGPT`, `Gemini`), `Web Studio ↔ Telegram Mini App` viewport toggle, Hero showcase deep-jump triggers (`data-jump-preset`), and filterable `1080×1440` marketplace gallery (`Ozon`, `Wildberries`, `Yandex Market`).

### 4. Zero-Shift Overlays, Ultra-HD Scaling & Russian Typographer (`js/app.js`, `js/config.js`)
- **0.00px Modal Layout Shift:** Combines `scrollbar-gutter: stable` with non-mutating `wheel`, `touchmove`, and keyboard scroll guards—eliminating horizontal page jumps during symmetric `0.6s` blur/fade modal and mobile bottom-sheet transitions.
- **Ultra-HD & Typographic Precision:** Responsive root font scaling up to `2K` (`2400px+`) and `4K` (`3400px+`) plus a client-side Russian typographic engine (`window.NX.typografRoot`) enforcing non-breaking prepositions, numeric units, particles, and hyphenated legal codes (`152-FZ`, `54-FZ`, `38-FZ`).

### 5. Two-Tier Automated Quality Gate
- **100-Check Static Validator & 55-Route Subfolder Audit:** Verified locally before deployment via automated static checks (pricing math, asset budgets, JSON-LD integrity, regulatory compliance, zero-dot/zero-bullet typography, and brand casing) and a local HTTP subfolder server + browser DOM geometry audit across `360px–4K` viewports and `80%–150%` zoom levels. Development scripts remain excluded from the deployed `_site/` bundle.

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

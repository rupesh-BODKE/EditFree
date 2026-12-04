# EditFree

**Fast, lightweight, privacy-first AI photo editor built for the web.**

Upload any photo and edit immediately — no install, no sign-up wall, and no watermark ever. Designed to launch cleanly on modest devices and slow networks (critical-path frontend bundle under **30 KB gzipped**, well below the 200 KB D5 budget).

---

## Core Features (MVP)

- **AI Cutout & Background Replace** — One-click background removal with transparent PNG output or instant solid/gradient studio backdrops.
- **AI Object Eraser** — Paint over unwanted objects with an adjustable canvas brush and inpaint seamlessly.
- **AI Auto-Enhance** — One-click balanced or subtle lighting, color, and sharpness enhancement.
- **Instant Local Editing Tools (Unlimited & Free)** — Crop presets (`Free`, `16:9`, `1:1`, `4:5`, `9:16`), 90° rotation, horizontal/vertical flip, **1-tap Look Presets** (`Natural`, `Vivid`, `Crisp Pop`, `Warm Glow`, `Studio B&W`), brightness/contrast/saturation sliders, and **Thumbnail & Poster Text Overlays** at 60fps in Canvas-2D.
- **Platform Export Presets & Clipboard Copy** — One-tap sizing for YouTube Thumbnail (`1280×720`), Instagram Post (`1080×1080`), Instagram Portrait (`1080×1350`), Reels/TikTok/Story (`1080×1920`), X/Twitter Post (`1600×900`), and LinkedIn Banner (`1584×396`) in PNG, JPEG, or WebP — plus direct **Copy PNG to Clipboard** with zero watermarks.
- **Anonymous-First + Optional Free Account + Referral Loop** — Start editing immediately with **5 AI edits/day** (midnight IST reset). Upgrade free anytime to **20 AI edits/day** + **7-day project history** (~5 projects). Share your personal invite link (`/?ref=CODE`) so friends get **+2 welcome bonus edits** and you unlock **+3 bonus AI edits** on their first edit (bounded daily cap).
- **Cost-Smart AI Pipeline & Ops Dashboard** — External `remove.bg` / Hugging Face adapters with automatic `sharp` local CV fallback, **SHA-256 content-addressed AI result cache** ($0 repeat inference), and a protected `GET /v1/ops/dashboard` metrics endpoint.
- **Process & Delete Privacy** — Anonymous uploads auto-expire on a short TTL; account projects auto-expire after 7 rolling days; instant **Delete Data** and **Delete Account** controls purge user bytes and record verifiable lifecycle audit entries.

---

## Repository Structure

```text
EditFree/
├── backend/                     # Hono + Node.js 22 TypeScript modular monolith
│   ├── src/
│   │   ├── config.ts            # Env-driven runtime configuration & tunable quota caps
│   │   ├── types/contracts.ts   # D6 API contract types, 13-code error catalog, IST window
│   │   └── modules/
│   │       ├── gateway/         # Hono /v1 HTTP API, direct byte /storage endpoints, rate limiter
│   │       ├── auth/            # HMAC Bearer tokens, scrypt passwords, anon -> account upgrade
│   │       ├── ai/              # Provider registry, fallback chain, circuit breaker & sharp CV adapter
│   │       ├── jobs/            # Async job state machine, 24h idempotency, quota reserve/refund
│   │       ├── store/           # Persistent JSON/memory DataStore (references/state only — never pixels)
│   │       ├── storage/         # Signed-URL ObjectStorage (anon/ & acct/ key prefixes)
│   │       └── lifecycle/       # Periodic TTL sweeper & instant deletion with lifecycle_audit
│   ├── tests/api.test.ts        # End-to-end Vitest integration suite
│   └── Dockerfile               # Multi-stage production Node 22 container
├── frontend/                    # Preact + Vite + native Canvas-2D studio client
│   ├── src/
│   │   ├── engine/              # Layer 2a: Framework-free Document model, pure ops, checkpointed undo/redo
│   │   ├── processing/          # Layer 2b: 2048px preprocessor, Canvas-2D compositor, preset exporter
│   │   ├── services/            # Layer 1: D6 API client, XHR byte uploader, recovery store, Failure Router
│   │   ├── styles/tokens.css    # D13 three-strata design tokens (zero webfont bytes)
│   │   ├── ui/                  # Layer 3: CanvasStage, InspectorPanel, accessible Dialogs, Icons
│   │   └── app.tsx              # Top-level studio shell, session lifecycle & keyboard shortcuts
│   └── tests/engine.test.ts     # Engine determinism, undo/redo & Failure Router unit tests
├── docs/                        # Product brief, architecture blueprints (D0–D17) & living docs (L1–L4)
├── .github/workflows/ci.yml     # CI typecheck, tests, build & D5 200 KB bundle budget gate
├── .env.example                 # Environment variable template
└── package.json                 # Root orchestration scripts
```

---

## Quick Start

**Prerequisites:** Node.js 22+ and npm 10+.

```bash
# 1. Install dependencies for both backend and frontend
npm run install:all

# 2. (Optional) Copy environment template
cp .env.example .env

# 3. Start the backend API (port 3000) and frontend dev server (port 5173)
npm run dev:backend
# In another terminal:
npm run dev:frontend
```

Open `http://localhost:5173` in your browser. Vite automatically proxies `/v1/*`, `/storage/*`, and `/health` to the backend at `127.0.0.1:3000`.

---

## Verification & Scripts

Run from the repository root:

```bash
npm run typecheck   # Strict TypeScript check on backend & frontend
npm run test        # Vitest suites for backend API & frontend engine
npm run build       # Production builds for both packages
npm run check       # Runs typecheck + test + build together
```

---

## Configuration

See `.env.example` for all supported variables:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Backend HTTP listening port |
| `HOST` | `0.0.0.0` | Backend bind address |
| `DATA_DIR` | `.data` | Local state & object storage directory |
| `APP_SECRET` | *(dev default)* | HMAC secret; required and unique in production |
| `OPS_ADMIN_KEY` | *(unset)* | Required in production; protects the ops dashboard and quota-cap changes |
| `CAP_ANONYMOUS_PER_DAY` | `5` | Anonymous daily AI edit cap (midnight IST reset) |
| `CAP_ACCOUNT_PER_DAY` | `20` | Free account daily AI edit cap (runtime-tunable via `PATCH /v1/config/caps`) |
| `HF_API_TOKEN` | *(optional)* | Optional Hugging Face Inference token for external cutout model |
| `HF_CUTOUT_MODEL` | `briaai/RMBG-1.4` | Hugging Face cutout model ID when `HF_API_TOKEN` is configured |
| `REMOVEBG_API_KEY` | *(optional)* | Optional Remove.bg API key (falls back to built-in `sharp` CV engine automatically) |

### Docker Compose (Production Stack)

Launch both the Nginx-served frontend and Hono backend together:

```bash
cp .env.example .env
# Set unique APP_SECRET and OPS_ADMIN_KEY values (at least 32 characters each)
docker compose up --build
```

The production app will be available on `http://localhost:8080` (configurable via `WEB_PORT`).

---

## API Overview (`/v1`)

All endpoints return a `requestId` and an in-band `quota` snapshot (with midnight IST reset metadata). Errors follow the closed 13-code catalog defined in `docs/architecture/D6-api-contracts.md`.

- `POST /v1/sessions/anonymous` · `POST /v1/sessions/account` · `GET /v1/sessions/current`
- `POST /v1/uploads` · `PUT /storage/put/:token` · `GET /storage/get/:token`
- `POST /v1/jobs` · `GET /v1/jobs/:jobId` · `POST /v1/jobs/:jobId/cancel`
- `POST /v1/projects` · `GET /v1/projects` · `GET /v1/projects/:projectId` · `DELETE /v1/projects/:projectId`
- `DELETE /v1/sessions/current/content` · `DELETE /v1/accounts/current`
- `GET /v1/quota` · `PATCH /v1/config/caps` · `GET /health`

---

## Architecture Documentation

Full product, architectural, operational, and design-system specifications live in [`docs/`](./docs/), starting with [`docs/01-product-brief.md`](./docs/01-product-brief.md) and [`docs/02-architecture-plan.md`](./docs/02-architecture-plan.md).

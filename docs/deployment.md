# EditFree Production Deployment & Operations Runbook

EditFree ships ready to run on **Docker Compose**, **Fly.io** (recommended for Mumbai `bom` latency), or **Render**.

---

## 1. Environment Checklist

Set these secrets before going live (never commit `.env`):

```bash
APP_SECRET="<64-char-random-hex>"          # Required: signs Bearer tokens & storage URLs
OPS_ADMIN_KEY="<32-char-random-hex>"       # Protects ops dashboard and cap changes
CAP_ANONYMOUS_PER_DAY=5                    # Tunable live via PATCH /v1/config/caps
CAP_ACCOUNT_PER_DAY=20
REFERRAL_BONUS_REFERRER=3                  # Bonus edits unlocked when an invited friend runs 1st edit
REFERRAL_BONUS_INVITEE=2                   # Welcome bonus edits for referred visitor
REFERRAL_BONUS_MAX_PER_DAY=6               # Hard daily bonus ceiling to protect AI margin
```

### Optional Higher-Quality AI Provider Keys
EditFree works out of the box at **$0** using `editfree-local-cv` (`sharp`). To upgrade cutout fidelity with zero code changes, set either key — the fallback chain automatically tries configured external providers first and falls back cleanly on timeout/errors, with SHA-256 content-addressed caching preventing repeat spend:

```bash
REMOVEBG_API_KEY=""          # Commercial cutout quality (tried first if set)
HF_API_TOKEN=""              # Hugging Face Inference (briaai/RMBG-1.4, low-cost open model)
```

---

## 2. Deployment Options

### Option A — Single VPS / Docker Compose
```bash
cp .env.example .env
# Edit APP_SECRET and OPS_ADMIN_KEY
docker compose up -d --build
```
Place Caddy or Cloudflare in front of port `8080` for automatic TLS.

### Option B — Fly.io (Mumbai `bom` Region)
```bash
fly launch --copy-config --no-deploy
fly secrets set APP_SECRET="$(openssl rand -hex 32)" OPS_ADMIN_KEY="$(openssl rand -hex 24)"
fly deploy
```
Deploy `frontend/` to Cloudflare Pages or Vercel with `/v1/*` and `/storage/*` proxied to `https://editfree-api.fly.dev`.

### Option C — Render Blueprint
Connect this GitHub repository in Render → **New Blueprint Instance** → it reads `render.yaml` automatically.

---

## 3. Live Monitoring & Cost Controls

Query the protected Founder/Ops dashboard anytime:

```bash
curl -s https://your-domain/v1/ops/dashboard -H "x-ops-key: $OPS_ADMIN_KEY" | jq
```

Returns real-time:
- **Users**: anonymous vs account count, conversion rate, active saved projects
- **AI**: total jobs, success rate, p50/p95 latency, USD cost per edit, SHA-256 cache hit rate, provider breakdown
- **Growth**: referral conversions & viral K-proxy
- **Privacy**: lifecycle deletion audit entries

Adjust daily AI caps without redeploying during traffic spikes (requires `x-ops-key`):

```bash
curl -X PATCH https://your-domain/v1/config/caps \
  -H "x-ops-key: $OPS_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{"anonymousPerDay": 4, "accountPerDay": 15}'
```

---

## 4. Storage and Multi-Instance Limits

- The current JSON store and object storage are single-instance implementations. Keep their persistent data volume attached to the same instance; do not scale the API horizontally.
- Configured Cloudflare R2 / S3 is currently a synchronous-checked mirror of local object storage, not a read failover or multi-instance primary. The API reports failed remote writes/deletes rather than silently treating them as successful. Keep a persistent local volume and configure bucket lifecycle rules matching `anon/` and `acct/`; do not rely on the bucket alone for restore.
- PostgreSQL and direct client-side S3/R2 URLs are not wired into the runtime. The SQL schema and SigV4 presigner are not, by themselves, a multi-instance deployment.


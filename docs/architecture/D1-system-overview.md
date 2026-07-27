# D1 — System Architecture

> **The master design of EditFree.** This document names the system's components, draws their boundaries, defines how one edit flows end to end, and locks the replaceability seams that make the $0 constraint survivable and the suite future an addition instead of a rewrite. Every other Phase 1–3 document plugs into the model defined here.

| Field | Value |
|---|---|
| **Document ID** | D1 |
| **Title** | System Architecture |
| **Type** | Foundation (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 1 — Foundation |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [Architecture Plan v2.0](../02-architecture-plan.md) · [D0 Documentation Standards](D0-documentation-standards.md) · [L1 Engineering Principles](../living/L1-engineering-principles.md) · [D15 Competitor Research](D15-competitor-research.md) |
| **Downstream** | D2 (chooses vendors for these components) · D3 (AI pipeline detail) · D4 (data & lifecycle detail) · D5 (budgets for these paths) · D6 (API contracts) · D7 (client detail) · D8 (auth & limits detail) · D9 (security boundaries) · D10 (observability points) · D11 (deployment topology) · D12 (build sequencing) |
| **Last updated** | 2026-07-19 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Architecture philosophy](#3-architecture-philosophy)
4. [System context](#4-system-context)
5. [High-level architecture](#5-high-level-architecture)
6. [Major subsystems](#6-major-subsystems)
7. [Service boundaries and module rules](#7-service-boundaries-and-module-rules)
8. [Client–server responsibility split](#8-clientserver-responsibility-split)
9. [Data flow: the hero journey end to end](#9-data-flow-the-hero-journey-end-to-end)
10. [Data flow philosophy](#10-data-flow-philosophy)
11. [AI provider abstraction](#11-ai-provider-abstraction)
12. [Storage strategy](#12-storage-strategy)
13. [Auth, identity and limits placement](#13-auth-identity-and-limits-placement)
14. [Security boundaries](#14-security-boundaries)
15. [Privacy boundaries](#15-privacy-boundaries)
16. [Performance-first architecture](#16-performance-first-architecture)
17. [Scalability approach](#17-scalability-approach)
18. [Cost-aware architecture](#18-cost-aware-architecture)
19. [Failure domains and failure-mode table](#19-failure-domains-and-failure-mode-table)
20. [Subsystem replaceability matrix](#20-subsystem-replaceability-matrix)
21. [Future module expansion](#21-future-module-expansion)
22. [Glossary (canonical terms)](#22-glossary-canonical-terms)
23. [Decisions summary and downstream consumption](#23-decisions-summary-and-downstream-consumption)
24. [Approval record](#24-approval-record)
25. [Changelog](#25-changelog)

---

## 1. Purpose

This document is EditFree's master architecture: the one mental model every other document, every ADR, and every line of code plugs into. It answers, at system level:

- **What are the parts?** The named subsystems, each with one responsibility (§6).
- **Where are the lines?** Boundaries between modules, between client and cloud, between us and vendors (§7, §8, §14, §15).
- **How does an edit move?** The hero journey — upload → AI cutout → refine → export — traced end to end with its failure paths (§9, §19).
- **How do we stay free, fast, and swappable?** The architectural expression of the $0 constraint (§18), the performance identity (§16), and the replaceability mandate (§20).
- **How does this become a suite without a rewrite?** The expansion seams (§21).

D1 deliberately stops above vendor names: it defines *what each component must do and what interface it sits behind*; D2 selects *who provides it* via ADRs. This ordering keeps the architecture stable while vendors change — which, under free-tier economics, they will (L1 §8).

> **Why this matters:** Google's design-doc culture exists to expose structural flaws while they cost paper, not rebuilds. For a two-person team, D1 is also the shared map that keeps dozens of future sessions coherent: when any question of "where does X belong?" arises, this document answers it or gets amended (D0 §21).

## 2. Scope

**In scope.** The MVP system as defined by Brief §6 — anonymous-first editing, AI cutout & object removal, AI auto-enhance, basic local edits, platform-sized export, optional sign-up with 7-day history, share prompt — plus the structural seams that the suite future (Brief §13) and the replaceability mandate (Architecture Plan refinement 15) require *now*.

**Out of scope.** Vendor selection (D2); wire-level API shapes (D6); component-level client design (D7); schema-level data design (D4); pipeline internals (D3); anything on the Architecture Plan's anti-goals list (microservices, multi-region, video, public API productization, training infrastructure) — per L1 §29 AP1/AP3, these are refused, not deferred designs.

**Binding force.** Once approved, D1's component names (§22), boundaries (§7), and replaceability seams (§20) bind all downstream documents. A downstream document that needs a different boundary amends D1 first (D0 §21) — boundaries drift by decision, never by accretion.

## 3. Architecture philosophy

Five commitments, each traceable to the constitution, shape every structural choice in this document:

1. **One deployable, many modules.** EditFree is a *modular monolith*: strict internal module boundaries (L1 §9), one deployed backend service plus one static client. **Why:** a two-person team gets modularity's changeability without distributed-systems failure modes (L1 §29 AP1). **Alternative considered:** service-per-subsystem — rejected as complexity without a driver at our scale (L1 §5 S3). **Trade-off accepted:** a single backend failure domain (§19 mitigates by design); a future extraction cost *if* scale ever demands it (§17 keeps that path open). **Justified by:** L1 §5, §9, §15 SC5. **Consumed by:** D2 (runtime ADRs), D7, D11, D12.
2. **The client is a thin, fast shell; the cloud is the muscle.** Heavy AI compute lives server-side; the client carries only what makes editing feel instant (Brief §1). **Why:** our target device cannot compute AI locally (D15 §19: Photopea's ceiling proves it), and our identity is load-in-seconds (D15 §16's bar). **Alternative:** client-side AI (WASM models) — rejected for MVP: model weights would demolish D5's byte budget and low-end CPUs can't run them acceptably (L1 §6 PF2; D15 §9 Q3). **Trade-off:** network dependence — accepted and mitigated by the local-ops split (§8) and resilience duties (L1 §12 PE4; D15 L-7). **Justified by:** Brief §1/§4, L1 §6, §12; D15 L-1. **Consumed by:** D5, D7.
3. **Async by default for anything slow.** Every operation that can exceed a perceptual beat (~1s) — AI jobs above all — is an asynchronous job with observable state, never a hanging request. **Why:** free-tier inference has variable latency and cold starts (L1 §18 AI3); hanging requests turn provider jitter into user-facing freezes and timeout cascades. **Alternative:** synchronous inference calls — rejected: they couple our availability to the slowest provider moment (L1 §14 RE2). **Trade-off:** job-state machinery (queue, status, polling) is more moving parts than a blocking call — accepted as the price of honest progress UX and retryability (L1 §19 EH5). **Justified by:** L1 §14, §18, §19; D0 §44's async precedent. **Consumed by:** D3 (job model), D6 (async contract), D7 (progress UX).
4. **Every external dependency sits behind a seam we own.** AI providers, storage, database, auth, queue — all consumed through interfaces defined by *our* needs (L1 §10 RC2), adapted per vendor. **Why:** survival — free tiers die, and the exit must be a config flip plus an adapter, not a rewrite (L1 §8; D15 §5's free-tier squeeze). **Alternative:** direct vendor SDK usage in product code — rejected as lock-in wearing convenience's clothes (L1 §29 AP5). **Trade-off:** thin adapter layers to maintain — the insurance premium, priced consciously (L1 §8). **Justified by:** L1 §8, §10; Architecture Plan refinement 15. **Consumed by:** D2 (every ADR's exit path), D3, §20's matrix.
5. **Boundaries are where promises are enforced.** Validation, auth, caps, privacy TTLs, and telemetry hygiene all live at named boundaries (§14, §15), not scattered through interiors. **Why:** promises enforced at seams are auditable and testable (L1 §7 PR2, §17 SB1); promises enforced "everywhere" are enforced nowhere. **Alternative:** defense-in-depth at every layer — rejected at MVP scale as duplication that drifts (L1 §5); interiors trust boundaries and are kept small enough to audit. **Trade-off:** boundary code is load-bearing and must be excellent — accepted; D16 tests boundaries hardest. **Justified by:** L1 §7, §17, §19 EH5. **Consumed by:** D4, D8, D9, D16.

## 4. System context

The context diagram places EditFree in its world: who touches it, and what it touches. Everything EditFree depends on externally is a *replaceable vendor* behind a seam (§20); everything that touches EditFree arrives through exactly two doors — the web client or (internally) the job workers.

```mermaid
graph TB
    subgraph Users
        C1["Anonymous creator<br/>(browser, low-end device)"]
        C2["Signed-in creator<br/>(browser)"]
    end

    subgraph EditFree["EditFree (our system)"]
        WEB["Web Client<br/>(static, CDN-served)"]
        API["API + Workers<br/>(modular monolith)"]
    end

    subgraph Vendors["External services (all behind seams, chosen in D2)"]
        AI1["AI inference provider A"]
        AI2["AI inference provider B (fallback)"]
        ST["Object storage (S3-compatible)"]
        DB["Database (SQL)"]
        AUTH["Auth provider"]
        OBS["Telemetry / analytics"]
    end

    C1 -->|HTTPS| WEB
    C2 -->|HTTPS| WEB
    WEB -->|"API contract (D6)"| API
    API -->|"provider seam (D3)"| AI1
    API -.->|fallback| AI2
    API -->|"storage seam"| ST
    WEB -->|"pre-signed upload/download only"| ST
    API -->|"data seam"| DB
    API -->|"auth seam (D8)"| AUTH
    API -->|"events (no user content)"| OBS
    WEB -->|"events (no user content)"| OBS
```

*Caption: EditFree's context. Two user classes, two owned components, six vendor seams. The client touches storage only via pre-signed URLs issued by the API (§9, §14); it never holds vendor credentials. Deliberately omitted: the future paid tier's payment provider (post-MVP; enters as another seam) and CDN detail (D11's concern).*

**Context decisions.** *Why two user classes only:* Brief §6's ladder (anonymous → free account) is the entire MVP identity model; teams/roles are suite-era concerns kept out per L1 §29 AP3 — the auth seam (§13) is where they'll later attach. *Why the client talks to storage directly (pre-signed):* image bytes are the heaviest traffic we have; routing them through the API would double bandwidth costs and add a hop of latency on India's networks (L1 §16 CO4, §6 PF6) — the trade-off (pre-signed URL machinery, a validation step on ingest) is accepted and specified in §9/§14. *Alternative rejected:* proxying all bytes through the API for "control" — control is retained via signed, scoped, expiring URLs at lower cost. **Consumed by:** D3, D4, D6, D9.

## 5. High-level architecture

The container view — every box here is a deployable or a vendor service; every arrow is a contract someone owns:

```mermaid
graph LR
    subgraph Browser["Creator's browser"]
        UI["Editor UI<br/>(D13 components)"]
        ENG["Local edit engine<br/>(crop/rotate/adjust — D7)"]
        STATE["Session state & recovery<br/>(D7)"]
    end

    subgraph Edge["CDN edge (D11)"]
        STATIC["Static client bundle<br/>(D5-budgeted)"]
    end

    subgraph Backend["Backend service (one deployable, modular — §3.1)"]
        GATE["API Gateway module<br/>(validation, auth, caps — D6/D8)"]
        JOBS["Job Orchestrator module<br/>(queue, states, retries — D3)"]
        AIPIPE["AI Pipeline module<br/>(provider adapters, fallback — D3)"]
        LIFE["Data Lifecycle module<br/>(TTL sweeps, deletion — D4)"]
        USAGE["Usage & Limits module<br/>(counters, config — D8)"]
    end

    subgraph External["Vendor services (D2 ADRs)"]
        Q[("Queue")]
        S3[("Object storage")]
        SQL[("Database")]
        AIP["AI providers (N)"]
        AUTHV["Auth provider"]
    end

    UI --> ENG
    UI --> STATE
    Browser -->|first load| STATIC
    UI -->|"REST + job polling (D6)"| GATE
    GATE --> USAGE
    GATE --> JOBS
    JOBS --> Q
    Q --> AIPIPE
    AIPIPE --> AIP
    AIPIPE --> S3
    UI -->|pre-signed PUT/GET| S3
    GATE --> SQL
    USAGE --> SQL
    LIFE --> S3
    LIFE --> SQL
    GATE --> AUTHV
```

*Caption: the full system. One static client, one backend deployable containing five modules, five vendor classes. The queue decouples request-time from AI-time (§3.3); the lifecycle module makes privacy mechanical (§15).*

**Shape decisions.** *Why a gateway module rather than per-module endpoints:* one door means validation, auth, cap checks, and error shaping happen exactly once (§3.5), and D6's contract has one implementation home. *Why the queue is a first-class box:* it is the async backbone (§3.3) and a replaceability seam (§20) — workers consume *our* queue interface, whatever implements it (L1 §10's queue example). *Why lifecycle is its own module and not "part of storage":* deletion is a product promise with its own logic, schedule, and tests (L1 §7 PR2); burying it in storage plumbing is how deletion promises rot (D15 §18: nobody markets deletion because nobody engineers it first-class). *Trade-offs:* five modules is more structure than a weekend MVP needs — accepted as the minimum set that keeps suite expansion additive (§21) and responsibilities singular (§6). **Consumed by:** D2 (one ADR per vendor class), D3, D4, D6, D7, D8, D11.

## 6. Major subsystems

Seven subsystems — the five backend modules plus the two client-side and cross-cutting ones. Each has one responsibility, named owners downstream, and its replaceability class (detailed in §20). These names are canonical (§22; L1 §30's naming rules — D0 N3).

| # | Subsystem | Single responsibility | Detailed in | Replaceability class |
|---|---|---|---|---|
| S1 | **Web Client** | Deliver the editing experience within D5 budgets on reference devices; hold session work safely (recovery per L1 §14 RE1) | D7, D13 | Internal (framework swap = planned migration) |
| S2 | **API Gateway** | Single entry: validate everything (D9), resolve identity (D8), enforce caps (D8), shape errors (D6), route to modules | D6, D8, D9 | Internal |
| S3 | **Job Orchestrator** | Own async job lifecycle: states, idempotency, bounded retries, dead-lettering (L1 §14 RE5) | D3, D6 | Internal, queue vendor swappable |
| S4 | **AI Pipeline** | Execute AI operations through provider adapters with fallback chains and benchmark hooks | D3, D16 | **Vendor-swappable by design** (the founding seam) |
| S5 | **Storage Lifecycle** | Own every stored byte's journey: ingest validation handoff, TTLs, deletion sweeps, provenance | D4 | Vendor-swappable (S3 API standard) |
| S6 | **Usage & Limits** | Count consumption per identity; enforce 5/20 caps; expose runtime-tunable config (Brief §7) | D8, D4 | Internal |
| S7 | **Auth & Identity** | Resolve who is asking (anonymous token or account); own the anonymous→account upgrade preserving work | D8 | Vendor-swappable (auth provider behind session seam) |

**Subsystem decisions.** *Why exactly these seven:* they are the founder's mandated replaceable-subsystem list (Architecture Plan refinement 15) mapped onto Brief §6's feature set — every MVP feature lands in exactly one owner, and no subsystem exists without an MVP feature needing it (L1 §5 S2's rule; the Architecture Plan's D1 risk mitigation). *Alternative considered:* merging Usage & Limits into the Gateway — rejected because caps are the business model (Brief §7) with their own data, config, and abuse concerns (D8), deserving an owned, testable home; the gateway *calls* it (§7's rules). *Why "future plugins" from the founder's list isn't a subsystem here:* it is a *seam requirement* on S1/S4 (§21), not a buildable component today — building it now would violate L1 §29 AP3. *Trade-off:* singular responsibilities mean more inter-module calls than a tangle would have — accepted; the calls are the documentation (L1 §9 MA2). **Consumed by:** every Phase 1–2 document; D12 sequences their build order.

## 7. Service boundaries and module rules

The boundaries that make the modular monolith *modular* in fact, not in aspiration. These rules bind all implementation and are review-checkable (L1 §30):

- **B1 — Interface-only communication.** Modules call each other through their declared interfaces only; no reaching into another module's tables, buckets, or internals (L1 §9 MA2). The interfaces are few and named: Gateway→{Usage, Jobs, Auth-seam}; Jobs→Queue-seam; AI Pipeline→{Provider-seam, Storage-seam}; Lifecycle→{Storage-seam, DB-seam}.
- **B2 — Each module owns its data.** One writer per table/bucket-prefix (L1 §9 MA3): Usage owns counters; Jobs owns job records; Lifecycle owns object metadata and TTL state; Auth owns identity records. Cross-module reads happen through interfaces, not JOINs across ownership lines. **Why:** ownership lines are what make future extraction (§17) and vendor swaps (§20) tractable; shared tables are invisible coupling. **Trade-off:** occasional data duplication or an extra call where a JOIN would be convenient — accepted (L1 §9's discipline cost).
- **B3 — The client is outside all boundaries.** It consumes only the D6 contract (L1 §11 AF2 — no private backdoors) plus pre-signed storage URLs. Nothing server-side trusts anything client-sent beyond what the Gateway validated (§14).
- **B4 — Vendor seams are module-internal.** Only the AI Pipeline knows provider APIs; only the Storage seam knows the storage vendor; only Auth & Identity knows the auth provider's shape. A vendor name appearing outside its seam module is a review-blocking defect (L1 §8 V1).
- **B5 — Cross-cutting concerns have single homes.** Error shaping: Gateway (D6's catalog). Telemetry emission: each module emits, but event *schema* is owned by D10 and privacy-checked once (§15). Config: Usage & Limits owns cap values; D11 owns environment config. Nothing cross-cutting is implemented twice (L1 §21 MT3).

**Why these rules exist:** boundary drift is the death-by-a-thousand-commits failure mode of monoliths — each rule converts an invisible erosion into a visible, reviewable violation. **Alternative considered:** enforcement by convention alone — rejected; conventions without named rules don't survive memoryless sessions (L1 §21's premise). **Consumed by:** D7 (client-side mirror of B1/B3), D16 (boundary tests), D12 (definition of done includes B-rule compliance).

## 8. Client–server responsibility split

The founding split (Brief §1) made precise. The rule that decides every future case: **an operation runs locally when the reference device can do it inside D5's interaction budget *and* shipping its code fits the byte budget; it runs in the cloud when it needs AI-class compute, secrets, shared state, or enforcement.** Enforcement *always* runs server-side (caps, validation, auth — nothing the client says about limits is trusted, §14).

| Concern | Client (browser) | Server (backend) | Rationale |
|---|---|---|---|
| Crop, rotate, resize, brightness/contrast/saturation | **Owns** — instant, offline-capable, zero quota | — | Sub-second on reference hardware; zero round-trip (L1 §6 PF6); zero cost (L1 §16 CO4); why basic edits are unlimited (Brief §7) |
| AI cutout, object removal, auto-enhance | Requests, renders result, previews | **Owns** — via Job Orchestrator + AI Pipeline | AI-class compute; quota enforcement; provider secrets (§3.2) |
| Edit history / undo-redo | **Owns** (session state, D7's model) | — | Latency-critical; private to session; survives via recovery design (L1 §14 RE1) |
| Export rendering (compositing + platform sizing) | **Owns for MVP** — canvas-rendered from original + mask | Fallback path if measurement demands (D7 decides on evidence) | Local export avoids a full round-trip on our slowest links (D15 L-7); the original + cutout mask are already client-side. *Assumption (D0 §36): reference devices composite a 12 MP export acceptably — validated in D7's spike; the server fallback is the designed escape if it fails (L1 §12 PE2's shape)* |
| Upload preprocessing (downscale-if-oversized, format normalization) | **Owns** | Re-validates | Smaller uploads = faster + cheaper on Indian 4G (L1 §16 CO4); server re-validation because client claims are untrusted (§14) |
| Identity, caps, counters | Displays honestly (D15 O-3's limit UI) | **Owns** | Enforcement server-side or the business model is fiction (L1 §17 SB6) |
| Session work persistence | **Owns** (local recovery) | 7-day project history for signed-in (Lifecycle) | Brief §10's ladder; local-first keeps anonymous work safe without server storage |

**Why this split and not thinner/fatter clients:** a thinner client (server-renders everything) fails the instant-feel identity and doubles round-trips on jittery links (D15 §19); a fatter client (local AI) fails byte budgets and reference CPUs (§3.2). This is the L1 §12 progressive-enhancement shape: the local baseline always works; cloud adds the magic. **Trade-offs accepted:** duplicated validation logic (client for UX, server for truth — L1 §17 SB1); the export-path assumption above, honestly labeled and spike-gated. **Consumed by:** D7 (implements the client side and the local-vs-cloud matrix in full), D5 (budgets both sides' paths), D6 (contracts for every cloud-side row), D3 (the AI rows' pipeline).

## 9. Data flow: the hero journey end to end

The defining flow — anonymous creator, first visit, thumbnail cutout — traced through every seam. This sequence is the product (Brief §3); D5 budgets each numbered hop; §19 catalogs each hop's failure.

```mermaid
sequenceDiagram
    actor U as Creator (low-end device)
    participant W as Web Client
    participant G as API Gateway
    participant UL as Usage & Limits
    participant J as Job Orchestrator
    participant P as AI Pipeline
    participant S as Object Storage
    participant A as AI Provider (via seam)

    U->>W: Opens EditFree (CDN load, D5 budget)
    W->>U: Editor interactive; upload surface front and center (D15 §20)
    U->>W: Drops photo
    W->>W: Preprocess (downscale if oversized, §8)
    W->>G: Request upload slot + cutout job
    G->>G: Validate request (D9); resolve anonymous identity (D8)
    G->>UL: Check cap (5/day anon)
    UL-->>G: OK (4 remaining) — quota surfaced in response (D15 O-3)
    G->>W: Pre-signed PUT URL + job accepted (idempotency key, D6)
    W->>S: PUT image (direct, §4)
    W->>G: Confirm upload → job queued
    G->>J: Enqueue cutout job
    J->>P: Dispatch (worker pulls)
    P->>S: GET image
    P->>A: Inference (provider A; fallback chain armed, D3)
    A-->>P: Mask/result
    P->>S: PUT result
    P-->>J: Job succeeded
    W->>G: Poll job status (D6 pattern)
    G-->>W: Done + pre-signed GET
    W->>S: GET result
    W->>U: Cutout rendered on canvas (magic moment)
    U->>W: Refines locally (crop, adjust — zero round-trips, §8)
    U->>W: Export → platform preset (local composite, §8)
    W->>U: File saved + share prompt (Brief §11)
    Note over S: Lifecycle module: anonymous objects TTL-deleted within hours (§15)
```

*Caption: the hero journey. Cloud hops are front-loaded into one async job; everything after the magic moment is local and instant. The user's quota position is visible from the first response onward.*

**Flow decisions.** *Why upload-then-job rather than upload-inside-job:* separating the byte path (direct to storage) from the control path (through the API) keeps the API light and the bytes cheap (§4's decision) while the idempotency key ties them (D6). *Why polling rather than push for MVP:* polling is boring, proxy-friendly, and resilient on jittery links (L1 §5 S1; D15 L-7); push channels are an enhancement candidate later (L1 §12 PE2), not a baseline dependency. *Trade-off:* polling adds small latency and request overhead — accepted; D3/D5 tune the interval. **Consumed by:** D3 (job internals), D5 (per-hop budgets), D6 (every arrow touching G), D7 (client-side states), D13 (the UX of each wait).

## 10. Data flow philosophy

Rules governing *all* data movement, beyond the hero flow:

- **DF1 — Bytes take the shortest paid-for path.** Image bytes flow client↔storage directly (pre-signed); only control metadata flows through the API. **Why:** bandwidth is a real free-tier cost (L1 §16) and a real latency cost on Indian 4G (D15 L-7). **Consumed by:** D5's budgets, D11's egress monitoring.
- **DF2 — Metadata is small, structured, and canonical.** Job records, counters, and project metadata live in the database as the single source of truth (D0 P5 applied to runtime data); the client caches for display, never authoritatively.
- **DF3 — Nothing flows that isn't needed.** Data minimization at the flow level (L1 §7 PR1): the AI provider receives the image and the operation — never identity, never usage history; telemetry receives events — never content (§15).
- **DF4 — Every flow has a TTL story.** Any data at rest names its deletion clock at design time (§15's table); flows that would create untracked persistence are design defects (L1 §7 PR2).
- **DF5 — Flows are idempotent at the edges.** Retries happen (L1 §14 RE5): uploads, job submissions, and exports carry idempotency keys so a retry never double-charges quota or duplicates work (D6's contract).

**Alternative considered:** event-sourced flows (append-only event log as truth) — rejected for MVP as machinery without a driver (L1 §5); the job-state model (D3) provides the needed auditability at a fraction of the complexity. **Trade-off:** some replay/debug convenience forgone — accepted; D10's telemetry covers the diagnostic need.

## 11. AI provider abstraction

The founding seam (§3.4), summarized here as architecture; D3 owns the full design.

**The seam's shape (architectural contract):**

- Product code speaks *operations*: `removeBackground(image) → mask`, `enhance(image) → image`, `eraseObject(image, region) → image`. Operations are our vocabulary (L1 §10 RC2), defined by what Brief §6 needs — never a provider's endpoint shapes.
- One adapter per provider translates operation ↔ vendor API. Adapters are thin, dumb, and disposable (L1 §10 RC4).
- **Selection is configuration:** an ordered provider chain per operation, runtime-tunable (L1 §8 V6), with health/quota state feeding selection (D3's fallback logic; D10's burn telemetry).
- **Quality is gatekept by benchmark, not reputation:** no provider enters or changes position in the chain without a benchmark-suite run (L1 §18 AI2; D16); the suite is the swap-safety net (L1 §10 RC3).
- **Privacy gate at the seam:** provider terms verified against the never-train/no-retention rules before an adapter is written (L1 §18 AI4, §7 PR3); the checklist lives in D3, the verification in each D2 provider ADR.

**Why this exists (restated as the load-bearing decision it is):** the $0 constraint makes provider mobility existential (D15 §21: the frontier is rentable and providers leapfrog quarterly); the seam converts provider chaos into a config concern. **Alternatives considered:** direct integration (rejected: AP5), multi-provider *without* a benchmark gate (rejected: swaps become gambling — L1 §10 RC3), training our own model (rejected: AC-9, AP3, budget). **Trade-offs accepted:** adapter maintenance; capability flattening at the seam (we expose our operations, not every provider trick); benchmark upkeep as permanent overhead (L1 §18's accepted costs). **Consumed by:** D2 (provider ADRs), D3 (full pipeline), D10 (per-provider cost/burn), D16 (benchmark harness).

## 12. Storage strategy

Three storage classes, each with one owner, one access pattern, and one deletion clock:

| Class | Contents | Owner | Access | Deletion clock (§15) |
|---|---|---|---|---|
| **Working objects** | Uploaded originals, AI results, export intermediates | Storage Lifecycle (S5) | Pre-signed URLs (client), seam calls (pipeline) | Anonymous: TTL hours-scale; signed-in: tied to project window |
| **Project history** | Signed-in users' last ~5 projects (composition state + object refs) | Storage Lifecycle + DB | Via API only | 7 days rolling, then sweep (Brief §10) |
| **System data** | Job records, counters, identities, config | Owning modules (B2) | Module interfaces | Operational retention only; no content ever (D4 inventories) |

**Strategy decisions.** *Why object storage + SQL and nothing else:* every MVP need maps onto these two well-understood primitives (L1 §5 S1); caches, search engines, and document stores are all machinery without a measured driver (L1 §15 SC5). *Why S3-compatibility is a requirement, not a preference:* it is the de-facto standard that makes the storage vendor swappable (L1 §26 OS1; D0 §44's worked precedent) — D2 selects the vendor inside this constraint. *Why TTL enforcement lives in the platform where possible, with our sweep as backstop:* platform lifecycle rules survive our bugs; our Lifecycle module sweeps what rules can't express (the 7-day/~5-project window) and audits both (L1 §7 PR2's mechanical-truth rule). *Alternative considered:* database-blob storage — rejected on cost and fit (D0 §44's Option B analysis holds). *Trade-offs:* pre-signed URL machinery and egress monitoring (accepted, §4); eventual-consistency wrinkles at the storage seam handled by the job model's states rather than hidden (L1 §14 RE2). **Consumed by:** D4 (schema + lifecycle detail), D2 (storage + DB ADRs), D9 (URL scoping rules), D10 (storage/egress burn).

## 13. Auth, identity and limits placement

Where identity lives so that caps are real and sign-up stays optional (Brief §6):

- **Anonymous-first identity:** every visitor gets a lightweight anonymous identity (device-scoped token, D8's mechanics) — enough to count caps (5/day) and own session work, zero friction at the door (D15 §20's convention: instant access is trained behavior; Photopea proves it builds trust).
- **The upgrade preserves everything:** anonymous → account is an identity *link*, not a restart — session work and remaining quota carry over (Brief §6; D8 designs the flow). **Why:** the sign-up moment is our conversion moment (D15 O-2/O-3); losing work at sign-up would be conversion arson.
- **Enforcement placement:** identity resolution and cap checks happen at the Gateway on every counted operation (§7 B5); counters live in Usage & Limits (S6) with the runtime-tunable cap config (Brief §7's mandate). The client's quota display is honest UI over server truth (§8).
- **Honesty about softness:** anonymous identity is evadable (cleared storage, incognito — D8's accepted imperfection). Architecture responds proportionally: caps bound *cost* (L1 §15 SC3), abuse defenses bound *abuse* (D8/D9), and we monitor evasion rates rather than pretend prevention (L1 §29 AP15).
- **The auth provider is a vendor behind a seam:** our session/identity interface is ours; the provider (D2's ADR) plugs into it (S7's replaceability class; L1 §8's auth example).

**Alternatives considered:** account-required editing (rejected: violates Brief §6 and the instant-magic identity — D15 §20); IP-based anonymous counting (rejected as primary: shared IPs — Indian mobile CGNAT — would cap whole neighborhoods; retained only as an abuse signal, D8). **Trade-off accepted:** device-scoped anonymity slightly undercounts multi-device users and is evadable by the motivated — bounded by design, priced into the caps. **Consumed by:** D8 (full design), D4 (identity/counter data), D6 (identity in contracts), D9 (abuse model).

## 14. Security boundaries

Four trust boundaries, each with a named guard (L1 §17 SB1; D9 details each):

| Boundary | Guard | What crosses, after what checks |
|---|---|---|
| **Internet → Client** | CSP, integrity of served bundle (D11) | The app itself; no secrets ever ship in it (L1 §17 SB3) |
| **Client → API** | Gateway: schema validation, auth resolution, cap check, rate limits (D8), error shaping (D6) | Only validated, identified, within-quota requests proceed |
| **Client → Storage** | Pre-signed URLs: single-object scope, verb-scoped (PUT xor GET), short expiry, size-bounded; content validated on ingest before any processing (D9's upload spec) | Only the exact object, the exact verb, the exact window |
| **Backend → Vendors** | Per-vendor scoped credentials (least privilege, L1 §17 SB2), held server-side only, injected per D11's config | Only each seam's minimum necessary calls |

**Boundary decisions.** *Why validation concentrates at the Gateway (one guard per door)* rather than defense-in-depth everywhere: §3.5's philosophy — auditable seams over diffuse duplication at our scale; interiors stay small and boundary tests stay hard (D16). *Why upload validation is non-negotiable before processing:* public image intake is the classic abuse door (D9's threat #1); a malformed file must die at the boundary in milliseconds, not in a worker (L1 §17's example). *Why the client is always untrusted:* anything client-side is user-modifiable; every enforcement claim it makes is decoration over server truth (§8, §13). *Trade-off:* boundary code is a concentration of risk — accepted knowingly; it gets the strictest review and the densest tests (D16's priorities). **Consumed by:** D9 (threat model over these boundaries), D6 (validation-bearing contracts), D8 (identity/rate mechanics), D11 (secrets/config).

## 15. Privacy boundaries

The Brief's promises (§10) as architecture — each promise mapped to its enforcing mechanism, per L1 §7 PR2 (*if the mechanism can't enforce it, we don't promise it*):

| Promise (user-facing) | Enforcing mechanism (architectural) | Owner |
|---|---|---|
| Anonymous photos deleted within hours | Storage TTL/lifecycle rules on working objects + Lifecycle sweep audit | S5 |
| Signed-in history: last ~5 projects, 7 days, then gone | Lifecycle sweep over project window (rules can't express it; our job does) + audit | S5 |
| Delete instantly, any time | User-triggered deletion path through API → immediate object + metadata removal | S2→S5 |
| Never used to train AI | Provider seam gate: retention/training terms verified pre-adoption (§11); no provider with training rights passes D2 | S4 + D2 ADRs |
| No content in telemetry | Event schema owned and privacy-reviewed centrally (§7 B5); no image data, filenames, or content fields exist in the schema (L1 §20 OB4) | D10's schema |

**Privacy-boundary decisions.** *Why deletion is architecture, not policy:* D15 §18's field finding — postures without mechanisms don't get marketed because they can't be defended; ours is checkable (D15 O-5's positioning depends on it). *Why the telemetry schema is the enforcement point for OB4:* schemas are reviewable once; log calls are scattered forever (§3.5's seam philosophy). *Honest limitation, named:* provider-side transient copies during inference are bounded by verified provider terms, not by our mechanisms — the public promise's wording must respect this edge (L1 §7 PR6; D4 words it). **Consumed by:** D4 (mechanisms in full, DPDP/GDPR posture), D3 (provider gate), D10 (schema), launch copy (the checkable claims).

## 16. Performance-first architecture

Where D15 L-1's bar becomes structure. The architecture's performance work divides into three theaters, each with its structural answer:

1. **First load (the identity moment).** Target class: Photopea–Remove.bg (seconds on reference hardware — D15 §16), while carrying an editor. Structural answers: static client, CDN-served (§5); aggressive code-splitting — the editor shell loads first, tool code arrives as needed (D7's loading plan); every dependency charged against D5's byte budget in CI (L1 §6 PF1/PF2; D11's gate). **Why structural, not optimizational:** load weight is architecture — Canva cannot fix theirs without ceasing to be Canva (D15 §8 Q8); we win by never gaining it.
2. **Interaction (the feel).** Local operations answer in frame-time (§8's split); async jobs never block the canvas (§3.3); progress is honest from the first hop (quota position, job states — D15 §20's gaps). Structural answers: local edit engine (S1), job polling states mapped to designed UX states (D7/D13).
3. **The AI round-trip (the magic's speed).** Upload preprocessing shrinks bytes before they travel (§8); direct-to-storage skips a hop (§4); provider selection weighs measured latency from India (D2's TS8 criterion; D3's chain); polling intervals tuned to perceived progress (D5). The India-network duty (D15 L-7) lands here: resumable uploads and retry-without-requeue are baseline, not polish (L1 §12 PE4).

**Measurement is part of the architecture:** every theater has its metric and its budget home (D5), wired into CI (D11) and production telemetry (D10) — per L1 CP4, unmeasured performance is fiction, and per L1 §29 AP12, dev-machine numbers don't count. **Trade-off accepted:** performance discipline costs features (L1 §6's accepted cost) — the D5 budget, not enthusiasm, arbitrates every addition. **Consumed by:** D5 (all numbers), D7 (client execution), D3 (round-trip execution), D13 (perceived-speed patterns).

## 17. Scalability approach

L1 §15's dual mandate (aware in shape, modest in build) as concrete structure:

- **Shape for 100×:** stateless request handling and workers (any instance count works — L1 §15 SC4); queue-decoupled processing (depth absorbs spikes); module boundaries that extract to services *if ever measured necessary* (§3.1's kept-open path); data ownership lines (B2) that shard cleanly in principle.
- **Build for 10×:** one backend deployable, single-digit worker concurrency, one database, no caching tier, no sharding, no multi-region (L1 §15 SC5; anti-goals honored). Scaling actions are config (worker count, cap values) before they are architecture.
- **The real wall is quota, and the architecture points all its instruments at it:** burn telemetry with runway alerts (D10; L1 §16 CO3), runtime-tunable caps as the emergency valve (S6; Brief §7's lever), provider chains as capacity extension (§11 — a new free tier is new capacity), queue-depth backpressure as the honest overload behavior (queues form, quality never degrades — Brief §7; L1 §29 AP11).
- **Growth's economics are pre-designed:** the free→paid ladder (Brief §7) converts a quota wall into a billing decision (L1 §15 SC6); per-edit cost telemetry (D10) prices that decision in advance.

**Alternative considered:** building for the viral spike now (multi-provider load balancing, autoscaling groups, cache layers) — rejected: complexity for users we don't have (L1 §29 AP2/AP3); the caps + queue + alerts triad *is* the spike plan at MVP scale. **Trade-off accepted:** a true viral moment means tightened caps and queues for free users — the *designed* behavior, communicated honestly (L1 §19 EH4), not an outage. **Consumed by:** D2 (quota math per vendor), D10 (the instruments), D8 (the valve), D12 (what we deliberately don't build).

## 18. Cost-aware architecture

L1 §16 (CP9) rendered structural — the architecture's five cost mechanisms:

1. **Cost avoidance by placement:** the largest cost (AI inference) is bounded by caps (S6); the second (bandwidth) by direct byte paths + client preprocessing (§8, §10 DF1); the third (storage) by deletion clocks (§15) — privacy and thrift are the same mechanism (L1 §7's benefit, realized).
2. **Cost visibility by design:** every quota-consuming path emits its burn event (D10's canonical per-edit cost); no spend is architecturally silent (L1 §16 CO7 — nothing can create a bill without crossing an instrumented seam).
3. **Cost agility by seams:** provider chains (§11) turn free-tier exhaustion from outage into failover; the storage/DB/auth seams (§20) keep every major cost line renegotiable (L1 §8's survival logic).
4. **Cost honesty in budgets:** D2's ADRs carry burn math against the 5/20 caps before adoption (L1 §16 CO1, §25 TS1); D5's budgets include cost-per-operation lines, not just milliseconds.
5. **The paid path is architecture too:** every free-tier choice is checked for a sane paid step (L1 §16 CO6) so success upgrades bills rationally instead of trapping us (D2's TS1 gate applies both directions).

**Why cost is a D1 concern at all:** on $0, cost topology *is* system topology — the byte paths, caps placement, and seam positions above are simultaneously the performance architecture and the cost architecture (L1 §16's benefit: the cheap operation is the fast one). **Trade-off accepted:** instrumentation and multi-provider plumbing effort that funded teams skip (L1 §16's honest price). **Consumed by:** D2 (burn math), D3 (per-edit model), D10 (telemetry), D8 (the caps).

## 19. Failure domains and failure-mode table

Failure is designed, not hoped away (L1 §14 RE2). Domains first, then the canonical table (D16 tests every row; D13 designs every user-visible cell):

**Failure domains** (blast-radius lines): (1) Client/session — one user's tab; recovery via local state (D7). (2) API/backend — all requests; mitigated by stateless restart + honest status. (3) Queue/workers — job processing; requests still accepted, jobs delay. (4) Per-AI-provider — one chain link; fallback absorbs (§11). (5) Storage vendor — uploads/results; the hardest domain (§12's backstop options). (6) Database — counters/jobs/identity; degraded modes below. Domains 4–6 are vendor domains — their *permanent* failures are §20's swap events; this table handles their *operational* failures.

| # | Failure | User experience (designed, D13) | System behavior | Recovery path |
|---|---|---|---|---|
| F1 | AI provider slow/cold | Progress continues honestly ("working…" with real states) | Timeout → next provider in chain (D3); job state preserved | Automatic; no quota double-charge (DF5) |
| F2 | All providers exhausted/down | "AI is busy — your image and edits are safe. Try again shortly." + retry (L1 §19's shape) | Job parked, bounded retries, dead-letter after N (D3) | Retry reuses upload; quota refunded on hard failure (D8 rule) |
| F3 | Upload dies mid-transfer (jittery 4G) | Determinate progress bar pauses → auto-resume/retry; edit state untouched | Pre-signed PUT retried/resumed (D7); idempotency key dedupes | Automatic (D15 L-7's duty) |
| F4 | Client tab crashes | Reopen → session recovery offer (work restored) | Local persistence of edit state (D7; L1 §14 RE1) | One click |
| F5 | Storage vendor unavailable | Uploads/exports fail politely; local edits continue; export queues client-side with honest message | Circuit-open on storage seam; jobs pause | Resume on recovery; swap path if permanent (§20) |
| F6 | Database unavailable | Anonymous editing continues (local); AI ops honestly paused ("temporarily unavailable") | Caps fail-closed for counted ops (cost safety > availability, L1 §16 CO7); reads degrade gracefully | Restart/failover per D11 runbook |
| F7 | Quota exhausted (user's daily cap) | The friendly limit card: count, reset time, sign-up/upgrade path (D15 O-3; not an error) | Normal enforcement (S6) | Midnight reset; upgrade |
| F8 | Quota exhausted (our provider free tier) | Nothing yet — that's the point | D10 alert fired days earlier at burn threshold; chain rebalanced or caps tightened (S6 valve) | Operational, per §17 |
| F9 | Backend deploy failure | Brief unavailability at worst | Rollback per D11 runbook; client static bundle unaffected | D11 |
| F10 | Abuse spike (scripted clients) | Legitimate users unaffected | Rate limits + bot defenses at Gateway (D8); caps bound cost ceiling | D8/D9 playbook |

**Decisions.** *Why caps fail-closed (F6) when the counter store is down:* an uncounted AI edit is unbounded spend on $0 — cost safety outranks feature availability for *counted* operations, while free local editing continues (the L1 §4 hierarchy applied: the $0 promise beats momentary convenience). *Why quota refund on hard failure (F2):* charging quota for our failure would be dishonest limits (L1 §19 EH4) — the user's cap reflects value received. **Consumed by:** D3 (F1/F2 mechanics), D7 (F3/F4), D13 (every user-visible cell), D16 (the test list), D11 (F9), D8/D9 (F7/F10).

## 20. Subsystem replaceability matrix

The founder's mandate (Architecture Plan refinement 15) as a checkable table — for each subsystem: the seam that makes it swappable, what a swap touches, and the honest cost class. Verification nets are what make each swap *safe* (L1 §10 RC3). Swap-cost classes: **Config** (flip + verify), **Adapter** (write/point adapter + verify), **Migration** (planned data/code move per L1 §28), **Rebuild** (internal; replaceability not promised).

| Subsystem | Seam (we own) | Swap touches | Cost class | Verification net |
|---|---|---|---|---|
| AI providers (S4's vendors) | Operation interface + adapters (§11) | New adapter; chain config | **Config→Adapter** (days) | Benchmark suite (D16) + D10 before/after |
| Object storage | S3-compatible API + Storage seam | Config; object copy (expand-contract, L1 §28 MG2) | **Adapter→Migration** (days) | Migration tests + lifecycle audit (D4) |
| Database | SQL + module data interfaces (B2) | Connection config; dump/restore; dialect edges | **Migration** (days–weeks) | Migration tests + counter reconciliation |
| Auth provider | Our session/identity interface (S7) | Provider adapter; token migration window | **Adapter→Migration** (days–weeks) | Auth flow tests (D16) + upgrade-path test |
| File processing (preprocess/composite libs) | Internal processing interface (D7/D3) | Library swap behind interface | **Adapter** (days) | Golden-image tests (D16) |
| Background workers/queue | Our queue interface (S3 consumes) | Queue adapter; drain-and-switch | **Adapter** (days) | Job lifecycle tests + idempotency checks |
| Future plugins (suite modules) | §21's expansion seams | Additive only | n/a (designed-for) | Per-module tests at arrival |

**Matrix decisions.** *Why classes, not estimates in hours:* honest precision (L1 §29 AP15) — classes are defensible now; finer numbers arrive with D2's concrete vendors (each ADR refines its row's exit path — L1 §8 V3). *Why the client framework is absent:* S1 is internal-replaceable via a planned migration but not *promised* cheap — pretending framework swaps are trivial would be false (D7 owns that honesty). *The matrix's standing rule:* any design change that degrades a row's cost class is a D1 amendment (D0 §21) with founder sign-off — replaceability erodes by drift unless drift is forbidden. **Consumed by:** D2 (every vendor ADR cites its row), D16 (nets), L4 (vendor-death risks reference rows), D12 (swap rehearsal in milestones where cheap).

## 21. Future module expansion

How the suite (Brief §13) arrives as additions — the seams built now, the machinery deliberately not (L1 §9 MA4 vs AP3):

- **Editing engine seam (S1):** the client's edit engine exposes document/canvas operations as an internal interface (D7 designs it); today's photo tools are its first consumer. Templates and design tools later become *new consumers of the same interface* — no engine rewrite. Built now: the interface line. Not built: any template machinery (D15 AC-11; L1 §32 example 2).
- **Operation vocabulary seam (S4):** the AI Pipeline's operation set (§11) is additive — future operations (text effects, generative fill, style transfer) are new operations + adapters behind the same seam, gated by the same benchmark discipline (L1 §18).
- **Identity ladder seam (S7):** anonymous → account is the MVP ladder; account → team/workspace is the suite's — S7's interface is where roles/orgs attach later (§4's context decision). Built now: clean identity resolution. Not built: any team model.
- **Module pattern itself (§7):** a suite module (Templates, Brand Kit) arrives as a new backend module obeying B1–B5 plus client routes consuming D6-style contracts — the boundaries *are* the plugin system at our scale (why "future plugins" is a seam requirement, not a subsystem — §6's decision).
- **Export/preset seam:** platform presets (Brief §6) are data-driven (a preset list, not hardcoded flows) so new platforms and future asset types extend by data (D7/D13 implement).

**The governing rule:** expansion seams cost interface discipline now, zero speculative code (every seam above is a *line*, not a framework — L1 §5's bound on §9). When suite planning begins, each module gets its own design doc under D0's process, consuming these seams. **Consumed by:** D7 (engine + preset seams), D3 (operation additivity), D8 (identity ladder), the future suite docs.

## 22. Glossary (canonical terms)

Per D0 §30 TM1, D1 seeds the project glossary; all documents use these terms verbatim (D0 N3):

| Term | Definition |
|---|---|
| **Web Client (S1)** | The static, CDN-served browser application: editor UI, local edit engine, session state |
| **API Gateway (S2)** | The single backend entry module: validation, identity, caps, routing, error shaping |
| **Job Orchestrator (S3)** | The module owning async job lifecycle: queueing, states, retries, idempotency |
| **AI Pipeline (S4)** | The module executing AI operations through provider adapters with fallback chains |
| **Storage Lifecycle (S5)** | The module owning stored-object journeys: TTLs, sweeps, deletion, audit |
| **Usage & Limits (S6)** | The module owning counters, cap enforcement, and runtime cap config |
| **Auth & Identity (S7)** | The module resolving identity (anonymous or account) and owning the upgrade path |
| **Operation** | A product-defined AI capability (e.g. removeBackground) — the provider seam's vocabulary |
| **Adapter** | The thin per-vendor translation between a seam interface and one vendor's API |
| **Seam** | An interface we own, behind which a vendor or subsystem is swappable (§20) |
| **Working object** | A stored image byte-set with a TTL clock (original, result, intermediate) |
| **Hero journey** | The §9 flow: upload → cutout → refine → export → share prompt |
| **Job** | An async unit of AI work with observable states (D3 defines the state machine) |
| **Cap** | A per-identity daily AI-operation limit (5 anonymous / 20 free account), runtime-tunable |

## 23. Decisions summary and downstream consumption

D1's binding decisions at a glance — each traceable (D0 P6), each consumed downstream (D0 RD5):

| # | Decision | Justified by | Consumed by |
|---|---|---|---|
| A1 | Modular monolith: one backend deployable, five modules, strict boundaries (§3.1, §7) | L1 §5, §9, §29 AP1 | D2, D7, D11, D12 |
| A2 | Thin client / cloud muscle split with local-ops rule (§3.2, §8) | Brief §1; L1 §6, §12; D15 L-1, §19 | D5, D7, D3 |
| A3 | Async-jobs-by-default for slow operations; polling for MVP (§3.3, §9) | L1 §14, §18, §19 | D3, D6, D7 |
| A4 | Every vendor behind an owned seam; seven-subsystem replaceability matrix (§3.4, §11, §20) | L1 §8, §10; Plan refinement 15 | D2 (all ADRs), D3, D16, L4 |
| A5 | Promises enforced at named boundaries: security (§14), privacy (§15), caps (§13) | L1 §7, §17; D15 O-3/O-5 | D4, D8, D9, D10 |
| A6 | Direct client↔storage byte path via scoped pre-signed URLs (§4, §10 DF1) | L1 §6 PF6, §16 CO4 | D5, D9, D11 |
| A7 | Two storage primitives only (S3-compatible objects + SQL); TTL clocks on all content (§12, §15) | L1 §5, §26; D0 §44 precedent | D2, D4 |
| A8 | Anonymous-first identity with work-preserving upgrade; server-side enforcement; fail-closed caps (§13, §19 F6) | Brief §6/§7; L1 §16 CO7, §17 SB6 | D8, D4, D6 |
| A9 | Failure-mode table as designed product surface; quota refund on hard failure (§19) | L1 §14, §19 | D3, D7, D13, D16 |
| A10 | Suite expansion as seams-not-machinery (§21) | Brief §13; L1 §9 MA4 vs §29 AP3 | D7, D3, D8, future suite docs |

**Open items deliberately left to downstream documents:** all vendor selections and their burn math (D2); every numeric budget (D5); the export-path assumption's spike (D7, flagged in §8); wire-level contracts (D6); the full threat pass over §14's boundaries (D9).

## 24. Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 0.1.0 | Draft — awaiting founder approval | — | 2026-07-19 | Initial complete draft; first Phase 1 design document after D15's research |

## 25. Changelog

- **v0.1.0 (2026-07-19)** — Initial complete draft of D1, the master system architecture. Defines the five-commitment architecture philosophy (modular monolith; thin-client/cloud-muscle; async-by-default; seams-around-vendors; promises-at-boundaries); system context and container views; seven canonical subsystems with single responsibilities; module boundary rules B1–B5; the client–server split with its deciding rule; the hero journey end to end; data flow philosophy DF1–DF5; the AI provider abstraction as founding seam; three-class storage strategy; identity/caps placement; four security boundaries; privacy promises mapped to enforcing mechanisms; performance-first structure across three theaters; scale-aware/build-modest scalability; five cost mechanisms; ten-row failure-mode table with fail-closed caps and quota-refund rules; the seven-subsystem replaceability matrix with cost classes; suite expansion seams; canonical glossary; and the A1–A10 decisions summary with downstream consumption map. Written under D0 standards, L1 principles, and D15 findings; awaiting founder review.

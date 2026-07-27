# D10 — Observability & Telemetry

> **The system that explains itself.** This document defines EditFree's complete observability architecture: the event model, the taxonomy, the metrics catalog's structure, the cost-telemetry machinery that watches our quota survival, and the privacy law that keeps every signal content-free. A two-person team operates a real service only if the service reports its own truth — this is that reporting system's constitution.

| Field | Value |
|---|---|
| **Document ID** | D10 |
| **Title** | Observability & Telemetry |
| **Type** | Execution (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 3 — Execution |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [D0 Documentation Standards](D0-documentation-standards.md) · [L1 Engineering Principles](../living/L1-engineering-principles.md) · [D1 System Architecture](D1-system-overview.md) · [D2 Tech Stack & ADRs](D2-tech-stack.md) · [D3 AI Pipeline](D3-ai-pipeline.md) · [D4 Data & Privacy](D4-data-privacy.md) · [D5 Performance Budgets](D5-performance-budgets.md) · [D6 API Contracts](D6-api-contracts.md) · [D7 Client Architecture](D7-client-architecture.md) · [D9 State & Data Flow](D9-state-data-flow.md) |
| **Downstream** | D11 (deploy-time observability, alert routing) · D16 (telemetry conformance tests) · D12 (milestone review data) · D13 (no user-facing surfaces, but staleness/health copy contexts) · L4 (risk telemetry) |
| **Last updated** | 2026-07-20 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Observability philosophy](#2-observability-philosophy)
3. [Observability taxonomy](#3-observability-taxonomy)
4. [Event model](#4-event-model)
5. [Event ownership](#5-event-ownership)

*(Table of contents extends as subsequent parts of this document are drafted.)*

---

## 1. Purpose

### 1.1 Why observability is a first-class architectural concern

Three facts make observability load-bearing rather than nice-to-have for EditFree. **First, the operating model:** a solo founder + AI cannot watch dashboards, cannot reproduce user environments on demand, and will receive almost no bug reports (creators leave silently — L1 §20's premise); the telemetry *is* the support department, the QA-in-production, and the product-analytics team. **Second, the survival model:** at $0, quota exhaustion is the outage class (L1 §16 CO3) — the burn ledger (D3 §14) with days-ahead alerts is the difference between a calm provider swap and a dead hero feature (D1 F8's sequence depends entirely on this document's machinery). **Third, the success model:** the Brief's metric is retention (§12) — unmeasured retention doesn't improve, and every product argument (share-prompt effectiveness, conversion, the caps' generosity) is settled by events this document defines or not at all (L1 CP4). Observability is therefore designed *with* the system, not bolted on: D1 A5 made the schema an enforcement point; D3 P5 built emission into the adapter base; D9 §6.2 made emission an action-lifecycle step — D10 is where those obligations get their complete specification.

### 1.2 Relationships

**D5** defines *what numbers must hold* (budgets, tiers, alert priorities); D10 defines *how the numbers are captured and carried* (the RUM/synthetic layers D5 §17 sketched are this document's client and probe emitters; D5's alert conditions consume §metrics' series). **D7** built the client-side emitter (the telemetry service, CB5's content-free types) and the SM3 ring buffer (dev-time observability); D10 owns the emitter's event vocabulary and the buffer's relationship to production signals. **D9** made emission a lifecycle duty (§6.2's step 4, EH-C3's router events); D10 defines what those emissions contain. **D16** verifies all of it (the conformance seam: schema compliance, privacy assertions, emission presence — §testing parts). **D3/D4** supply the two hardest requirements: the per-edit cost model's instrumentation (D3 §14 — the formula is D3's; the capture is D10's) and the absolute content-free law (D4 C5's class, D1 §15's schema-as-enforcement).

### 1.3 Responsibility matrix

| Concern | Owner | D10's role |
|---|---|---|
| **Logging** (structured operational logs, server-side) | D10 (structure + rules) · D11 (transport/retention config) | Defines log-event shape and severity; bans unstructured logging |
| **Telemetry** (product + system events) | **D10** | The complete event vocabulary, schema, and pipeline |
| **Metrics** (series, aggregates, alerts) | **D10** (catalog + thresholds) · D5 (budget values) | Defines every metric's identity, source events, and alert conditions |
| **Debugging** (dev-time visibility) | D9 (SM3 buffer) · D7 (dev tooling) | D10 aligns dev signals with production vocabulary (§2 P5) |
| **Performance instrumentation** | D5 (what to measure) · **D10** (how it's captured/carried) | RUM events, segment spans (D3 §12), probe emissions |
| **Error reporting** | D6 (codes) · D7 §16 (router) · **D10** (the error-event pipeline + Sentry integration per ADR-0010) | Error events' shape, sampling, alert wiring |
| **Privacy of signals** | D4 (the law) · **D10** (the enforcement design) | The content-free schema, the review gate, the conformance tests |
| **Verification** | **D16** | D10 defines the conformance rules D16 implements |

### 1.4 Scope

The complete observability system: philosophy and taxonomy; the event model (identity, schema, correlation); ownership rules; the metrics catalog structure with the canonical series (cost/burn, latency, health, product); the alert architecture (conditions, priorities, routing shape); the pipeline (emitters → sinks per ADR-0010's three tools + our Postgres burn ledger); dashboards' minimal set; privacy enforcement; sampling and quota economics of the telemetry itself; testing seams; failure modes.

### 1.5 Non-goals

No APM/distributed-tracing platform (six segments and a request ID cover a modular monolith — L1 §29 AP1's spirit; tracing infrastructure is machinery without a driver at one deployable); no log warehouse (OB1's small-set discipline; vendor windows are the retention); no session replay (content exposure by construction — banned by the privacy law, not just unchosen); no real-time analytics dashboards for users (operator-facing only at MVP); no A/B testing framework (config-flag experiments + event analysis suffice at our scale — the framework is a growth-era decision).

## 2. Observability philosophy

Ten permanent principles — the L1 §20 philosophy, specified for this system:

### OP1 — Truthfulness

**Rule:** every signal reports what happened, not what should have happened: failures emit as loudly as successes, discarded work is counted (D3 RH4's waste line), and no emission path drops error cases silently.
**Rationale:** observability that flatters is worse than none — decisions made on curated signals are decisions made blind (L1 §29 AP15 applied to our own instruments).
**Consequences:** emission is part of the failure path's contract (D9 §6.6 duty 4 — failure telemetry is a *duty*, not best-effort); sampling never samples *classes* out of existence (§sampling rules — rare-but-critical events are never sampled); the cost ledger counts attempts, not just deliveries (D3 §14 C1).

### OP2 — Low overhead

**Rule:** the observability system lives inside its own budgets: client emission inside D5's frame/byte rows (the telemetry chunk share), server emission inside request budgets, and total signal volume inside vendor free tiers with headroom (D2 §4.3's demand model applied to ourselves).
**Rationale:** instruments that slow the product invert their purpose (D5 §3.5's self-budgeting — the watchers are watched).
**Consequences:** client events batch and flush on idle (D8 PR-7's scheduler); emission is fire-and-forget at the call site (no awaits on telemetry in product paths — a sink outage must never slow a user); volume is a §metrics-tracked series (telemetry observing itself).

### OP3 — Determinism

**Rule:** the same system behavior produces the same signals: event emission points are fixed in code (lifecycle steps, not ad-hoc), schemas are versioned, and no emission depends on race outcomes or environmental accidents.
**Rationale:** signals are only comparable across time if their production is stable — a metric whose emission points drift measures its own instrumentation, not the system (L1 §20 OB5's trustworthy-measurement).
**Consequences:** emission points are architecture (D3 P5's base-class, D9 §6.2's lifecycle, D7 EH-C3's router — never scattered `track()` calls); D16 asserts emission presence at the fixed points; schema changes are versioned events (§4), never silent mutations.

### OP4 — Privacy-first

**Rule:** no signal ever contains user content, content-derived values, filenames, prompt text, or personal identifiers beyond the pseudonymous IDs the schema explicitly admits (§4's identity fields) — enforced by type at the emitters (D7 CB5), by schema at the pipeline (D1 §15's mechanism), and by test (D16's assertions).
**Rationale:** the observability system is the highest-risk exfiltration channel in most products (logs leak what databases guard); ours is the *proof surface* of the privacy positioning instead (D15 O-5 — "even our telemetry can't see your photos" is checkable because the schema can't express them).
**Consequences:** the event schema is the enforcement point (fields that don't exist can't leak); Sentry's integration scrubs at the SDK boundary (ADR-0010's stated design); new-event review includes the privacy gate (D4 PP1's diff rule extended — §governance parts); IP handling follows D4 §11.1 (no storage; transient abuse-signal use only, D8's domain).

### OP5 — Developer visibility

**Rule:** dev-time and production observability speak one vocabulary: the SM3 ring buffer's entries, the dev console's signals, and production events share names and shapes — what Claude debugs locally is what production reports.
**Rationale:** a memoryless maintainer (L1 §21) cannot afford two mental models of system behavior; vocabulary unity means every local debugging session builds production-relevant intuition.
**Consequences:** the D9 EV4 cause-grammar *is* the telemetry naming grammar (§4's conventions); dev mode may emit more (verbose classes — §3's developer-only signals) but never *differently*; production events replay meaningfully against local reasoning.

### OP6 — Production safety

**Rule:** the observability system can never take the product down: emitters fail open (a dead sink drops signals, never blocks flows), the burn ledger's writes ride existing transactions where they must be durable (D3's job commits) and buffer where they may lag, and no telemetry path holds locks, retries unboundedly, or grows queues without ceilings.
**Rationale:** the instrument that kills the patient is the classic observability failure (logging-caused outages are folklore for a reason); at our scale the risk is subtler — a telemetry retry storm eating the API budget (L1 §16).
**Consequences:** bounded emission queues with drop-oldest overflow (dropped-count itself emitted — OP1); sink calls are fire-and-forget with local buffering (§pipeline parts); the ledger's durable writes are the *one* exception (cost truth rides job transactions — D9 TX1's batching absorbs the cost).

### OP7 — Minimal noise

**Rule:** every signal earns its place by answering a named question (the metrics catalog requires a "why it exists" per entry — L1 §20 OB1); signals nobody would act on are not emitted; alert conditions fire on actionable states only.
**Rationale:** noise is how observability dies operationally — the hundredth unactionable alert trains the team to ignore the first real one (alert fatigue is the two-person team's fastest failure mode).
**Consequences:** the catalog is small and each entry justified (§metrics parts); alerts carry their priority class and their *action* (D5 §18.2's runbook-index pattern); a signal unconsulted for two quarters is a removal candidate (§governance — the catalog breathes).

### OP8 — Structured events

**Rule:** every signal is a structured, typed event against the §4 schema — no free-text logging, no string interpolation as data, no console-as-telemetry.
**Rationale:** structure is what makes signals aggregatable (metrics derive from events), filterable (investigation is queries, not grep-hope), and privacy-checkable (fields are auditable; prose is not — OP4's enforcement depends on this).
**Consequences:** the server's log layer is a structured-event emitter (§3's debug class), not a printf stream; every event type is declared (the schema registry — §4); D16's conformance rejects undeclared shapes.

### OP9 — Testability

**Rule:** every emission is assertable: the telemetry service's interface (D7 §4's seam) accepts a fake that captures events for assertion; every "X emits Y" claim in D3/D5/D7/D9 has its D16 test against that fake.
**Rationale:** unverified emission decays exactly like unverified behavior — the metric that silently stopped emitting is the dashboard lying (L1 §22 TE4's contracts-are-tested applied to signals).
**Consequences:** emission assertions ride the same test harnesses as behavior (D9 §14's action seam asserts emissions per §6.2's lifecycle); schema conformance is a test tier (D16); the pipeline's transformations (batching, sampling) are unit-tested logic.

### OP10 — Long-term maintainability

**Rule:** the observability system evolves by the same discipline as everything else: versioned schemas with additive preference (L1 §27 BC2), a governed catalog (additions justified, removals deliberate), vendor-swappable sinks (ADR-0010's adapter class), and documentation that lives with the definitions (each metric's "why" travels with its declaration).
**Rationale:** telemetry rots faster than code (events outlive their questions; dashboards outlive their audiences) — without governance the system becomes archaeology generating cost (L1 §21's premise, applied to signals).
**Consequences:** the catalog is this document's living annex (governance parts define its change process); event-type removal follows deprecation (emit-both windows for renamed events); the quarterly review (D3/D4's rhythm) includes the unconsulted-signal sweep (OP7).

## 3. Observability taxonomy

Eight signal categories — every signal in EditFree belongs to exactly one:

| Category | Purpose | Lifetime | Storage | Privacy level | Producer | Consumer | Retention | Forbidden usage |
|---|---|---|---|---|---|---|---|---|
| **Debug events** | Development-time flow visibility: the state story, engine transitions, service calls | Session (dev) | SM3 ring buffer (memory); dev console | Content-free by type (CB5) — dev mode is *not* a privacy exemption | All layers, dev builds | Claude (debugging) | Buffer depth (bounded) | Shipping verbose debug classes to production builds; content in debug output (no exemption) |
| **Telemetry events** | Product + system behavior facts: the hero funnel, feature usage, session lifecycle | Emitted → sink | PostHog (ADR-0010) via batched client/server emitters | Pseudonymous (identity-scoped IDs only — §4); content-free | Client actions (D9 §6.2), server modules | Product analysis (founder + Claude); metrics derivation | Vendor window (weeks-class) | Per-user surveillance profiles (aggregation is the use; individual timelines are not — D4 §11.3's fence); content fields (inexpressible by schema) |
| **Metrics** | The derived series: rates, percentiles, counts over time | Continuous series | Derived in-sink (PostHog aggregations) + our Postgres for burn/cost series | Aggregate only | Derivation from events + ledger | Alerts; dashboards; milestone reviews (D12) | Sink window; burn series: months (D4 C5) | Metrics without catalog entries (§metrics parts — no orphan series); identity-joined cost metrics (D3 §14 C3's ban) |
| **Performance samples** | RUM and synthetic measurements: D5's rows in production | Emitted → sink | PostHog (RUM events) + prober's own store (uptime service) | Content-free; geography-tagged (coarse: country/region class — never precise location) | Client RUM emitter (D5 §17.2), synthetic probes (D5 §17.3) | D5's watch (§18.2); budget reviews | Vendor windows | Fine-grained location; device fingerprinting beyond the D5 profile classes (the reference-class tag, not a fingerprint) |
| **Diagnostic snapshots** | Rich context at failure: the error's state neighborhood (store shapes, flow position — *shapes*, never content) | Per-error | Sentry (ADR-0010), scrubbed at SDK boundary | Content-free by scrubbing + schema; pseudonymous | Error boundary + router (D7 §16), server error paths | Claude (diagnosis via requestId join — D6 §7) | Sentry window (~90d class) | Attaching request/response bodies wholesale (allowlisted fields only); composition-state dumps (references only — D4 PP5's client extension) |
| **Error events** | The failure record: code, source, flow, outcome (distinct from snapshots: the *event* is countable, the snapshot is diagnostic) | Emitted → sink | Sentry (occurrence) + PostHog (rate-relevant errors as telemetry) | Content-free | The router (client), error paths (server) | Error-rate metrics; alert conditions; D6 §16's client-defect signals | Vendor windows | Error events as control flow (signals report, never trigger product behavior) |
| **Audit events** | The compliance trail: deletion executions (D4 §13.3's lifecycle_audit), cap-config changes (D4 PP6), chain reorders (D3 §10 R1) | Long-lived | **Our Postgres** (the D4-governed tables — not vendor sinks) | Key/config-level only (D4's audit law: never content) | Lifecycle module, config changes, chain operations | Promise verification (D4 §13.4); quarterly reviews; L2 cross-reference | D4's clocks (12mo audit; indefinite config history) | Routing audit data through vendor sinks (custody stays ours); audit as analytics (separate concerns, separate queries) |
| **Developer-only signals** | Verbose tracing classes, experimental instrumentation, spike measurements | Dev/spike sessions | Local only (console, files) | Same content-free law (no exemption) | Dev builds, spike harnesses | Claude | Discarded with the session/spike (findings graduate to L2/ADRs — Architecture Plan §8) | Reaching production builds (build-stripped); becoming load-bearing (a dev signal something depends on is a telemetry event wearing the wrong class) |

**Taxonomy law:** the category determines the pipeline (which emitter, which sink, which retention — §pipeline parts route by category); a signal claiming two categories is two signals (the audit-vs-analytics ban's generalization); new categories amend this document (D0 §21 — the same closed-by-default discipline as D9 §3).

## 4. Event model

### 4.1 Event identity and schema

Every signal (all §3 categories) is an event with this envelope:

```text
Event {
  name:        string          // the cause-grammar name (§4.3) — the event's identity
  category:    §3's enum       // routes the pipeline
  schemaVer:   int             // the name's schema version (§4.4)
  at:          ISO-8601 UTC    // emission time (client clock for client events, tagged as such)
  severity:    debug | info | warn | error   // §4.5's ladder
  ids: {                       // the correlation set (§4.2) — each optional per event type,
    sessionId,                 //   but the set is closed: no other identity fields exist
    requestId,
    jobId,
    opToken,
    identityScope              // pseudonymous rung-class tag, never raw identity (§4.2)
  }
  fields:      per-name typed payload (§4.4's registry) — the closed, declared shape
}
```

### 4.2 Correlation IDs (the join keys)

| ID | Source | Joins | Rules |
|---|---|---|---|
| **sessionId** | Client-generated per app session (not the auth token — a telemetry-scoped random ID) | A session's event stream (funnel analysis) | Rotates per session; never derived from identity; the D4 §11.3 fence holds — no cross-session stitching into user timelines |
| **requestId** | Server-generated per request (D6 §7) | Client event ↔ server logs ↔ Sentry snapshot — *the* diagnostic join (D6's 2am currency) | Carried in every response; client attaches it to related events |
| **jobId** | The job resource (D6 §12) | The job's full story: submission → segments → terminal → cost attribution | Joins D3 §12's segment spans to D3 §14's ledger lines |
| **opToken** | The pending-op link (D7 §9.4, D9 §4.2) | Document-side and job-side views of one cloud operation | The client-side twin of jobId's story |
| **identityScope** | Derived class tag: `anon` \| `account` | Rung-level aggregation (conversion analysis, cap-fairness checks) | Never the identity itself — the class, not the key (OP4; D4's fences) |

**Why this set and no more:** each ID answers a named question class; adding IDs adds join power *and* correlation risk — the closed set is the privacy posture's skeleton (a field that doesn't exist can't correlate — OP4's mechanism applied to identity itself).

### 4.3 Naming conventions

The D9 EV4 cause-grammar, extended system-wide: `domain.nounVerbed` — lowercase dot-separated domain prefix + past-tense fact. Domains mirror the architecture: `session.`, `quota.`, `job.`, `editor.`, `upload.`, `export.`, `scene.`, `pipeline.` (server), `sweep.` (lifecycle), `chain.` (provider ops), `probe.` (synthetics), `budget.` (D5's watch). Severity is a field, never a name suffix; category is a field, never a prefix. **Examples of the grammar:** `job.submitted`, `job.terminalObserved`, `pipeline.linkFellThrough`, `quota.echoReceived`, `sweep.reconciliationCompleted`, `scene.limitCardShown`, `probe.coldStartMeasured`, `budget.rowBreached`. **Why one grammar everywhere:** OP5's vocabulary unity — the SM3 buffer, the server logs, and the PostHog stream read as one language (grep-able, learn-once — L1 §21 MT3).

### 4.4 Field registry and versioning

Every event name declares its typed field set in the **schema registry** (a source-of-truth module shared by client and server emitters — TypeScript types per ADR-0001, from which conformance tests derive). Registry rules: fields are additive-preferred (new optional fields, no bump); meaning/type changes bump `schemaVer` (consumers — metric derivations — handle known versions; unknown versions count-and-drop with a conformance alert); no event emits outside its declaration (D16 asserts — OP8's enforcement). **Canonical examples (abbreviated payloads):**

```json
{ "name": "job.terminalObserved", "category": "telemetry", "schemaVer": 1,
  "severity": "info", "ids": { "sessionId": "s_…", "jobId": "j_…", "identityScope": "anon" },
  "fields": { "operation": "removeBackground", "terminal": "SUCCEEDED",
              "segmentMs": { "queueWait": 1200, "providerCall": 8400 },
              "providerTag": "entry_α", "attempts": 1, "refunded": false } }
```

```json
{ "name": "scene.limitCardShown", "category": "telemetry", "schemaVer": 1,
  "severity": "info", "ids": { "sessionId": "s_…", "identityScope": "anon" },
  "fields": { "trigger": "QUOTA_EXCEEDED", "remainingToday": 0, "upgradeSurfaceShown": true } }
```

```json
{ "name": "sweep.reconciliationCompleted", "category": "audit", "schemaVer": 1,
  "severity": "info", "ids": {}, 
  "fields": { "prefix": "anon", "sampledKeys": 200, "discrepancies": 0, "deletionsAudited": 47 } }
```

### 4.5 Severity ladder

`debug` (dev-visible flow detail — stripped from production emission), `info` (normal facts — the default), `warn` (degraded-but-designed states: fallback fired, park entered, snapshot write failed), `error` (failed obligations: unhandled classes, conformance violations, promise-integrity alerts — D4 §13.3's class). Severity drives *routing weight* (error → Sentry always; warn → rate-tracked; info → sampled where volume demands), never *meaning* (the name carries meaning — a `warn` is not a vague error, it is a named degraded state).

## 5. Event ownership

### 5.1 The producer map

```mermaid
graph TB
    subgraph CLIENT["Client (D7's structure)"]
        ACT["D9 actions<br/>(lifecycle step 4: the client's telemetry events)"]
        RTR["Failure router<br/>(D7 EH-C3: scene + error events)"]
        RUM["RUM emitter<br/>(D5 §17.2's samples)"]
        SM3["SM3 ring buffer<br/>(debug events, dev only)"]
    end
    subgraph SERVER["Server (D1's modules)"]
        GW["Gateway<br/>(request logs, error events)"]
        PIPE["AI Pipeline base<br/>(D3 P5: segment spans, chain events, cost attribution)"]
        SWEEP["Lifecycle module<br/>(audit events — D4 §13)"]
        CFG["Config changes<br/>(audit events — D4 PP6)"]
    end
    subgraph SINKS["Sinks (ADR-0010 + D4)"]
        PH["PostHog<br/>(telemetry, samples)"]
        SEN["Sentry<br/>(errors, snapshots)"]
        PG["Our Postgres<br/>(burn ledger, audit tables)"]
        UP["Uptime prober<br/>(its own store)"]
    end
    ACT & RUM --> PH
    RTR --> PH & SEN
    GW --> SEN & PH
    PIPE --> PG & PH
    SWEEP & CFG --> PG
    UP -.->|"external vantage"| SINKS
```

*Caption: producers and their sinks, routed by category (§3). The audit path never touches vendors (custody law); the burn ledger rides our own Postgres (cost truth is business data — ADR-0010's decision).*

### 5.2 Ownership rules

- **EO1 — Emission points are owned by their architectural home.** Client telemetry: the action lifecycle (D9 §6.2 — components never emit directly; the action is the fact's witness). Scene/error events: the router exclusively (D7 EH-C3). Segment spans + chain events: the adapter base (D3 P5 — adapters never emit directly). Audit events: the performing module (the sweep audits its own deletions — D4's design). **Why:** emission ownership *is* event determinism (OP3) — one owner per fact means one emission point per fact, findable and testable.
- **EO2 — The schema registry is the single vocabulary authority.** Producers import event types from the registry; a producer inventing a shape locally is a build failure (the type doesn't exist to import — OP8's mechanism). Cross-layer: client and server share the registry module (one source, ADR-0001's shared types — D6 §4's pattern applied to signals).
- **EO3 — Consumers read sinks, never producers.** Analysis, alerts, and dashboards consume sink-side data (PostHog queries, Sentry issues, ledger SQL); no consumer couples to emission internals. **Why:** the sink boundary is the vendor-swap seam (ADR-0010's adapter-class exit — consumers surviving a sink swap is what makes the exit real).
- **EO4 — Ownership hierarchy mirrors D1's module ownership.** Each D1 module owns its domain's events (the Gateway owns `request.*`, the pipeline owns `pipeline.*`/`chain.*`, the lifecycle module owns `sweep.*`); cross-module facts (a job's full story) are *joined by IDs* (§4.2), never emitted by a third party on others' behalf. **Why:** D1 B2's one-writer rule, signal edition — a module's events are its testimony; proxy testimony drifts.
- **EO5 — Forbidden ownership patterns.** Components emitting telemetry (the action owns it — D9's lifecycle); services emitting product events (services emit *transport* facts at most — the action interprets outcomes); duplicate emission of one fact from two layers (the client's `job.terminalObserved` and the server's pipeline terminal are *different facts* — observation vs execution — and both exist deliberately with distinct names; same-fact duplication is the ban); emission as side-channel communication between modules (events report to sinks, never signal to code — §3's error-events ban generalized: observability is write-only from the system's perspective).

## 6. Telemetry pipeline

### 6.1 The pipeline shape

```mermaid
graph LR
    subgraph CE["Client emitters"]
        CA["Action emissions (D9 §6.2)"]
        CR["Router emissions (D7 EH-C3)"]
        CM["RUM sampler (D5 §17.2)"]
    end
    subgraph CBUF["Client pipeline (the telemetry service — D7 §4)"]
        Q1["Bounded queue<br/>(drop-oldest + dropped-count)"]
        B1["Batcher<br/>(size/interval/idle-flush)"]
    end
    subgraph SE["Server emitters"]
        SG["Gateway events"]
        SPipe["Pipeline base (D3 P5)"]
        SL["Lifecycle/config audit"]
    end
    subgraph SBUF["Server pipeline"]
        Q2["Bounded buffer per sink"]
        TX["Ledger writes<br/>(transactional — OP6's exception)"]
    end
    subgraph SINKS["Sinks (§10)"]
        PH["PostHog"]
        SEN["Sentry"]
        PG["Postgres<br/>(ledger + audit)"]
    end
    CA & CR & CM --> Q1 --> B1
    B1 -->|"batched POST, fire-and-forget"| PH
    CR -->|"error class, direct SDK"| SEN
    SG & SPipe --> Q2
    Q2 --> PH & SEN
    SPipe --> TX --> PG
    SL --> TX
```

*Caption: two pipelines, one vocabulary. The client batches through one service; the server buffers per sink; the ledger/audit path bypasses buffering entirely (durable truth rides transactions — the deliberate exception).*

### 6.2 Client pipeline rules

- **TP1 — One emitter service, category-routed.** All client signals pass through the telemetry service (D7 CB3's single door): telemetry/samples → the batcher → PostHog; error class → Sentry's SDK directly (its own batching); debug → SM3, never the network. **Why:** one door = one place for schema conformance, one fake for tests (OP9), one privacy chokepoint (OP4).
- **TP2 — Batching: size-or-interval-or-idle.** Events accumulate until batch-size ceiling, max-age interval, or an idle-flush opportunity (D8 PR-7's scheduler — flush rides idle time, never contends with interaction); `beforeUnload`/`visibilitychange`-hidden triggers a best-effort final flush (the platform's beacon-class send). **Why:** batching is the volume economics (OP2) and the RN-4G courtesy (D7 LS2's politeness — telemetry never competes with the user's upload).
- **TP3 — Buffering: bounded, drop-oldest, self-reporting.** The queue has a hard depth; overflow drops oldest and increments a dropped-counter that rides the next successful batch (OP1's truthfulness — loss is visible). **Why drop-oldest:** recent events serve active debugging; ancient unsent events serve nobody (the queue is a window, not an archive).
- **TP4 — Retry: one layer, bounded, jittered.** Failed batch sends retry within the service (small count, jittered backoff, then buffer-and-wait for the next flush trigger); no retry storms (the sink being down for an hour costs signals, not stability — OP6). **Why one layer:** retries at emitter *and* service double-send under partial failure; the service owns delivery effort exclusively.
- **TP5 — Backpressure: shed, never block.** Under sustained sink failure or volume spikes, the pipeline sheds (TP3's drops + §8's dynamic sampling floor) — product flows never wait, no telemetry call is ever awaited in an action's critical path (fire-and-forget, D9 §6.2's emission step is synchronous handoff to the queue). 
- **TP6 — Delivery guarantee: at-most-once, honestly.** The pipeline promises effort, not delivery (dropped batches are lost); the *exceptions* with stronger guarantees ride different paths: the burn ledger (transactional with job commits — exactly-once with the job's own semantics) and audit events (D4's tables, same transaction discipline). **Why at-most-once for the rest:** at-least-once requires durable client queues and dedup infrastructure — machinery whose cost exceeds the value of never losing an analytics event (L1 §5; the metrics that *must* be exact are already on the transactional path).

### 6.3 Server pipeline rules

Server emitters write to per-sink bounded buffers flushed on interval (seconds-class) — except the transactional path: ledger lines and audit events commit *with their causing transaction* (D3 §14's cost truth, D4 §13's audit — a job that committed but whose cost line vanished would corrupt the burn math; OP6 names this the designed exception). Sentry's server SDK handles its own transport (error class bypasses our buffers). Buffer overflow behavior mirrors TP3 (drop + count); sustained sink failure emits a single `warn`-class self-signal (not one per drop — OP7's anti-noise).

## 7. Metrics architecture

### 7.1 Metric lifecycle and registry

A metric exists when its **catalog entry** exists: name, category, *the question it answers* (OP7's justification), source events + derivation, aggregation windows, cardinality bounds, alert conditions (if any), and owner. The catalog is this document's living annex (§governance parts define its change process); the registry module (§4.4's sibling) declares derivations in code where they run. Lifecycle: **proposed** (entry drafted in the review packet) → **active** (emitting + derived) → **deprecated** (question no longer asked — derivation stops, entry archived with its history note) — the OP10 discipline. **Metric versioning:** derivation changes that alter meaning create a *new* metric name (`.v2` suffix class) with an overlap window; silent redefinition is banned (a series whose meaning shifted mid-history is worse than two series — OP3's comparability).

### 7.2 Metric categories and the canonical set

| Category | The question class | Canonical metrics (the founding set) | Source |
|---|---|---|---|
| **Product** | Is the product working as a product? (Brief §12) | Hero-funnel conversion (landing→upload→cutout→export, per stage); D1/D7/D30-class retention; share-prompt conversion (`scene.sharePromptShown`→`share.tapped`); sign-up conversion (limit-card→upgrade path); recovery-offer acceptance | Telemetry events (PostHog funnels) |
| **Reliability** | Is the system healthy? | Job success/failure/refund rates (per operation); error-rate by D6 code; park-rate (D3 P-F3's frequency); sweep completion + discrepancy count (D4's promise integrity); snapshot-write failure rate (ST-F5) | Error/telemetry events + audit tables |
| **Performance** | Is it fast where users live? (D5) | The D5 row series: India-p95 interactive, UV totals, segment percentiles per D3 §12's six, poll-observed delivery lag; CLS/long-task rates | Performance samples (RUM + probes) |
| **Cost** | What does existence cost? (L1 §16) | Per-edit cost (D3 §14's formula — *the* canonical business number); burn % per platform per window; runway-days per quota (D5 §15's alert feed); egress/storage/ops consumption vs D2's model; telemetry's own volume vs vendor tiers | **The Postgres ledger** (+ vendor-reported usage, manually reconciled quarterly) |
| **AI** | Is the magic holding? (D3 §15) | Benchmark scores per entry per run (the dated history); drift-alert count; fall-through rate per link; cold-start p95 per entry; discarded-result (waste) rate | Benchmark harness + pipeline events |
| **Infrastructure** | Are the vendors serving? | Uptime probe results (API/client/storage reachability from Asia vantage — D5 §16); backend cold-start observations; queue depth; DB/storage op consumption | Probes + server events |
| **Business** | Is the model converging? (Brief §7's future) | MAU/DAU (the D2 §4.3 demand model's actuals vs projections); rung distribution (anon/account mix); cap-utilization distribution (how close do users come to 5/20 — the generosity calibration data) | Telemetry aggregates |

### 7.3 Aggregation, retention, cardinality

**Aggregation:** percentiles for latency (p50/p95 — D5's binding pair), rates for reliability, counts/ratios for product; windows: daily is the workhorse (IST-aligned days — D4 §12.1's product clock), weekly for trends (D5 §18.2's drift detector), monthly for quota windows (burn math's denominator). **Retention:** vendor-window for event-derived series (weeks — OB1's accepted shallowness); *our ledger's* series: months (D4 C5's business-data clock) — the cost/burn history is the one series we own long-term because pricing and provider decisions need it (L1 §16 CO2). **Cardinality rules:** tag dimensions are closed enums from the schema (operation × provider-tag × identityScope × geography-class × terminal-state — all bounded); free-string tags are banned (cardinality explosions are the metrics-cost failure mode); per-user dimensions are banned outright (D3 §14 C3; the §3 surveillance fence).

## 8. Sampling strategy

### 8.1 The sampling matrix

| Signal class | Production | Rationale |
|---|---|---|
| **Always collected (never sampled):** error-severity events; job terminals (cost truth + refund verification); quota/limit events (`QUOTA_EXCEEDED`, cap-config changes); audit events (D4's law — sampling an audit is not auditing); funnel-stage firsts per session (the conversion spine); budget breaches; sweep/reconciliation outcomes | 100% | OP1 — these answer questions where absence *is* corruption: a sampled refund rate is a wrong refund rate; a sampled audit is a broken promise trail |
| **Sampled:** RUM performance samples; fine-grained interaction telemetry (tool usage); verbose flow events (`quota.echoReceived` — every counted op already implies one) | Rate set per event in the registry; India sessions oversampled (D5 §17.2's statistical-power rule) | OP2 — volume lives inside vendor tiers with ≥2× headroom (D2 G1's discipline applied to ourselves) |
| **Dynamically shed:** the sampled class under volume spikes (viral moment, bot traffic) | Rates floor-drop by config (runtime-tunable — the D8-style valve) with a shed-active self-signal | OP6 — the pipeline protects the product and the vendor quota before completeness |
| **Dev/preview environments** | Debug class active; production sinks receive *tagged* preview traffic (environment field) or nothing (config per D11's environment matrix) | OP5's vocabulary unity without polluting production series |

### 8.2 Sampling rules

- **SA1 — Sampling is per-event-name, declared in the registry** (not per-callsite improvisation); the rate is config (runtime-tunable within declared bounds). 
- **SA2 — Session-coherent sampling for funnel integrity:** a sampled-in session's funnel events all emit (sampling decides at session scope for funnel-class events) — a funnel with per-event sampling measures noise. 
- **SA3 — Error sampling is deduplication, not loss:** Sentry-side grouping bounds *storage*, but occurrence *counts* stay true (the rate metrics read counts, not stored instances).
- **SA4 — Cost protection is the ceiling:** total monthly event volume has a hard config ceiling per sink (below free-tier limits with headroom); approach fires the telemetry-volume alert (the watcher watching itself — §7.2's cost row); breach activates the dynamic shed. 
- **Forbidden patterns:** sampling always-collected classes (the list is closed — additions to it are cheap, removals are governance); silent rate changes (rate changes are config-history events — D4 PP6's pattern); sampling as a privacy mechanism (privacy is the schema, not the rate — a sampled leak is still a leak, OP4 owns that problem); environment-blended series (preview traffic in production metrics corrupts the denominator — the environment tag is mandatory).

## 9. Alert architecture

### 9.1 Alert philosophy

An alert is a *claim that a human should act* — nothing else earns the interruption (OP7). Every alert carries: its metric + threshold, its priority class, and its **action pointer** (the budget row, runbook section, or document the responder opens — D5 §18.2's runbook-index pattern). Dashboards answer curiosity; alerts demand response; the confusion of the two is alert fatigue's root.

### 9.2 Severity levels and routing

| Level | Meaning | Response window | Examples |
|---|---|---|---|
| **P1 — Product down/promise broken** | Users cannot complete the hero journey, or a privacy promise is failing | Same-day, drop-everything | API unreachable (probe consensus); job success rate collapsed; sweep discrepancies > 0 (D4 §13.3's promise-integrity class); UV budget hard-breach sustained (D5 §18.2) |
| **P2 — Runway/degradation** | The system serves but is burning toward a wall | Days | Quota runway < alert line (D5 §15); error-rate trend crossing; cold-start regression past budget; benchmark drift trip (D3 §15.5) |
| **P3 — Drift/hygiene** | No user impact yet; trajectory or debt signal | The weekly review | D5's 8-week drift intersections; telemetry volume approaching ceiling; unconsulted-signal flags; L3-linked debt tripwires |

Routing at MVP scale: P1 → immediate notification channel (the founder + Claude's active channel — D11 configures transport); P2 → daily digest + session-start surfacing; P3 → the weekly review's standing agenda (D12's rhythm). **Escalation:** unacknowledged P1 re-notifies on an interval; P2 unaddressed for its window promotes to P1 discussion at the next session (escalation is *schedule-based*, not paging-chain-based — a two-person team's honest shape).

### 9.3 Alert lifecycle

```mermaid
stateDiagram-v2
    [*] --> Armed: condition registered (catalog entry)
    Armed --> Firing: threshold crossed (with min-sample floor — no noise-paging)
    Firing --> Acknowledged: human saw it (the ack is logged)
    Acknowledged --> Resolved: metric recovers past the recovery threshold (hysteresis — not the firing threshold)
    Firing --> Resolved: auto-recovery before ack (logged as self-resolved — a P3 review item if recurrent)
    Resolved --> Armed: re-armed
    Acknowledged --> Suppressed: known condition, bounded snooze (expiry mandatory — no indefinite suppression)
    Suppressed --> Armed: snooze expires
```

**Lifecycle rules:** deduplication by condition identity (one firing condition = one alert thread, however long it persists — never one-per-evaluation); recovery uses hysteresis thresholds (recovery ≠ firing threshold — flapping is the fatigue engine); suppression requires an expiry and a reason (logged — indefinite suppression is deletion wearing a snooze); every firing→resolved cycle appends to the condition's history (the pattern data for threshold tuning — L1 CP4 applied to the alerts themselves).

## 10. Sink architecture

| Sink | Purpose | Data accepted | Ownership | Retention | Privacy | Failure behavior | Replacement strategy |
|---|---|---|---|---|---|---|---|
| **PostHog** (ADR-0010) | Product analytics + telemetry aggregation: funnels, retention cohorts, event series, RUM aggregation | Telemetry events, performance samples (schema-conformant, content-free) | Vendor (data custody per verified DPA — D4 §16's processor diligence) | Vendor window (weeks-class free tier) | Pseudonymous IDs only (§4.2's closed set); the schema *cannot* express content | Client/server pipelines buffer-and-drop (TP3–TP5); product unaffected; volume alert on sustained failure | Adapter-class (ADR-0010's exit): the emitter's sink interface re-points; schema travels (it's ours); history accepted as lost (bounded by shallow retention — the exit's honest cost) |
| **Sentry** (ADR-0010) | Error occurrence tracking + diagnostic snapshots: grouping, requestId-joined diagnosis | Error events, scrubbed snapshots (allowlisted fields — §3's diagnostic row) | Vendor (DPA-verified) | ~90d class | SDK-boundary scrubbing + schema allowlist; no bodies, no content, no cookies | SDK's own buffering; total failure = lost snapshots, never lost *counts* (rate metrics derive from our events too — SA3's separation) | Adapter-class: SDK swap behind the router's error-emission point (one integration site — D7 §16); issue history lost, accepted |
| **PostgreSQL** (ours — ADR-0004) | The truth that must outlive vendor windows: the burn/cost ledger (D3 §14), audit tables (D4 §13), config history (D4 PP6) | Ledger lines (transactional), audit events, config changes | **Us** — full custody (the custody law: promise-proof and business economics never sit in vendor hands) | Months (ledger — D4 C5); 12mo (audit); indefinite (config history) | Key/config-level only (D4's audit law); no identity-joined cost rows (C3's ban) | Rides the database's own availability (D1 F6 — fail-closed transactions mean no cost line is ever fabricated; missed audit writes surface as reconciliation discrepancies) | Migrates with the database (ADR-0004's pg_dump exit — the sink *is* our primary store; no separate strategy needed) |
| **Uptime prober** (ADR-0010's third tool) | The external witness: reachability + latency from an Asia vantage — the only signal source that works when *we* are down | Probe configurations (URLs, cadence); its results stay in its store | Vendor (trivial data: our own endpoints' response times) | Vendor window | Nothing user-related exists here | Prober down = blind spot on external vantage (its own uptime is checked at the weekly review — the watcher's watcher is a human rhythm) | Cheapest exit in the system: re-create ~5 probe configs at any equivalent (minutes — the data is throwaway) |

**Sink laws:** (1) Category→sink routing is fixed by the taxonomy (§3) — no signal class writes to two vendor sinks (the error-class dual-write to Sentry+PostHog carries *different projections*: occurrence vs rate-event, deliberately — EO5's different-facts rule). (2) The custody split is permanent: anything promise-proving or economically load-bearing lives in *our* Postgres (audit, ledger, config history); vendors hold the observational and the shallow. (3) Every vendor sink's DPA/terms join the quarterly re-verification rhythm (D3 §16 / D4 §13.4's calendar — one review, all processors).

## 11. Privacy enforcement

### 11.1 The enforcement stack (defense in depth for signals)

```mermaid
graph TB
    L1E["LAYER 1 — Type system (compile time)<br/>Event types structurally lack content fields (D7 CB5):<br/>no image types, no free-text user fields, no filename fields exist to misuse"]
    L2E["LAYER 2 — Schema registry (build time)<br/>Every event name's fields declared + allowlisted (§4.4);<br/>undeclared shapes cannot compile against the registry"]
    L3E["LAYER 3 — Emitter validation (runtime, dev-strict)<br/>The telemetry service validates against the registry;<br/>dev: violation throws · prod: violation drops + self-reports"]
    L4E["LAYER 4 — SDK scrubbing (the vendor boundary)<br/>Sentry beforeSend: allowlist projection — only declared fields pass;<br/>bodies, headers, cookies, URLs-with-params stripped by default"]
    L5E["LAYER 5 — Review gate (process)<br/>New/changed events carry the privacy checklist in the review packet (§15);<br/>the D16 conformance suite asserts layers 1–4 continuously"]
    L1E --> L2E --> L3E --> L4E --> L5E
```

*Caption: five layers, each catching what the previous can't. The deepest defense is Layer 1 — a field that cannot be expressed cannot leak; everything above it is verification of that construction.*

### 11.2 Enforcement rules

- **PE1 — Allowlist, never denylist.** Every emitted field exists because its event's registry entry *declares* it (§4.4); nothing passes because a filter failed to catch it. Denylists (scrub known-bad patterns) exist only as Layer 4's *backstop* at the Sentry boundary — belt on top of suspenders, never the primary mechanism. **Why:** denylists fail open on the unanticipated (the novel field leaks); allowlists fail closed (the novel field is dropped and reported) — OP4's guarantee needs fail-closed.
- **PE2 — The forbidden-field list is absolute.** Never expressible in any event, any category, any environment: image bytes or encodings; user filenames-as-typed (D4 PP5's death-at-upload extends to signals); free-text user input of any kind; email addresses or account identifiers (the `identityScope` class tag is the ceiling — §4.2); auth tokens or credentials (D0 §32 SD1); precise geolocation (coarse region class only); device fingerprint compositions; composition-state contents (references-only shapes where diagnostics need structure — §3's snapshot row). This list amends only by founder-signed D10 amendment (and the expected direction is *never* — L1 §7 PR3's posture).
- **PE3 — Pseudonymous identity, structurally bounded.** The §4.2 correlation set is the complete identity surface: sessionId (telemetry-scoped, rotating, underivable from auth identity), requestId/jobId/opToken (operational, content-free), identityScope (the rung class). No signal may join to `auth_identities`/`auth_accounts` keys — the join path is absent by design (the D3 §14 C3 pattern: the ban is enforced by what the schema cannot express, not by policy hoping).
- **PE4 — Redaction is a defect signal, not a mechanism.** If Layer 4's backstop ever *actually redacts* something (the denylist caught a leak the allowlist should have prevented), that is a `error`-severity conformance event and a P2 alert — the system treats its own scrubbing activity as evidence of a Layer 1–3 hole. **Why:** a quietly-working scrubber normalizes leaks-in-flight; a loud one closes them.
- **PE5 — Data minimization at design time.** The new-event review asks D4 §3.1's question of every proposed field: "what breaks if we don't collect this?" — fields survive by answering it (the review checklist, §15's audit list). Aggregatability is the design target: if the question can be answered by a coarser field (a boolean where an enum was proposed, a class where a value was), the coarser field wins.
- **PE6 — Environment parity.** Dev and preview environments obey the same content-free law (§3's no-exemption rows) — the habit of clean signals is the enforcement culture, and preview traffic tagged into production sinks (§8's environment rule) must be as clean as production's. **Why:** privacy disciplines that relax in dev leak in prod through copy-paste.

## 12. Dashboards and operational views

The minimal standing set — seven views, each answering one question class (OP7's dashboards-answer-curiosity, structured):

| Dashboard | Purpose (the standing question) | Audience | Primary metrics (§7.2's catalog) | Refresh | Decision supported |
|---|---|---|---|---|---|
| **Product Health** | Is the product winning creators? | Founder (primary), Claude | Hero-funnel stages; retention cohorts; share/sign-up conversions; recovery acceptance | Daily glance; weekly review depth | Feature priorities; the Brief §12 metric's trajectory; growth experiments |
| **Reliability** | Is the system keeping its promises? | Claude (primary), founder at reviews | Job success/refund rates; error rates by code; park rate; sweep integrity (discrepancy count — the promise line); snapshot failure rate | Session-start check; P1/P2 alerts push | Incident response; L4 risk re-scoring; fix priorities |
| **Performance** | Is "fastest" holding where it counts? | Claude; founder at milestones | D5's India-p95 rows; segment percentiles; drift trends (the 8-week detector); CLS/long-task | Weekly + post-deploy | D5 §18.3's milestone budget review; optimization triggers (L1 CP4's evidence) |
| **Cost** | What is existence costing, and how long is the runway? | Founder + Claude (the shared business view) | Per-edit cost; burn % + runway-days per platform; consumption vs D2's demand model; telemetry's own volume | Daily glance (runway); weekly depth | Cap tuning (D8's valve); provider decisions (D3 §10 R1's reorders); the future paid-tier pricing (D3 §14's data) |
| **AI Quality** | Is the magic degrading? | Claude; founder at drift alerts | Benchmark score history per entry; drift alerts; fall-through + waste rates; cold-start p95 per entry | Weekly (the benchmark run's cadence — D3 §15.5) | Chain reorders (founder-signed, D3 R1); entry retirement; the R-D2-3 watch |
| **Infrastructure** | Are the vendors serving us? | Claude | Probe uptime/latency; backend cold-starts; queue depth; DB/storage op consumption | Continuous (prober) + session-start | Host/vendor exit triggers (D2 X4's tripwires); D11 runbook activations |
| **Privacy Compliance** | Are the promises mechanically true? | Founder + Claude (the audit view) | Sweep completions + reconciliation results; deletion audit counts by rule; PE4 redaction events (expected: zero); DPA re-verification calendar status | Weekly + quarterly review | The D4 §13.4 verification rhythm; the public claims' evidentiary basis (D15 O-5); incident disclosure duties (D4 §16) |

**Dashboard rules:** ownership — each dashboard has one owner (named above as primary audience) responsible for its OP7 hygiene (stale panels pruned, unconsulted views flagged at quarterly review); construction — dashboards are sink-side artifacts (PostHog views, Sentry filters, ledger SQL — §5 EO3's consumers-read-sinks), reproducible from documented queries (a dashboard lost to a vendor swap rebuilds from its definition — the catalog entry lists its panels' queries); no vanity — a panel without a supported decision is removed (the table's last column is the admission test).

## 13. Testing and verification

The observability system's own D16 tier — trust in signals is built the same way as trust in behavior:

| Test layer | What is verified | Method |
|---|---|---|
| **Schema validation** | Every registry entry's type ↔ declared fields agreement; forbidden-field absence (PE2's list as negative assertions); correlation-set closure (§4.2 — no undeclared ID fields anywhere) | Static analysis over the registry module + type-level tests (ADR-0001's compiler as first verifier) |
| **Event contract tests** | Emitted events match their registry shapes exactly (no extra fields, no type drift, schemaVer correctness) | The telemetry fake (OP9) captures; assertions compare against registry — runs inside every D9 action test |
| **Emission point tests** | Every documented emission obligation fires: D9 §6.2's lifecycle step, §6.6's failure duty, D7 EH-C3's router events, D3 P5's segment spans (asserted in adapter conformance — D3 §6.5), D4 §13's audit writes (in lifecycle tests) | Presence assertions in the owning suites (the emission is part of the behavior's contract — L1 §22 TE4) |
| **Pipeline tests** | Batching triggers (size/interval/idle), bounded-queue drop-oldest + dropped-count emission, retry bounds + jitter, beacon-class unload flush, backpressure shed activation | Unit tests on the service with injected clocks + scripted sink fakes (deterministic — SP2's inheritance) |
| **Sampling verification** | Always-collected classes bypass sampling (the closed list, §8.1); session-coherent funnel sampling (SA2); rate-config bounds respected; environment tagging present | Statistical assertions over scripted event streams + config-variation cases |
| **Privacy verification** | The full §11 stack: Layer 1–2 statically, Layer 3's dev-throw/prod-drop behavior, Layer 4's allowlist projection (scripted Sentry beforeSend cases including attack-shaped payloads), PE4's redaction-signals-defect wiring | The conformance suite's privacy family — joins D7 CT-C3/D9's persistence privacy tests as one privacy-assertion tier |
| **Alert verification** | Condition arithmetic (thresholds, min-sample floors, hysteresis), lifecycle transitions (§9.3's machine), dedup-by-condition-identity, suppression expiry | Unit tests on alert-condition logic with synthetic series (the conditions are code where they live — testable arithmetic, not dashboard clicks) |
| **Sink routing verification** | Category→sink fidelity (§3's taxonomy law): telemetry never reaches Sentry, audit never reaches vendors, ledger lines commit transactionally with jobs | Routing tests on both pipelines + the D16 transactional assertions (the ledger line exists iff the job commit exists — D3 §14 C4's cost-model tests extended) |

**Testing law:** the observability suite runs in the same CI tier as behavior tests (D11's pipeline) — signal correctness gates merges exactly like state correctness (a broken emission is a broken contract); the privacy family's failures are treated at D5-gate severity (blocking, no tolerance band — OP4 has no acceptable-drift class).

## 14. Failure modes

| # | Failure | Detection | Impact | Recovery | Prevention |
|---|---|---|---|---|---|
| OB-F1 | Vendor sink outage (PostHog/Sentry down) | Send failures in pipeline self-signals; prober unaffected | Signal loss window (at-most-once accepted — TP6); product unaffected (OP6) | Buffer-and-drop rides it out; sustained outage → single warn self-signal; backfill not attempted (honest gap in series) | TP3–TP5's bounded design; the custody split (critical truth is on our Postgres, not the vendor) |
| OB-F2 | Event loss (drops under pressure) | Dropped-count self-reporting (TP3) | Sampled-class gaps; funnel denominators note the loss window | Dynamic shed recovers headroom; rates re-stabilize | Always-collected class never queues behind sampled volume (priority lane in the batcher) |
| OB-F3 | Queue overflow (spike beyond bounds) | Dropped-count spike + shed-active signal | Same as OB-F2, larger window | Shed floor + spike passes | Bounded-by-design; ceilings sized against D2 §4.3's model with viral-multiple headroom |
| OB-F4 | Schema mismatch (emitter ahead of/behind consumers) | schemaVer count-and-drop alerts at derivation (§4.4) | Affected metric's series gaps for the mismatch window | Registry redeploy alignment; the overlap-window discipline for planned changes | One shared registry module (EO2) makes drift a build failure in the same repo — mismatch requires a partial deploy (D11's atomicity duty) |
| OB-F5 | Alert failure (condition doesn't fire / notification lost) | The weekly review's alert-history pass (silent conditions with moving metrics = the tell); P1 re-notify loop | A wall approached unwatched — the highest-stakes observability failure | Manual metric check → threshold/wiring fix + a test for the miss (§13's alert layer grows its corpus) | Alert-condition tests; the schedule-based escalation (§9.2 — humans check on rhythm, not only on push); the prober as independent witness for the down-hard class |
| OB-F6 | Clock skew (client clocks lie) | Server-received-at vs client-emitted-at divergence stats | Client-side durations unaffected (mono-clock deltas); cross-boundary sequencing noisy | Skew-tagged events; analyses prefer server timestamps for ordering, client deltas for durations | §4.1's client-clock tagging; segment spans are duration-based by design (D3 §12 — immune to absolute skew) |
| OB-F7 | Duplicate events (retry double-send) | Dedup-window stats at derivation where idempotent counting matters | Slight rate inflation in the affected window | Sink-side event-ID dedup for the always-collected class (batch IDs make retries idempotent) | TP4's single retry layer; batch-level IDs (the cheap 90% of exactly-once for the class that matters) |
| OB-F8 | Missing events (emission point silently removed) | Emission-point tests fail at merge (§13 — the primary net); metric flatlines flag at review (the runtime net) | A blind spot — the OB-F5 sibling | Restore emission + the test that should have existed | §13's presence assertions per documented obligation (the contract-coverage philosophy — D9 §14's enumerable completeness) |
| OB-F9 | Vendor terms/API change (sink swap forced) | Quarterly re-verification (D3/D4's rhythm) or breakage alerts | Migration window's history loss (accepted per §10's exit columns) | ADR-0010's adapter-class swap; schema travels; dashboards rebuild from documented queries | The custody split + sink-interface seam (EO3); §12's reproducible-dashboard rule |
| OB-F10 | Privacy violation (content reaches a signal) | PE4's redaction-as-defect alert; conformance suite; the quarterly audit checklist | **The severest class** — a promise breach (D4's incident path engages, §16's breach duty assessed) | Immediate: field killed at registry (fail-closed); vendor-side data deletion request per DPA; incident review → which layer failed → structural fix + test | The five-layer stack (§11.1); PE1's fail-closed allowlists; PE6's environment parity |

**Risk register updates (L4 intake on approval):** **New: R-D10-1 — Observability blind spots at low volume** (Technical): at MVP traffic (~100 DAU), many series lack statistical power — min-sample floors prevent noise-paging but also delay real detection; the mitigation is the schedule-based human rhythm (§9.2's reviews compensate for what thresholds can't see at small n) and the prober's volume-independent signals. Probability M / Impact M / Owner: Claude. **New: R-D10-2 — Telemetry vendor window vs decision horizon** (Product/cost): weeks-class retention on vendor sinks means long-horizon product questions (quarter-over-quarter retention) outlive their data; the mitigation is the monthly metric-summary snapshot (aggregates only, content-free) appended to the ledger's Postgres domain — a deliberate, tiny widening of our custody (founder-signed at first snapshot; D4 inventory row added). Probability M / Impact L-M / Owner: Founder (scope), Claude (mechanism). **R-D2-2 linkage:** ADR-0010's Proposed status (S3 verification pending) covers this document's vendor assumptions — quota values in §8's ceilings harden with that spike.

## 15. Operational governance

- **OG-1 — New event approval.** A new event requires: registry entry (name per §4.3's grammar, category, fields, schemaVer, sampling class), the PE5 minimization answer per field, its emission-point owner (EO1), and its §13 presence test — carried in the review packet (D0 §14). Events are the system's cheapest addition *by design* (the ceremony is one registry entry + one test) — friction lives at fields, not events (minimization pressure where it matters).
- **OG-2 — New metric approval.** The §7.1 catalog entry is the proposal: the question it answers (OP7's bar — "interesting" is not a question), source events, derivation, cardinality bounds, alert conditions if any. Metrics without named consumers at proposal are rejected (the dashboard/decision column must fill).
- **OG-3 — New dashboard approval.** The §12 table's shape: question, audience/owner, panels-with-queries, supported decisions. The seven-view set is expected to be stable — additions signal either a new question class (legitimate — the suite era will bring them) or view sprawl (the audit catches).
- **OG-4 — Schema evolution.** Additive field changes: free (registry + tests updated in the same change — L1 §23 DC3). Meaning/type changes: schemaVer bump + derivation-side handling + an overlap note in the catalog. Renames: emit-both window (OP10) → old name deprecated → removed. The forbidden-field list (PE2): founder-signed amendments only.
- **OG-5 — Deprecation policy.** Events: stop-emission after consumer check (no metric derives from it, no dashboard reads it) — the registry entry archives with a tombstone note (the name is never reused; history queries must stay interpretable). Metrics: §7.1's deprecated state (derivation stops, entry archived). Dashboards: owner's call at review, definition archived.
- **OG-6 — Quarterly review process.** Riding the established rhythm (D3 §16/D4 §13.4's calendar): the unconsulted-signal sweep (OP7 — flagged→confirmed-unused→deprecated); the vendor reconciliation (our ledger's burn vs vendor-reported usage — the C2 divergence check at the quarter scale); the DPA/terms re-verification (§10's sink law 3); the alert-history pass (thresholds tuned on the cycle data — §9.3's pattern history); the PE audit checklist (below).
- **OG-7 — Documentation ownership.** D10 owns the structural law + the catalog annex; the registry module is the code-adjacent truth (same-unit updates — SG-7's pattern); dashboard definitions live with the catalog entries; alert conditions live in code with their tests (documentation *is* the catalog entry's action pointer).
- **OG-8 — Audit checklist (the quarterly PE pass).** (1) Registry diff since last quarter reviewed against PE2/PE5? (2) Zero PE4 redaction events — or each investigated to root cause? (3) Sentry allowlist projection unchanged or amendments reviewed? (4) Correlation-set closure verified (no new ID-shaped fields)? (5) Environment tagging integrity spot-checked? (6) Vendor DPAs current? (7) The monthly-snapshot domain (R-D10-2) still aggregate-only? — seven questions, written answers, filed with the review (D0 §15's written-answer discipline).
- **OG-9 — Amendment rules.** D10's structures (taxonomy, event model, ownership rules, pipeline guarantees, the enforcement stack) amend via D0 §21 with founder sign-off; the catalog annex evolves by OG-1–OG-5's lighter process (it is the document's designed living surface); L2 records structural amendments; conflicts with upstream owners resolve by the §1.3 matrix (the concern's owner wins — D9 SG-9's pattern).

## 16. Governance summary

### 16.1 The core observability laws (the one-page constitution)

1. **Signals tell the truth or don't exist** (OP1): failures emit as loudly as successes; loss self-reports; no curated reality.
2. **The schema is the privacy mechanism** (OP4, §11): content is inexpressible by construction; five layers verify; redaction activity is itself a defect.
3. **One vocabulary, everywhere** (OP5, §4.3): dev, server, client, and production speak the cause-grammar; the SM3 buffer and PostHog read as one language.
4. **Emission points are architecture** (OP3, EO1): fixed lifecycle steps own every signal; ad-hoc `track()` calls don't exist.
5. **The product never waits for telemetry** (OP6, TP5): fire-and-forget, bounded queues, shed-before-block — with the one transactional exception (ledger + audit).
6. **Custody follows stakes** (§10's split): promise-proof and business economics live in our Postgres; vendors hold the observational and shallow.
7. **Every signal answers a named question** (OP7): catalog entries justify existence; unconsulted signals retire; alerts demand action or don't fire.
8. **The watchers are watched** (OP2, SA4): telemetry lives inside its own budgets, ceilings, and self-reporting.

### 16.2 Ownership summary

| Surface | Owner |
|---|---|
| Event vocabulary + schema registry | D10 (structure) · the registry module (code truth) |
| Client emission | D9 actions / D7 router / RUM sampler — per EO1 |
| Server emission | D1's modules per domain (EO4) |
| Pipeline (client + server) | The telemetry service (D7) / server buffers — TP/§6.3 rules |
| Metrics catalog + alert conditions | D10's annex; owners per entry |
| Dashboards | Named owner per view (§12) |
| Privacy enforcement | The five-layer stack (§11); founder signs PE2 changes |
| Verification | D16 (implements §13's matrix) |

### 16.3 The guarantees, consolidated

**Privacy:** content-free by type, schema, validation, scrubbing, and review (§11.1); pseudonymous IDs only, closed set (§4.2); no identity-joined cost or surveillance timelines (PE3, §3's fences). **Pipeline:** at-most-once with visible loss for the observational; transactional exactness for ledger and audit (TP6); bounded everything (TP3); product-safe always (OP6). **Metrics:** every series has a catalog entry, a question, and stable meaning (§7.1's versioning — no silent redefinition); cost truth survives vendor windows (our ledger). **Alerts:** actionable-only, priority-routed, deduplicated, hysteresis-recovered, bounded-suppression (§9); schedule-based human rhythm backstops low-volume blindness (R-D10-1's mitigation). **Testing:** eight verification layers (§13); privacy failures block at gate severity; emission obligations have presence tests. **Documentation:** the catalog annex is the living surface; the registry module is code-adjacent truth; same-unit updates (OG-7).

### 16.4 Governance checklist (the standing review card)

At every review touching signals: registry entry complete (OG-1)? minimization answered per field (PE5)? emission owner correct (EO1)? presence test written (§13)? category→sink routing lawful (§3)? sampling class declared (SA1)? catalog updated where metrics change (OG-2)? — and quarterly: the OG-8 seven-question audit, filed with written answers.

## 17. Decisions summary

| # | Decision | Rationale | Long-term consequence |
|---|---|---|---|
| D10-1 | Ten-principle observability philosophy (OP1–OP10): truthful, low-overhead, deterministic, privacy-first, unified-vocabulary, production-safe, minimal-noise, structured, testable, governed | L1 §20 specified for a two-person team on free tiers | Every future signal decision has a principled tiebreaker; the philosophy outlives every vendor |
| D10-2 | Eight-category taxonomy with fixed category→pipeline→sink routing | One classification answers storage, privacy, retention, and routing at once | New signals slot mechanically; routing disputes are lookups, not debates |
| D10-3 | One event envelope + closed correlation-ID set (sessionId/requestId/jobId/opToken/identityScope) | Join power bounded by privacy design (OP4's structural mechanism) | Diagnostic joins work forever; surveillance joins are impossible without visible amendment |
| D10-4 | The cause-grammar naming system (`domain.nounVerbed`) shared with D9's EV4 | One vocabulary from dev buffer to production sink (OP5) | Learn-once observability; grep-able history; the SM3↔production continuity |
| D10-5 | The shared schema registry as single vocabulary authority with versioned, additive-preferred evolution | OP8's structure + OP3's determinism need one source | Schema drift is a build failure, not a production mystery; conformance tests derive from types |
| D10-6 | Emission ownership at architectural homes (actions, router, adapter base, performing modules) — never components or services | One owner per fact = testable, deterministic emission (EO1/EO5) | Blind spots are merge failures (presence tests); proxy testimony never drifts |
| D10-7 | Two-pipeline design: batched at-most-once for observational signals; transactional exactness for ledger + audit | Delivery guarantees proportional to stakes (TP6) | Analytics loss is survivable and visible; cost/promise truth is never fabricated or lost |
| D10-8 | Bounded-everything pipeline: drop-oldest queues, self-reported loss, single retry layer, shed-before-block | OP6 — the instrument can never harm the patient | Viral spikes and sink outages degrade telemetry, never the product |
| D10-9 | Seven-category metrics model with catalog-mandatory entries, closed-enum cardinality, and new-name-on-meaning-change versioning | OP7's justified-existence + OP3's comparability | The metric set stays small, honest, and historically interpretable |
| D10-10 | The custody split: burn ledger, audit trail, and config history on our Postgres; observational signals on vendor sinks | Promise-proof and economics outlive vendor windows and swaps (L1 §16 CO2) | Vendor exits lose only shallow history; the business's numeric memory is sovereign |
| D10-11 | Always-collected vs sampled vs dynamically-shed sampling classes, session-coherent for funnels, with hard volume ceilings | OP1 (exactness where absence corrupts) + OP2 (economics) + SA4 (self-protection) | Free-tier telemetry survives growth; the funnel and refund math stay true at any scale |
| D10-12 | Three-priority alert architecture (P1/P2/P3) with action pointers, hysteresis, dedup-by-condition, bounded suppression, and schedule-based escalation | OP7's fatigue prevention sized for two people (§9) | Alerts stay believed; walls are approached watched; the rhythm compensates for small-n blindness |
| D10-13 | The five-layer privacy enforcement stack with fail-closed allowlists and redaction-as-defect | OP4 needs mechanism, not policy (D15 O-5's checkable claim) | "Even our telemetry can't see your photos" remains structurally true and provable |
| D10-14 | The absolute forbidden-field list (PE2), founder-signed amendments only | Some doors stay welded (L1 §7 PR3's posture) | No future convenience erodes the content-free guarantee silently |
| D10-15 | Seven standing dashboards, owner-assigned, decision-gated, query-reproducible | Dashboards answer questions; sprawl is pruned (§12's admission test) | The operational picture stays consumable by two humans; vendor swaps rebuild views from definitions |
| D10-16 | Eight-layer verification matrix run at behavior-test severity, privacy at gate severity | Signals decay like code without tests (OP9; L1 §22 TE4) | The observability system's trustworthiness is continuously proven, not assumed |
| D10-17 | Ten designed failure modes including privacy-violation as the severest class with its incident path | Failure design discipline applied to the instrument itself (L1 §14) | Observability failures are bounded, visible, and recoverable — never silent corrosion |
| D10-18 | Nine governance rules with the catalog as the designed living surface and quarterly review integration | OP10 — telemetry rots fastest without governance | The system breathes (cheap events, pruned signals) while its structure holds |

## 18. Approval record

| Field | Value |
|---|---|
| **Version** | 0.1.0 |
| **Status** | Draft — awaiting founder approval |
| **Review history** | Initial complete draft assembled across Parts 1–4 (2026-07-20); internal consistency pass against D3 §14, D4 §13/C5, D5 §17–18, D7 CB5/EH-C3, D9 §6.2/EV4, and ADR-0010 completed during drafting |
| **Approval owner** | Founder (per D0 §13; Claude prepares, never approves) |
| **Future amendment policy** | Structural changes (taxonomy, event model, ownership, pipeline guarantees, enforcement stack, PE2's list): D0 §21 with founder sign-off, L2-logged. The metrics catalog annex: OG-1–OG-5's lighter process. Vendor-dependent values (§8 ceilings, §10 retention windows): harden with D2 §10's S3 verification, BC-style dated evidence. Conflicts with upstream documents resolve per §1.3's responsibility matrix |

## 19. Changelog

- **v0.1.0 (2026-07-20)** — Initial complete draft of D10, the observability and telemetry architecture. **Part 1 (§1–5):** purpose with the three load-bearing facts (operating model, survival model, success model) and the eight-concern responsibility matrix; ten-principle philosophy (OP1–OP10) each with rule, rationale, and consequences; eight-category signal taxonomy with full per-category contracts and the category-determines-pipeline law; the event model (envelope, closed correlation-ID set, cause-grammar naming, shared schema registry with versioning, severity ladder, canonical examples); event ownership (producer map, EO1–EO5 including the different-facts rule and the write-only law). **Part 2 (§6–10):** the two-pipeline design (client batcher with TP1–TP6, server buffers with the transactional ledger/audit exception); metrics architecture (lifecycle/registry, seven categories with the canonical founding set, aggregation/retention/cardinality rules); sampling strategy (always-collected/sampled/shed matrix, SA1–SA4, forbidden patterns); alert architecture (philosophy, P1–P3 routing with schedule-based escalation, the lifecycle state machine with hysteresis and bounded suppression); sink architecture (four sinks with full contracts and the permanent custody split). **Part 3 (§11–15):** the five-layer privacy enforcement stack with PE1–PE6 (fail-closed allowlists, the absolute forbidden-field list, redaction-as-defect); seven standing dashboards with owners and decision gates; the eight-layer testing matrix with privacy at gate severity; ten failure modes with detection/impact/recovery/prevention plus two new L4 risks (low-volume blind spots; vendor-window vs decision horizon) and one linkage; nine operational governance rules including the quarterly audit checklist. **Part 4 (§16–19):** the governance summary (eight core laws, ownership table, consolidated guarantees, the standing review card); eighteen permanent decisions with rationale and long-term consequences; the approval record with amendment policy; this changelog. Written under D0 standards, L1 principles, and D1–D9/D15's architecture plus ADR-0010; awaiting founder review.

END OF D10

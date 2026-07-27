# D2 — Technology Stack & Architecture Decision Records

> **The technology constitution of EditFree.** This document selects every foundational technology and service behind D1's seams — each choice recorded as an ADR with its burn math, exit strategy, and verification method. Architecture-level choices bind on approval; named-vendor choices bind only after their verification spikes pass (§3, §10).

| Field | Value |
|---|---|
| **Document ID** | D2 |
| **Title** | Technology Stack & Architecture Decision Records |
| **Type** | Foundation (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 1 — Foundation |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [Architecture Plan v2.0](../02-architecture-plan.md) · [D0 Documentation Standards](D0-documentation-standards.md) · [L1 Engineering Principles](../living/L1-engineering-principles.md) · [D15 Competitor Research](D15-competitor-research.md) · [D1 System Architecture](D1-system-overview.md) |
| **Downstream** | D3 (provider adapters) · D4 (DB/storage mechanics) · D5 (budget feasibility) · D7 (client stack) · D8 (auth mechanics) · D10 (telemetry stack) · D11 (hosting/CI concretes) · D16 (test tooling context) · L4 (vendor risks) |
| **Last updated** | 2026-07-20 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Decision methodology](#3-decision-methodology)
4. [Evaluation criteria](#4-evaluation-criteria)
5. [Technology selection philosophy](#5-technology-selection-philosophy)
6. [Vendor neutrality and concentration policy](#6-vendor-neutrality-and-concentration-policy)
7. [Exit strategy policy](#7-exit-strategy-policy)
8. [ADR format and decision lifecycle](#8-adr-format-and-decision-lifecycle)
9. [Stack overview](#9-stack-overview)
10. [Verification plan: spikes and acceptance gates](#10-verification-plan-spikes-and-acceptance-gates)
11. [ADR-0001 — Language: TypeScript end to end](#11-adr-0001--language-typescript-end-to-end)
12. [ADR-0002 — Client framework and build tooling](#12-adr-0002--client-framework-and-build-tooling)
13. [ADR-0003 — Backend runtime and API framework](#13-adr-0003--backend-runtime-and-api-framework)
14. [ADR-0004 — Database: managed PostgreSQL](#14-adr-0004--database-managed-postgresql)
15. [ADR-0005 — Object storage: S3-compatible](#15-adr-0005--object-storage-s3-compatible)
16. [ADR-0006 — Job queue: database-backed for MVP](#16-adr-0006--job-queue-database-backed-for-mvp)
17. [ADR-0007 — AI inference providers: open-model chain](#17-adr-0007--ai-inference-providers-open-model-chain)
18. [ADR-0008 — Authentication provider](#18-adr-0008--authentication-provider)
19. [ADR-0009 — Hosting and CDN](#19-adr-0009--hosting-and-cdn)
20. [ADR-0010 — Observability and analytics](#20-adr-0010--observability-and-analytics)
21. [ADR-0011 — Repository and CI/CD](#21-adr-0011--repository-and-cicd)
22. [Consolidated exit map](#22-consolidated-exit-map)
23. [Risks raised to L4](#23-risks-raised-to-l4)
24. [Decisions summary and downstream consumption](#24-decisions-summary-and-downstream-consumption)
25. [Approval record](#25-approval-record)
26. [Changelog](#26-changelog)

---

## 1. Purpose

D1 named EditFree's components and drew seams around every external dependency (D1 A4). This document fills those seams: for each vendor class in D1's context diagram — and for the foundational technologies underneath our own code — it evaluates candidates, records the choice as an ADR, and prices the exit.

D2 answers, for every seam:

- **What fills it, and why that over the alternatives?** (the ADRs, §11–§21)
- **Does it survive our constraints?** The four L1 §25 gates — $0-fit, performance-fit, exit path, privacy — applied with burn math against the Brief's caps (§4).
- **How do we leave?** Every choice carries a concrete exit strategy (§7), refining its row in D1 §20's replaceability matrix.
- **How do we know it's true?** Every claim is tiered per D0 §35; vendor facts pending live verification are labeled and gated on spikes (§3, §10).

> **Why this matters:** Under the $0 constraint, service selection is existential (Architecture Plan, D2's charter): the wrong free tier means a rebuild or a surprise bill, and an unverified "free" is a time bomb (L1 §16 CO5). D2 is also the project's primary teaching artifact — every "why X over Y" is written so the founder learns to think like a CTO while approving like one.

## 2. Scope

**In scope.** Technology and vendor selection for every D1 seam and foundation: programming language, client framework and build tooling, backend runtime and API framework, database, object storage, job queue, AI inference providers, auth provider, hosting/CDN, observability/analytics, and repository/CI. Plus the selection *system* itself: methodology, criteria, neutrality and exit policies, and the verification plan.

**Out of scope.** How each technology is *used* (D3, D4, D7, D8, D11 own their domains' designs); numeric performance budgets (D5); minor libraries — utilities below the "foundation" bar are Decision-Log-line choices during build (D0 §18's threshold), not D2 ADRs; anything on the anti-goals list (L1 §29 AP1/AP3 territory needs no stack).

**Binding force.** Approved architecture-level decisions (§8's two-tier system) bind all implementation. No foundational technology outside this document's ADRs may enter the codebase without a new ADR through D0 §16's process — the stack grows by decision, never by `npm install` drift (L1 §5 S3, §21 MT5).

## 3. Decision methodology

How every choice in this document was made — and how its confidence is labeled:

1. **Requirements from D1, not from candidates.** Each seam's requirements were extracted from D1 (interface shape, replaceability class, failure behavior) and the Brief (cost, privacy, India) *before* candidates were compared — the seam defines the vendor, never the reverse (L1 §10 RC2).
2. **Gates before weights.** Candidates failing any L1 §25 gate (TS1–TS4, operationalized in §4) were disqualified before scoring; only gate-passers were weighed on TS5–TS8. This kills hype and sunk-cost debates structurally (L1 §29 AP4).
3. **Demand-side math is ours; supply-side facts are the vendors'.** Our load model (§4.3) derives from the Brief's caps and success metric — it is firm evidence (D0 tier 1–2). Vendor quotas, prices, and terms are external facts that decay; where live verification was unavailable this session, they carry the *[K-2025]* assumption tag (D0 §36 A1; same protocol as D15 §4) and **must be re-verified before their ADRs harden** (§10).
4. **Two-tier confidence, honestly labeled (D0 §35 E2; L1 §29 AP15):**
   - **Architecture-level decisions** (a SQL database; S3-compatible storage; TypeScript; DB-as-queue) rest on stable, well-established knowledge → status **Accepted on D2 approval**.
   - **Named-vendor selections** (which Postgres host; which inference platform) rest on decaying market facts → status **Proposed**, hardening to Accepted only when their verification spike (§10) passes with dated evidence.
5. **Spikes are the arbiter where stakes are high** (L1 §24 DP3): the three Architecture-Plan spikes (cutout quality, India latency, quota burn) plus D15's V0/V1 verification passes are scheduled in §10; Proposed ADRs name the spike results that would change the recommendation.
6. **Everything recorded** (TS9): each ADR carries the full founder-required field set (§8); rejected candidates keep their reasons so future revisits start informed (L1 §37 TO4).

## 4. Evaluation criteria

### 4.1 The four gates (fail any → disqualified)

Operationalized from L1 §25 for this document's evaluations:

| Gate | Operational test |
|---|---|
| **G1 — $0-fit** (TS1) | Free tier exists; commercial use permitted by terms; §4.3's demand model fits inside the quota with ≥2× headroom at MVP scale; paid step is rational (L1 §16 CO6: no 100× cliffs) |
| **G2 — Performance-fit** (TS2) | Client-side: fits D5's byte-budget class (D15 §16's bar: Photopea-class load). Server-side: no structural violation of the round-trip theater (D1 §16.3); India latency plausible (G4-adjacent, measured in spike S2) |
| **G3 — Exit path** (TS3) | A concrete exit exists in Adapter-or-better class for vendors (D1 §20's classes); or, for foundations, a planned-migration path with a named verification net |
| **G4 — Privacy-fit** (TS4) | For anything touching user content: retention/training terms compatible with L1 §7 PR3 (never train, bounded retention) — verified per provider before adapter work (D1 §15) |

### 4.2 Weighted criteria (rank gate-passers)

**W1 — Boring wins** (TS5): maturity, known failure modes. **W2 — Maintained & mainstream** (TS6): active project, real docs, big community. **W3 — AI-legible** (TS7): well-represented in Claude's working knowledge — a genuine velocity criterion for this team, weighed openly. **W4 — India performance** (TS8): edge presence/region proximity, pending S2's measurements. **W5 — Consolidation risk** (§6's policy): does this choice deepen dependence on an already-chosen vendor?

### 4.3 The demand model (our side of every burn calculation)

Derived from the Brief — firm evidence, reused by every ADR's burn math:

| Variable | Value | Derivation |
|---|---|---|
| MVP success scale | 1,000 MAU | Brief §12's 6-month metric |
| Daily actives | ~100 DAU | Assumption: ~10% DAU/MAU for a utility tool (D0 §36-labeled; conservative for burn purposes) |
| AI edits/day | ~300/day | 100 DAU × ~3 AI ops average (caps: 5 anon / 20 free bound the tail) |
| AI edits/month | **~9,000/month** | The number every inference quota is tested against |
| Upload volume | ~1.5 GB/day | ~300 images × ~5 MB post-preprocessing (D1 §8's downscale) |
| Storage at rest | ~10–15 GB steady | Hours-scale anonymous TTL + 7-day signed-in window (D1 §15) keeps residency low — privacy as thrift (L1 §7) |
| Egress | ~2–3 GB/day | Results + exports via pre-signed GETs (D1 A6) |

**Rule:** every vendor ADR's burn section divides the vendor's *[verified]* quota by this model and states the headroom multiple. Headroom < 2× fails G1; headroom < 5× raises an L4 watch entry (§23).

## 5. Technology selection philosophy

Five commitments governing every choice below — the L1 constitution applied to shopping:

1. **The seam is permanent; the vendor is a guest** (D1 A4). We select vendors *into* interfaces we own. Consequence: candidate quality is judged partly by how cleanly it fits behind the seam — a spectacular service that resists abstraction loses to a good one that doesn't (L1 §8 V1, §10 RC2).
2. **Boring is a feature** (L1 §25 TS5). Every choice below favors the technology whose failure modes are documented folklore over the one whose benchmarks are press releases. A two-person team debugging novelty at 1am is the costliest line item in this stack (L1 §5 S1).
3. **One brain, one language, few moving parts** (L1 §21 MT3, §5). The stack minimizes context-switching for its two builders: one language end to end where feasible, one database, one deployable (D1 A1), tooling that Claude wields reliably across memoryless sessions (TS7 — stated openly as a criterion, per L1 §25).
4. **Standards are the exits** (L1 §26). Where an open or de-facto standard exists — SQL, S3 API, OAuth/OIDC, OpenAPI, POSIX-ish runtimes — we buy implementations of the standard, never the vendor's private dialect (OS1; D1 A7). Exit strategies below lean on this repeatedly.
5. **Free today must be sane tomorrow** (L1 §16 CO6). Every free tier is evaluated with its paid ladder: the question is never "is it free?" but "what does success cost here, and is that a rational bill?" — G1's cliff test.

## 6. Vendor neutrality and concentration policy

Multi-product vendors (one company offering DB + auth + storage + hosting) tempt consolidation: one dashboard, one bill, integrated docs. Consolidation is also concentrated counterparty risk — one pricing change, outage, or acquisition hits multiple seams simultaneously. The policy:

- **N1 — Neutrality at the seam.** No product code may know which vendor fills a seam (D1 B4). This holds *even when* two seams happen to share a vendor — the seams stay separate in code, so un-consolidating later is an adapter job, not surgery.
- **N2 — Concentration is allowed only with eyes open.** Sharing a vendor across seams is permitted when it wins on the §4 criteria *and* the ADR explicitly: (a) names the concentration, (b) confirms each seam's exit remains independently exercisable (one seam can leave without the others), and (c) raises a consolidated-counterparty entry in L4 (§23).
- **N3 — Concentration ceiling.** No single external company may stand behind more than **two** of D1 §20's seven swappable subsystems without explicit founder sign-off recorded in the ADR — the two-person team's blast-radius rule.
- **N4 — No exclusive-ecosystem features.** Vendor capabilities that only work inside that vendor's ecosystem (proprietary function triggers, private auth hooks) are refused on critical paths per L1 §8 V4, whatever the convenience.

**Why this policy exists:** D15 §5's free-tier squeeze is company-level, not product-level — when a vendor turns the screws, it turns them everywhere at once. **Trade-off accepted:** we forgo some genuine integration convenience and occasionally run two dashboards where one would do (L1 §8's insurance premium).

## 7. Exit strategy policy

Every vendor ADR's exit section must satisfy these rules — the operational form of L1 §8 V3 and D1 §20's standing rule:

- **X1 — Concrete, not aspirational.** An exit names: the replacement class (not necessarily a specific vendor), what moves (data, config, adapters), the verification net that proves the swap safe (L1 §10 RC3), and an honest duration class (D1 §20's Config / Adapter / Migration scale).
- **X2 — Data first.** Every exit begins with "our data leaves cleanly": standard formats (SQL dump, S3 object copy, OIDC-portable identities) per L1 §26 OS4. A vendor whose data export is obstructed fails G3 outright.
- **X3 — Rehearsal where cheap.** Exits that can be partially rehearsed at near-zero cost (restoring a DB dump elsewhere; pointing the storage adapter at a second S3 endpoint in a test) are rehearsed during the build phase (D12 schedules; L1 §28 MG1's spirit).
- **X4 — Triggers are named.** Each ADR states what would *activate* its exit: quota cut below headroom floor, terms change violating G4, price cliff, sunset notice, or sustained SLO failure — so the decision to leave is pre-made and calm (L1 §24 DP6), not improvised in crisis.
- **X5 — The matrix stays current.** Each ADR refines its D1 §20 row; any choice that would degrade a row's cost class requires the D1 amendment path (D0 §21) with founder sign-off — vendor convenience never silently erodes replaceability.

## 8. ADR format and decision lifecycle

### 8.1 Where D2's ADRs live

Per the Architecture Plan, D2 *is* the ADR set for foundational technology: ADR-0001 through ADR-0011 live in this document as its core content — one home, no copies (D0 P5). The `docs/architecture/adr/` directory (D0 R7.1) begins service with **ADR-0012**: all *future* significant decisions (build-phase and beyond) are individual files there, indexed in L2. On D2's approval, L2 receives one pointer entry per embedded ADR so the Decision Log remains the complete chronological index (D0 R16.5).

### 8.2 The D2 ADR profile

Each ADR below extends D0 §17's canonical template with the founder-mandated fields for this document. The section order per ADR:

| Field | Content rule |
|---|---|
| **Status** | Accepted on approval (architecture-level) or Proposed → spike-gated (named-vendor), per §3.4 |
| **Problem** | The seam/need in one paragraph, citing its D1 decision IDs (A1–A10) and subsystem (S1–S7) |
| **Decision** | The choice, one or two sentences, active voice |
| **Why chosen** | Rationale against §4's gates and weights; burn math against §4.3 where costs apply |
| **Alternatives considered** | Each with its disqualifying gate or losing weight — reasons preserved (L1 §37 TO4) |
| **Trade-offs accepted** | What this costs us, named plainly (D0 §37; never "none") |
| **Exit strategy** | Per §7's X-rules: replacement class, what moves, net, duration class, triggers |
| **Verification method** | The spike/test/evidence that hardens or would reverse this decision (D0 §35) |
| **Related D1 decisions** | The A-IDs and S-IDs this choice implements |
| **Downstream documents** | Who consumes this choice |

### 8.3 Decision lifecycle

```mermaid
stateDiagram-v2
    [*] --> Proposed: Drafted in D2 with [K-2025] facts where unverified
    Proposed --> Accepted: Verification spike passes (dated evidence, §10)
    Proposed --> Revised: Spike contradicts recommendation → ADR updated, re-reviewed
    Accepted --> Superseded: Exit trigger fires (X4) → successor ADR in adr/
    Revised --> Accepted: Founder approves revised choice
```

Architecture-level ADRs skip the spike gate (their evidence is stable) and are Accepted at D2 approval. All lifecycle transitions follow D0 §16's immutability rules: Accepted ADRs are never edited into new decisions — they are superseded (D0 R16.2), and every transition gets an L2 line.

> **Note:** This two-tier lifecycle is D2's honesty mechanism. It lets the founder approve the *architecture* of the stack now while the market facts that pick specific vendors are verified with dated evidence — no decision rests on an unverified "free tier" (L1 §16 CO5, §29 AP15).

## 9. Stack overview

The whole stack at a glance — each row is an ADR below; status per §3.4's two tiers:

| Layer / seam (D1) | Architecture-level decision | Named selection | Status | ADR |
|---|---|---|---|---|
| Language (all code) | TypeScript end to end | TypeScript LTS toolchain | **Accepted** | 0001 |
| Client framework (S1) | React-model components, byte-budgeted | Preact + Vite | Accepted / **Proposed** (bundle spike) | 0002 |
| Backend runtime (S2–S6 host) | Node.js LTS, one deployable (D1 A1) | Hono framework | **Accepted** | 0003 |
| Database (B2 data) | Managed PostgreSQL (SQL standard) | Host: spike-gated candidates | Accepted / **Proposed** | 0004 |
| Object storage (S5's vendor) | S3-compatible API (D1 A7) | Cloudflare R2 (leading candidate) | Accepted / **Proposed** | 0005 |
| Job queue (S3's backbone) | Database-backed queue for MVP | Postgres SKIP LOCKED pattern | **Accepted** | 0006 |
| AI inference (S4's vendors) | Open-weight cutout models across ≥2 hosted platforms | Chain: spike-gated candidates | Accepted / **Proposed** | 0007 |
| Auth (S7's mechanics) | Self-hosted OIDC/email auth library; anonymous tokens ours | Library: spike-gated | Accepted / **Proposed** | 0008 |
| Hosting + CDN | Static client on CDN; containerized backend (portable image) | Client: CF Pages; backend: spike-gated | Accepted / **Proposed** | 0009 |
| Observability (D10's stack) | Standard-shaped events; minimal set | PostHog + Sentry + uptime ping | **Proposed** | 0010 |
| Repo + CI/CD | Git on GitHub; Actions CI with perf gate | GitHub + Actions | **Accepted** | 0011 |

## 10. Verification plan: spikes and acceptance gates

The evidence machine that hardens every Proposed row (§3.4; L1 §24 DP3). All spikes are disposable half-day experiments (Architecture Plan §8); findings get dated entries in the relevant ADR and L2.

| Spike | Question it answers | Feeds | Gate it operates |
|---|---|---|---|
| **S1 — Cutout quality** | Which candidate models/platforms clear the quality bar on the India-representative benchmark set (D3/D17)? | ADR-0007 chain order; D3 | G2/quality; L1 §18 AI2 |
| **S2 — India latency & cold starts** | Real round-trip and cold-start times from an India vantage: inference platforms, backend hosts, storage endpoints | ADR-0007, 0009, 0005; D5 baselines | G2; W4 (TS8) |
| **S3 — Quota burn verification** | Each candidate's *actual, dated* free-tier terms and quotas vs §4.3's demand model (≥2× headroom rule) | ADR-0004, 0005, 0007, 0009, 0010 | G1; L1 §16 CO1/CO5 |
| **S4 — Auth library integration** | Selected auth library integrates cleanly with our session seam and anonymous-upgrade flow (D1 §13) in a throwaway harness | ADR-0008; D8 | G3; L1 §17 |
| **V0 / V1 (shared with D15)** | Competitor performance measurement; market-fact verification | D5 baselines; D15 §25 | D15's protocol |

**Acceptance gates.** A Proposed ADR hardens to Accepted only when: (1) its spike(s) pass with dated tier-1/tier-3 evidence replacing every *[K-2025]* tag it depends on; (2) burn headroom ≥2× confirmed (G1); (3) privacy terms verified where G4 applies; (4) the founder signs the hardened status (D0 R13.1). A failed spike moves the ADR to Revised with the next candidate promoted — the chain structure (§17) means no single failure blocks the build. **Scheduling:** S1–S4 run as the first work items after Gate 1 approval, before any dependent build milestone (D12 sequences).

## 11. ADR-0001 — Language: TypeScript end to end

**Status:** Accepted (architecture-level).

**Problem.** D1 A1's modular monolith and A2's smart-thin client mean one team maintains code on both sides of the API contract (D6). Two languages would double the context-switching, tooling, and convention surface for a two-person team whose continuity mechanism is written convention (L1 §21's memoryless-sessions premise).

**Decision.** TypeScript everywhere: client (S1), backend (S2–S6), tooling, and tests — one language, strict mode, shared types for API contracts.

**Why chosen.** G1–G4: free, fast enough everywhere we run it, no vendor (a language standard toolchain), no privacy surface. Weights: the most mainstream full-stack choice alive (W2); boring in the best sense (W1); the single strongest TS7 option — Claude's reliability in TypeScript is a measured daily reality for this team; typed contracts across the API seam catch drift at compile time, which is D6's contract-first principle (L1 §11 AF3) enforced for free.

**Alternatives considered.** *JavaScript (untyped):* loses contract enforcement and refactor safety that a memoryless maintainer depends on — rejected (L1 §21 MT1). *Python backend + TS client:* strong AI ecosystem, but splits the brain, doubles conventions, and our AI work is API calls to hosted models (D1 §11), not local ML — rejected (§5.3). *Go/Rust backend:* performance we don't need at MVP scale (L1 §29 AP2's spirit), at real cost to iteration speed and TS7 — rejected.

**Trade-offs accepted.** Node-class backend performance ceilings (irrelevant at 10× build scale, D1 §17); TypeScript build-step complexity (mitigated by mainstream tooling, ADR-0002/0003).

**Exit strategy (X1–X5).** Languages exit by module, not by flag day: D1's module boundaries (B1–B2) mean any future module could be written in another language behind the same interfaces if a measured need arises (Migration class; the boundaries are the net). Trigger: a measured, sustained performance wall that config and algorithmic fixes cannot clear (L1 CP4). Data: n/a (no vendor data).

**Verification method.** None needed — stable-knowledge decision (§3.4); its daily verification is the build itself.

**Related D1 decisions.** A1, A2, A3 (typed job contracts). **Downstream:** D6 (shared contract types), D7, D16 (test tooling), D14 (prompt cards target TS).

## 12. ADR-0002 — Client framework and build tooling

**Status:** Architecture level **Accepted** (React-model components, byte-budgeted); named selection **Proposed** (Preact + Vite), hardened by the bundle-budget check in S2's measurement pass.

**Problem.** S1 must deliver an editor that loads in the Photopea–Remove.bg class on reference hardware (D1 §16.1; D15 §16's bar) — while D5's byte budget charges every framework kilobyte against our identity (L1 §6 PF2). Simultaneously, the component model must be mainstream enough for velocity across memoryless sessions (TS7).

**Decision.** Component architecture follows the React programming model (the industry's dominant component paradigm); the shipped implementation is **Preact** (React-compatible API at a fraction of the runtime weight), built with **Vite**. Canvas/editor rendering uses native browser APIs, not a framework concern (L1 §26 OS5; D7 designs it).

**Why chosen.** G2 is the forcing gate: React-the-library's runtime weight is a meaningful slice of a Photopea-class budget before any product code, while Preact's React-compatible surface delivers the same programming model in a runtime an order of magnitude smaller *[stable public characteristic; exact numbers land in D5's measured budget]*. TS7 is preserved because the *model* is React's — patterns, docs, and Claude-fluency transfer nearly 1:1. Vite: the mainstream, fast, boring build default (W1/W2). This is L1 §4's conflict resolution live: performance (Brief promise) beats maximal ecosystem convenience, while the React-model choice keeps the boring-wins weight.

**Alternatives considered.** *React itself:* maximal ecosystem and TS7, but pays real bytes for capabilities (concurrent features, broad compat) our editor doesn't need — rejected on G2 unless S2's measurements surprise us (the ADR's revision trigger). *Svelte/SolidJS:* excellent size/perf, but a different mental model with thinner Claude-fluency and smaller ecosystems (W2/TS7) — rejected as novelty cost without a gate win over Preact (L1 §25 TS5). *No framework (vanilla):* maximal lightness, but hand-rolled component state at editor complexity is where solo projects drown (L1 §5 S5 violated in the other direction) — rejected.

**Trade-offs accepted.** Preact-React compat has documented edge cases (some React ecosystem packages need shims — we minimize dependencies anyway per L1 §21 MT5); we forgo React's newest primitives; a future move *to* React remains open (compat API = cheap migration) if the budget ever allows and a need appears.

**Exit strategy.** Replacement class: React (near-drop-in via compat, Adapter–Migration) or another component library (Migration). What moves: component layer only — the edit engine and canvas code are framework-independent by design (D7's seam; D1 §21). Net: D16's component and e2e tests + D5's CI budget gate. Triggers: compat friction exceeding its worth, or Preact maintenance decay (W2 watch). D1 §20 note: S1 remains "internal — planned migration" class; this ADR does not degrade it (X5).

**Verification method.** S2 pass includes a hello-editor bundle measurement on the reference profile proving the framework fits D5's class; D5 then sets the binding number.

**Related D1 decisions.** A2 (thin client), A10 (engine seam framework-independence). **Downstream:** D5 (budget), D7 (client architecture), D13 (component specs), D16 (test tooling).

## 13. ADR-0003 — Backend runtime and API framework

**Status:** Accepted (architecture-level; framework is a low-stakes internal library per D1 B-rules).

**Problem.** One deployable hosts S2–S6 (D1 A1): it must run TypeScript (ADR-0001), deploy as a portable container (ADR-0009's architecture), start fast on modest free-tier compute, and keep the Gateway's contract implementation (D6) clean.

**Decision.** **Node.js (current LTS)** as runtime; **Hono** as the HTTP framework, chosen for its Web-Standards foundation (Request/Response APIs) and runtime portability.

**Why chosen.** Node: the boring, mainstream, maximally TS7-legible host for TypeScript (W1–W3); free-tier container hosts support it universally (G1); performance ceilings are irrelevant at build scale (D1 §17). Hono: built on *web-standard* request/response rather than Node-proprietary idioms — which means the framework itself follows L1 §26 (standards are exits): the same code runs on Node, edge runtimes, and alternatives, keeping ADR-0009's host options maximally open. It is small, actively maintained, TypeScript-first (W2), and — because D1 B4 keeps all framework knowledge inside the Gateway module — swappable at Adapter class regardless.

**Alternatives considered.** *Fastify/Express:* equally boring and mainstream; rejected only on the portability edge — they bind to Node's proprietary HTTP model, narrowing ADR-0009's host flexibility; Fastify remains the named fallback if Hono friction appears. *Bun/Deno runtimes:* attractive speed/DX, but younger operational track records on free hosts (W1) — revisit trigger: mainstream free-tier support matures. *Serverless-functions-only (no server):* function platforms' execution limits fit poorly with worker loops (S3/S4's job pulls, D1 §5) and would fragment the modular monolith — rejected (D1 A1).

**Trade-offs accepted.** Hono's ecosystem is smaller than Express's (mitigated: we need little from a framework — validation, routing; the modules do the work); Node's cold-start weight on scale-to-zero hosts is real and measured in S2 (ADR-0009's shared concern).

**Exit strategy.** Framework: Adapter class — Gateway-internal, standard-shaped handlers port mechanically; net = D16's contract tests (the API behaves identically or the suite says otherwise). Runtime: Migration class via the container seam (ADR-0009) — the image runs wherever Node runs. Triggers: framework abandonment (W2 watch); runtime host constraints. Data: n/a.

**Verification method.** Contract-test suite green on the assembled skeleton (first build milestone); S2 measures cold-start contribution.

**Related D1 decisions.** A1 (one deployable), A3 (job endpoints), A5 (Gateway as enforcement home). **Downstream:** D6 (implementation home), D11 (container/deploy), D16.

## 14. ADR-0004 — Database: managed PostgreSQL

**Status:** Architecture level **Accepted** (managed PostgreSQL); named host **Proposed** (S3 spike selects among verified candidates).

**Problem.** B2's module data — job records (S3), counters (S6), identities (S7), project metadata (S5) — needs one transactional SQL store (D1 A7): small in volume (no image content ever, D1 §12's system-data class), critical in correctness (counters are the business model; fail-closed depends on it, D1 F6).

**Decision.** **PostgreSQL**, consumed as a managed free-tier service, accessed through standard SQL with a thin data layer per module (B2's ownership lines). The specific host is selected by S3's verified burn math among *[K-2025]* candidates: Neon, Supabase (database product only, per §6 N2 scrutiny), and equivalents current at verification time.

**Why chosen.** G1: our system data at MVP scale is megabytes, not gigabytes (1K MAU × small rows; content lives in object storage) — every serious candidate's free tier fits with ≥10× headroom *[shape is firm; exact quotas verified in S3]*. G3: Postgres is the SQL standard's strongest open implementation — `pg_dump` restores anywhere, including self-hosted (X2's cleanest case; L1 §26 OS1). W1–W3: the boring default of the entire industry, maximal Claude-fluency. It also carries ADR-0006 (queue) for free, deleting a vendor class.

**Alternatives considered.** *SQLite (embedded, e.g. litefs/turso-class):* beautifully simple, but multi-writer patterns under a container host plus a separate worker loop add exactly the novelty risk we refuse (W1) — rejected for MVP; revisit if the deployment shape ever makes it natural. *MySQL:* peer-class; Postgres wins on W3 and on queue-pattern ergonomics (SKIP LOCKED maturity) — margin call, recorded honestly. *NoSQL document stores:* our data is relational (identities↔counters↔jobs) and transactional; schema flexibility is a cost here, not a benefit — rejected (L1 §5).

**Trade-offs accepted.** Managed free tiers impose sleep/size/connection quirks (S3 verifies each candidate's; connection pooling posture lands in D4); a second data system (object storage) already exists per D1 A7 — accepted as the two-primitive minimum.

**Exit strategy.** Migration class (D1 §20's row): `pg_dump` → restore at successor (managed or self-hosted), repoint connection config; expand-and-contract for zero-loss cutover (L1 §28 MG2/MG3). Net: migration tests + counter reconciliation (D1 §20). Rehearsal: dump-restore drill during build (X3 — cheap). Triggers: free-tier sunset/shrink below 2× headroom (X4), sustained availability failures (D1 F6's frequency), terms drift.

**Verification method.** S3: dated quota/terms table for candidates; selection recorded with evidence; D4 then designs the schema against the chosen host's verified profile.

**Related D1 decisions.** A7 (two primitives), A8 (fail-closed counters), A1 (one DB). **Downstream:** D4 (schema/lifecycle), D8 (counters), D3 (job records), D6 (resource backing), ADR-0006.

## 15. ADR-0005 — Object storage: S3-compatible

**Status:** Architecture level **Accepted** (S3-compatible, per D1 A7 and D0 §44's worked precedent); named vendor **Proposed** — leading candidate **Cloudflare R2**, hardened by S2/S3.

**Problem.** S5 needs working-object storage (D1 §12): pre-signed PUT/GET (D1 A6), platform lifecycle/TTL rules (D1 §15's mechanical deletion), India-acceptable latency, and — the sharp constraint — egress economics that survive our byte-heavy flows (§4.3: 60–90 GB/month egress at MVP scale, growing with success).

**Decision.** S3-compatible object storage consumed exclusively through the S3 API behind the storage seam. Leading candidate: **Cloudflare R2** — selected provisionally on its structural property of **zero egress fees** plus S3 compatibility *[K-2025; S3 spike verifies current terms: ~10 GB-month free storage, free egress, operation-count quotas]*.

**Why chosen.** G1 with the egress lens: storage-at-rest is small for us (10–15 GB steady, thanks to deletion clocks — D1 §18.1), but egress *scales with success*; most S3-compatible free tiers meter egress tightly, making R2's zero-egress model the rare quota that gets *safer* as we grow (L1 §16 CO6's anti-cliff test, passed structurally). G2/W4: global edge presence with India POPs *[S2 measures]*. G3: the S3 API is the exit (L1 §26 OS1) — the vendor is a config value plus an object copy (D1 §20's row). G4: standard object storage; our TTLs and terms do the privacy work (D1 §15).

**Alternatives considered.** *Backblaze B2:* honest free tier (10 GB + daily egress allowance *[K-2025]*), S3-compatible, boring — the named fallback; loses on egress headroom at growth and India edge posture *[S2 verifies]*. *AWS S3 proper:* the standard's home, but free tier is 12-month-limited and egress billing is exactly the cliff we refuse — rejected on G1. *Host-bundled storage (e.g. Supabase storage):* would deepen single-vendor concentration against §6 N2 and speak a wrapper API over S3 — rejected (N4's spirit).

**Trade-offs accepted.** R2 deepens potential Cloudflare concentration (with ADR-0009's Pages and possibly ADR-0007 — §6 N3 accounting in §23); operation-count quotas need monitoring (D10); S3-compat dialects have small edges (multipart, checksums) our thin adapter absorbs (L1 §10 RC4).

**Exit strategy.** Adapter→Migration class (D1 §20): stand up successor bucket (B2 or any S3-compatible), dual-write or copy (expand-contract, L1 §28), flip endpoint config, verify by lifecycle audit + object-count reconciliation (net: D4's audit + D16 migration tests). Rehearsal: point the adapter at a second endpoint in a test environment during build (X3 — near-free). Triggers: egress-fee introduction (the structural reason inverted), quota cut below 2× headroom, India latency regression past D5's budget (X4).

**Verification method.** S3 spike: dated R2/B2 terms table + our burn model; S2: pre-signed PUT/GET latency from India vantage. Both must pass before Accepted.

**Related D1 decisions.** A6 (direct byte path), A7 (S3-compatible mandate), A5 (TTL enforcement home). **Downstream:** D4 (lifecycle rules), D5 (byte-path budgets), D9 (pre-signed scoping), D10 (egress/ops burn), D11.

## 16. ADR-0006 — Job queue: database-backed for MVP

**Status:** Accepted (architecture-level; pattern choice inside already-selected components).

**Problem.** S3 (Job Orchestrator) needs a queue: at-least-once delivery to workers, visibility timeout semantics, bounded retries and dead-lettering (D1 A3, F1–F2), at ~300 jobs/day MVP scale (§4.3) — four orders of magnitude below where dedicated queue infrastructure earns its complexity.

**Decision.** The job queue is **a Postgres table** worked via the mature `SELECT … FOR UPDATE SKIP LOCKED` pattern — jobs as rows, states as columns, workers as polling consumers — behind the queue seam D1 §20 already mandates.

**Why chosen.** L1 §5's cleanest demonstration in the stack: zero new vendors, zero new failure domains (the DB is already load-bearing for job *records* — D1 B2 puts queue state and job state in one transactional home, deleting a whole class of dual-write bugs), one fewer G1 quota to monitor, and the pattern is decades-boring (W1) with deep Postgres support (W3). At 300 jobs/day, a dedicated broker is architecture cosplay (L1 §29 AP1's spirit). The seam keeps the upgrade path clean: workers consume *our* queue interface (D1 §20's row), so outgrowing this is an Adapter-class swap, pre-designed.

**Alternatives considered.** *Hosted queue (SQS-class, Upstash-class):* real queue semantics, but a new vendor, new quota, new failure domain for load we can measure on one hand — rejected at MVP (L1 §15 SC5); it is the named successor when triggers fire. *Redis-based queues:* adds a Redis dependency (new vendor + memory-store semantics) for the same verdict — rejected. *In-process job execution (no queue):* couples API availability to inference latency, violating D1 A3 outright — rejected.

**Trade-offs accepted.** Polling latency (seconds-class job pickup — invisible under AI inference times); queue load rides the DB's free tier (monitored via D10; §4.3 says trivially); this is the textbook "right until measured otherwise" decision — L2 logs it with its revisit trigger.

**Exit strategy.** Adapter class per D1 §20's workers/queue row: implement the queue interface against the successor, drain-and-switch (run old rows to empty while new jobs route to the successor), verify with job-lifecycle + idempotency tests (the row's named net). Trigger (X4, measured per L1 CP4): sustained queue depth breaching D5's job-pickup budget, or job volume approaching DB free-tier operational limits (D10 alert).

**Verification method.** D16's job-lifecycle tests (states, retries, dead-letter, idempotent re-enqueue) — the same net that makes the future swap safe (L1 §10 RC3).

**Related D1 decisions.** A3 (async backbone), A1 (no new deployables), A7 (no third data primitive). **Downstream:** D3 (job state machine on this substrate), D10 (depth/latency metrics), D16.

## 17. ADR-0007 — AI inference providers: open-model chain

**Status:** Architecture level **Accepted** (open-weight models via ≥2 hosted inference platforms in a fallback chain); chain membership and order **Proposed** — hardened by S1 (quality) + S2 (latency) + S3 (burn/terms).

**Problem.** S4 needs providers for the operation vocabulary (D1 §11: removeBackground, enhance, eraseObject) that clear four simultaneous bars: benchmark quality on India-representative content (L1 §18 AI2), G4's never-train/no-retention privacy gate (D1 §15), G1 burn math against ~9,000 edits/month (§4.3), and G2/W4 India latency including cold starts. No single free tier survives all four at once for long — which is why D1 A4 made the chain, not the vendor, the architecture.

**Decision.** EditFree runs **open-weight models for its operations** (cutout: the BiRefNet/RMBG/InSPyReNet class; enhancement: Real-ESRGAN-class *[model landscape K-2025; S1 re-surveys at spike time]*), executed on **at least two independent hosted inference platforms** in a configured fallback chain (D3's selection logic). Candidate platform pool for S1–S3 evaluation: Cloudflare Workers AI, Hugging Face Inference, Replicate, Fal.ai, and platform-current equivalents *[K-2025 pool; spike verifies]*.

**Why chosen.** The open-model architecture is the load-bearing choice: (a) **G4 by construction** — open weights on generic infrastructure mean *our* terms govern image handling; no proprietary-API vendor's training ambitions to audit around (L1 §7 PR3's cleanest satisfaction); (b) **anti-lock-in at the model layer** — the same weights run on any platform, so platforms compete to serve us and the chain's links are genuinely interchangeable (L1 §8; D15 §21's "frontier is rentable" finding); (c) **quality is sufficient and testable** — the open cutout frontier sits at/near the commercial tier on common cases *[K-2025; S1's benchmark decides with evidence, not reputation — L1 §18 AI2]*; (d) **G1 has a floor** — multiple platforms' free tiers each cover meaningful fractions of 9K edits/month *[S3 verifies each]*, and the chain sums them; headroom below 2× on the sum raises caps discussion per D1 §17's valve, not a crisis.

**Alternatives considered.** *Commercial cutout APIs (Remove.bg-class, Photoroom API):* highest polish, but per-image pricing fails G1 catastrophically at free-tier scale (D15 §13 Q4's math), and D15 AC-9's competitive logic applies — rejected. *Single best platform, no chain:* simpler, but converts one quota exhaustion into a product outage (D1 F2) and one pricing change into a crisis — rejected (D1 A4's whole point). *Self-hosted GPU inference:* control, but $0 forbids standing GPU costs and ops burden — rejected (G1; L1 §29 AP3-adjacent). *Client-side WASM inference:* already rejected at D1 §3.2 (byte budget, reference CPUs).

**Trade-offs accepted.** Open-model quality on the *hardest* cases (hair wisps, transparency) may trail the verticalized leaders (D15 §21) — accepted: our bar is benchmark-verified sufficiency plus honest iteration, not crown-claiming (L1 §29 AP15); adapter + benchmark upkeep across ≥2 platforms is permanent overhead (L1 §18's accepted cost); cold starts on free inference tiers are real and must be designed around (D3's warming/timeout logic; S2 measures).

**Exit strategy.** The architecture *is* the exit (Config→Adapter class, D1 §20's best row): any link exits by chain reorder (config); platform death = write next adapter (days); even model-class exits (better open model appears) ride the same seam with S1's benchmark as gatekeeper. Net: the benchmark suite (D16) + D10 per-provider quality/latency/burn telemetry. Triggers per link (X4): quality regression on weekly benchmark, terms drift toward training/retention (G4 re-check per adapter, ongoing), quota cut, latency past D5's round-trip budget.

**Verification method.** S1: benchmark set scored across candidate model+platform pairs (the D3/D17 India-representative set; scoring rubric in D16); S2: p50/p95 inference + cold-start from India vantage; S3: dated terms/quota table per platform including the G4 retention-clause check. Chain order = the evidence's ranking, founder-signed.

**Related D1 decisions.** A4 (the founding seam), A3 (async absorbs inference latency), A5 (privacy gate at seam), A9 (F1/F2 fallback behavior). **Downstream:** D3 (adapters, chain logic, cost model), D5 (round-trip budget feasibility), D10 (per-provider telemetry), D16 (benchmark harness), L4 (R-001's mitigation machinery).

## 18. ADR-0008 — Authentication provider

**Status:** Architecture level **Accepted** (auth as a self-hosted library behind our session seam; anonymous identity is entirely ours); library selection **Proposed** — hardened by S4's integration spike.

**Problem.** S7 must deliver: anonymous-first device-scoped identity (D1 §13 — no third party involved), optional email/OAuth sign-up (Brief §6), the work-preserving anonymous→account upgrade (D1 A8), and cap-counter identity resolution on every counted call — all with an exit that never strands identities (X2).

**Decision.** **Anonymous identity is built in-house** (signed device tokens, S7's own logic — it is core business logic, not a vendor product). **Account auth is a self-hosted open-source auth library** running inside our backend (Better-Auth/Lucia-class for the TS ecosystem; Auth.js-class as alternative *[K-2025 landscape; S4 selects]*), speaking standard OAuth/OIDC to social providers and owning email+password/magic-link flows, with identities stored in *our* Postgres (ADR-0004).

**Why chosen.** G1: self-hosted library = zero per-MAU pricing forever — hosted auth free tiers are generous until exactly the moment success arrives (MAU-priced cliffs violate L1 §16 CO6). G3/X2: identities in our database is the strongest possible exit posture — there is no vendor to leave (L1 §26 OS1: OAuth/OIDC are the standards; the library is replaceable plumbing around them). G4: user identity data never leaves our stores (L1 §7 PR1). The anonymous→account upgrade — our conversion-critical flow (D15 O-2/O-3) — stays fully ours to design (D8) with no vendor's session model to fight. Concentration: zero (§6's cleanest row).

**Alternatives considered.** *Hosted auth (Clerk/Auth0/Firebase-class):* excellent DX and prebuilt UI, but MAU-priced cliffs (G1 fail at success), identity data custody outside our stores (X2 weakness), and a vendor session model wrapped around our seam (L1 §10 RC2 inverted) — rejected; remains the named fallback if S4 reveals the library path costs weeks. *Supabase Auth:* would concentrate DB+auth in one vendor (§6 N2/N3 scrutiny) and couple two seams' exits — rejected under the neutrality policy. *Fully hand-rolled auth (no library):* security-sensitive wheel-reinvention a two-person team must not do (L1 §17's humility; D9's scope) — rejected.

**Trade-offs accepted.** We own auth's operational surface (email deliverability for magic links, token rotation, security patches of the library — D9's checklist covers); library youth in the TS self-hosted space (W1 watch — mitigated by OIDC-standard cores and S4's hands-on gate); more D8 design work than a hosted vendor's wizard.

**Exit strategy.** Adapter→Migration class (D1 §20's auth row, refined favorably): library-to-library = swap the plumbing around our stable session seam + password-hash migration on next login where formats differ (standard practice); library-to-hosted = export our identity table to the vendor (reversal of the usual bad direction). Net: D16's auth-flow tests including the upgrade path (the row's named net). Triggers: library abandonment (W2 watch), a security advisory pattern suggesting weak stewardship, or D8 implementation friction past S4's budget.

**Verification method.** S4: half-day harness — anonymous token issue → email sign-up → identity link → counter continuity; library candidates scored on fit with this exact flow; result founder-signed into D8's design.

**Related D1 decisions.** A8 (anonymous-first + upgrade), A5 (identity at Gateway boundary), A7 (identities in Postgres). **Downstream:** D8 (full auth/limits design), D4 (identity schema), D6 (auth in contracts), D9 (auth threat surface).

## 19. ADR-0009 — Hosting and CDN

**Status:** Architecture level **Accepted** (static client on CDN + backend as a portable container image); named hosts **Proposed** — client leading candidate **Cloudflare Pages**; backend selected by S2/S3 among container-hosting candidates.

**Problem.** Two deployables (D1 §5): a static client bundle that must hit first-load budgets on Indian networks (D1 §16.1 — CDN edge non-negotiable), and one backend container (D1 A1) needing an always-warm-enough runtime for API + worker loop, free-tier viable (G1), India-reasonable (W4), and exit-portable (G3).

**Decision.** **Client:** static build served from a global CDN; leading candidate Cloudflare Pages (unlimited static bandwidth *[K-2025; S3 verifies]*, deep India edge presence, preview deployments for our founder-review workflow — D11's process). **Backend:** packaged as a **standard OCI container image** — the portability seam itself (L1 §26: the container is the de-facto standard that makes hosts interchangeable) — deployed to a container host selected via S2/S3 from the *[K-2025]* candidate pool (Fly.io, Render, Railway, Koyeb, and current equivalents), evaluated on: free-tier compute hours vs an always-on-or-fast-wake process, cold-start behavior against D5's API budget, region proximity to India (Singapore/Mumbai-class), and egress terms.

**Why chosen.** The container-image architecture is the decision that matters: it converts "which backend host?" from a marriage into a preference (Migration→Adapter class exit; the image redeploys anywhere in hours). Client-side: static-on-CDN is the only architecture that meets D15 §16's load bar globally (D1 §16.1), and Pages' zero-egress static serving matches the byte-heavy client story (G1) while its preview URLs *are* our review workflow (Architecture Plan's Vercel-style practice, D11). §6 note: Pages + R2 (+ possibly Workers AI in ADR-0007's chain) approaches N3's two-subsystem ceiling with Cloudflare — accounted in §23's concentration entry; each seam's independent exit is preserved (N2), and the backend host is deliberately *not* Cloudflare (Workers' runtime is not our Node container — G3 discipline).

**Alternatives considered.** *Vercel/Netlify for client:* excellent DX, but bandwidth-metered free tiers (G1 watch) and no advantage over Pages for a static bundle *[K-2025; S3 comparison verifies]* — fallback candidates. *All-in on one PaaS (client+backend+DB):* maximal convenience, maximal concentration (§6 N3 violation) — rejected. *Serverless functions for backend:* re-rejected per ADR-0003 (worker-loop mismatch, D1 A1). *Self-managed VPS:* control and cheap, but ops burden (patching, uptime) on a two-person team violates L1 §5's complexity budget — rejected for MVP; noted as a mature-stage option.

**Trade-offs accepted.** Free container tiers impose sleep/wake or tight always-on hours — cold-start reality is measured (S2) and designed for (D3's job pickup tolerates seconds; the *client* never cold-starts, which protects the identity moment); two hosting vendors instead of one (the §6 premium, paid knowingly); Pages deepens Cloudflare exposure (§23's ledger).

**Exit strategy.** Client: Adapter class — static bundles are the most portable artifact in computing; DNS + deploy-target change, verified by D5's budget re-measurement from India (net). Backend: the container seam makes it Adapter→Migration — redeploy image at successor host, repoint DNS/env (D11's config matrix), verify by contract tests + D10's latency/error baselines. Rehearsal (X3): deploy the image to a second host once during build — near-free insurance. Triggers: free-tier compute cut below always-viable, cold-start regression past D5's API budget, India latency drift (S2's baseline as tripwire), Cloudflare concentration event (§23).

**Verification method.** S2: cold load of a hello-client from Pages via India vantage; backend candidates' wake latency + region RTT; S3: dated free-tier terms table (compute hours, sleep policy, egress) across the backend pool. Founder signs the selected pair with evidence attached.

**Related D1 decisions.** A1 (one backend deployable), A2/A6 (static client, direct byte paths), §16's three theaters. **Downstream:** D11 (environments, deploy, rollback, config), D5 (load budgets against real hosts), D10 (uptime/latency baselines).

## 20. ADR-0010 — Observability and analytics

**Status:** **Proposed** (all named vendors; the *shape* — minimal event set, standard-schema, privacy-gated — is Accepted architecture per D1 A5/§15 and L1 §20).

**Problem.** D10's mandate needs a stack: product analytics (retention, conversion — Brief §12's success metric), error tracking (D1 F-table diagnostics), uptime/latency probes (D5's SLO-lite), and the cost/quota-burn instrumentation (L1 §16 CO3) — all on free tiers, all under the no-content rule (L1 §20 OB4), all replaceable (G3).

**Decision.** Three thin tools behind one event discipline: **PostHog** (free tier) for product analytics on D10's small event schema; **Sentry** (free tier) for error tracking with PII/content scrubbing enforced at the SDK boundary; a **free uptime prober** (UptimeRobot-class) for external heartbeat + latency checks from an Asia vantage. Quota-burn metrics ride our own Postgres (S6/D10's counters) — burn data is business data, not vendor telemetry. *[All vendor terms K-2025; S3 verifies quotas: PostHog ~1M events/mo, Sentry ~5K errors/mo class.]*

**Why chosen.** G1: §4.3's scale produces tens of thousands of events/month — deep inside every candidate's free tier *[S3 verifies]*. The three-tool split follows L1 §20 OB1 (each tool does one job well; no observability platform sprawl) and keeps each independently replaceable (G3) — event schemas are ours (D1 B5: schema owned centrally, privacy-checked once), tools are sinks. W1/W2: the boring standards of small-product observability. G4/OB4: enforced at *our* emission layer, not trusted to vendor settings — the schema simply contains no content fields (D1 §15's mechanism).

**Alternatives considered.** *Self-hosted analytics (Plausible/Umami-class):* strong privacy story, but another deployable to operate against L1 §5, and product-analytics depth (funnels, retention cohorts — the Brief §12 metrics) is the actual requirement — rejected for MVP. *Vendor-bundled observability (host metrics only):* insufficient for product questions (OB2's four questions) — rejected as sole solution; host metrics are used where free. *"Just logs":* logs without structure answer nothing at 2am (L1 §20's premise) — rejected.

**Trade-offs accepted.** Free-tier retention windows are shallow (weeks) — accepted per L1 §20 OB1: we alert on the present, not archive the past; three vendor DPAs to check at V1-style verification (G4 diligence, D4's checklist); sampling may be needed if event volume surprises (schema designed for it).

**Exit strategy.** Adapter class, among the cheapest in the stack: our schema + thin emission wrappers mean a sink swap is a wrapper change (X1); analytics history is accepted as partially non-portable (shallow retention makes the loss bounded — stated honestly per L1 §29 AP15). Net: D10's metric-definition tests + a parallel-emission window during any swap. Triggers: free-tier quota cuts, terms drift on data handling (G4), tool sunset.

**Verification method.** S3: dated quota/terms verification for the three; D10's schema privacy review (the OB4 gate) before first event ships; founder signs the trio with evidence.

**Related D1 decisions.** A5 (telemetry schema as enforcement point), §15 (no-content rule), §18.2 (cost visibility). **Downstream:** D10 (full metrics catalog, alert thresholds, canonical cost-per-edit), D5 (SLO-lite probes), D11 (deploy-time observability).

## 21. ADR-0011 — Repository and CI/CD

**Status:** Accepted (architecture and vendor; the ecosystem-standard case where separating them buys nothing).

**Problem.** The project needs: version control hosting for code *and* the `docs/` governance tree (D0 §7 — the constitution lives in git), CI running D16's tests plus D5's performance-budget gate on every merge (L1 §6 PF1; D11's pipeline), free-tier CI minutes surviving our cadence, and preview-deploy triggers for the founder-review workflow.

**Decision.** **GitHub** (free tier: private repo, Actions CI) with **GitHub Actions** as the CI/CD runner, pipeline kept under the Architecture Plan's ~10-minute bar with caching (D11 owns the pipeline design).

**Why chosen.** G1: free Actions minutes (~2,000/mo private-repo class *[K-2025; generous vs our cadence]*) with a lean pipeline (D11's caching discipline). W1–W3 at maximum: the industry default, deepest ecosystem (every vendor in this stack ships a GitHub integration), and the strongest TS7 surface for CI debugging. G3: git is the portability layer (the repo *is* the standard format — L1 §26's purest case); Actions workflows are YAML that translates to any CI runner at Adapter cost. D0 synergy: PRs give the founder-review workflow a native home (review packets link commits; approvals are auditable).

**Alternatives considered.** *GitLab:* peer-class, integrated CI; loses only on ecosystem gravity and integration breadth (W2/W3) — the named fallback, exit-rehearsed trivially (git push --mirror). *Self-hosted git + CI:* ops burden without benefit at our scale — rejected (L1 §5). *No CI ("run tests locally"):* violates the enforced-budget architecture (L1 §6 PF1: unenforced budgets are wishes) — rejected outright.

**Trade-offs accepted.** GitHub concentration is real but bounded: it holds code and CI, not runtime or data (a GitHub outage stops deploys, not the product); Actions minutes-metering requires the lean-pipeline discipline D11 already mandates.

**Exit strategy.** Adapter class and the most rehearsed exit in software: `git push --mirror` to successor (X2's cleanest data story), workflow YAML translation (days), re-point preview-deploy webhooks. Net: the pipeline itself re-run green at the successor. Triggers: Actions pricing cliff, minutes cut below our cadence, or access-region issues.

**Verification method.** The first D11 pipeline run *is* the verification (build + test + budget-gate green under the minutes budget); no spike needed (stable knowledge).

**Related D1 decisions.** A1 (one repo, one deployable's pipeline), §16's CI-enforced budgets. **Downstream:** D11 (pipeline definition, environments, rollback), D16 (where tests run), D0 operationally (docs live here).

## 22. Consolidated exit map

Every vendor exit at a glance — D1 §20's matrix, refined by this document's selections (X5 compliance check: no row degraded; several improved):

| Seam / choice | Exit class (D1 §20 → D2 refined) | Exit in one line | Named net |
|---|---|---|---|
| AI providers (0007) | Config→Adapter (confirmed) | Reorder chain / write next adapter; benchmark gates entry | Benchmark suite + D10 per-provider |
| Object storage (0005) | Adapter→Migration (confirmed) | Copy objects, flip endpoint (expand-contract) | Lifecycle audit + migration tests |
| Database (0004) | Migration (confirmed) | pg_dump → restore → repoint; rehearsed in build | Migration tests + counter reconciliation |
| Auth (0008) | Adapter→Migration (**improved**: identities never leave us) | Swap library around our seam; hash-migrate on login | Auth-flow + upgrade-path tests |
| Queue (0006) | Adapter (confirmed) | Drain-and-switch to hosted queue behind same interface | Job lifecycle + idempotency tests |
| File processing (D7/D3 libs) | Adapter (confirmed) | Library swap behind processing interface | Golden-image tests |
| Client framework (0002) | Planned migration (honest) | Preact↔React via compat surface; engine untouched | Component/e2e tests + budget gate |
| Backend host (0009) | Adapter→Migration (**improved** via container seam) | Redeploy image, repoint DNS/env | Contract tests + D10 baselines |
| Client host (0009) | Adapter | Re-target static deploy + DNS | D5 re-measurement from India |
| Observability (0010) | Adapter | Re-point emission wrappers; parallel window | Metric-definition tests |
| Repo/CI (0011) | Adapter | Mirror push + workflow translation | Pipeline green at successor |

## 23. Risks raised to L4

Per D0 R20.4, D2's evaluation surfaces these entries for the Risk Register (owners assigned at L4 intake; L4 initializes with Gate 0's set and receives these on D2 approval):

- **R-D2-1 — Cloudflare concentration** (Category: AI provider/cloud cost): Pages (client) + R2 (storage) + potentially Workers AI (chain link) approaches §6 N3's ceiling with one company. *Mitigation:* each seam's exit independently rehearsable (X3 drills scheduled in D12); backend host deliberately non-Cloudflare; N3 sign-off required if Workers AI enters the chain. Probability M / Impact M.
- **R-D2-2 — Free-tier verification gap** (Cloud cost): all *[K-2025]* quotas/terms are assumptions until S3's dated pass; a major adverse shift (e.g., R2 egress fees, Actions minutes cut) could reorder selections. *Mitigation:* §10's blocking gates before Accepted status; fallbacks named in every ADR. Probability M / Impact H (pre-verification) → L (post).
- **R-D2-3 — Open-model quality shortfall on hard cases** (Product/AI): S1's benchmark may show open cutout models trailing commercial verticals on hair/transparency beyond acceptability. *Mitigation:* chain admits a commercial API as a *paid-tier-only* link later without architecture change (the seam absorbs it); bar is benchmark-sufficiency, not parity (L1 §29 AP15). Probability M / Impact M.
- **R-D2-4 — Auth library stewardship** (Security/technical): the self-hosted TS auth library space is younger than hosted incumbents; abandonment or a security-advisory pattern would force the library swap path. *Mitigation:* OIDC-standard core, S4's hands-on gate, D9's dependency watch, named hosted fallback. Probability L–M / Impact M.
- **R-D2-5 — Backend cold-start vs API budget** (Technical/performance): free container tiers' sleep policies may breach D5's API latency budget at low traffic. *Mitigation:* S2 measures before selection; wake-strategies (scheduled ping within terms, job-pickup tolerance) designed in D3/D11; always-on hours prioritized in host selection. Probability M / Impact M.

## 24. Decisions summary and downstream consumption

| ADR | Decision (one line) | Tier/Status | D1 IDs | Primary consumers |
|---|---|---|---|---|
| 0001 | TypeScript end to end | Accepted | A1, A2, A3 | D6, D7, D14, D16 |
| 0002 | React-model client; Preact+Vite selection | Accepted / Proposed (S2) | A2, A10 | D5, D7, D13, D16 |
| 0003 | Node LTS + Hono (web-standard core) | Accepted | A1, A3, A5 | D6, D11, D16 |
| 0004 | Managed PostgreSQL; host via S3 spike | Accepted / Proposed (S3) | A7, A8, A1 | D4, D8, D3, D6 |
| 0005 | S3-compatible storage; R2 leading | Accepted / Proposed (S2+S3) | A6, A7, A5 | D4, D5, D9, D10, D11 |
| 0006 | Postgres-backed job queue (SKIP LOCKED) | Accepted | A3, A1, A7 | D3, D10, D16 |
| 0007 | Open-weight models on ≥2 platform chain | Accepted / Proposed (S1+S2+S3) | A4, A3, A5, A9 | D3, D5, D10, D16, L4 |
| 0008 | Self-hosted auth library; anonymous tokens ours | Accepted / Proposed (S4) | A8, A5, A7 | D8, D4, D6, D9 |
| 0009 | Static client on CDN + containerized backend | Accepted / Proposed (S2+S3) | A1, A2, A6 | D11, D5, D10 |
| 0010 | PostHog + Sentry + uptime prober, our schema | Proposed (S3) | A5, §15, §18 | D10, D5, D11 |
| 0011 | GitHub + Actions with budget-gated CI | Accepted | A1, §16 | D11, D16, D0-ops |

**What this document deliberately leaves open:** every number that belongs to D5 (budgets), every design that belongs to D3/D4/D7/D8/D10/D11 (usage of the chosen stack), and every *[K-2025]* market fact pending §10's dated verification — the honesty seams of this constitution.

## 25. Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 0.1.0 | Draft — awaiting founder approval | — | 2026-07-20 | Initial complete draft; §10 spikes gate all Proposed→Accepted transitions |

## 26. Changelog

- **v0.1.0 (2026-07-20)** — Initial complete draft of D2, the technology constitution. Selection system: two-tier decision methodology (architecture-level vs named-vendor confidence), four operational gates with demand-model burn math (~9K AI edits/month at MVP success scale), weighted criteria including openly-stated AI-legibility, vendor neutrality and concentration policy (N1–N4 with two-subsystem ceiling), exit strategy policy (X1–X5), ADR profile extending D0 §17 with founder-mandated fields, and the spike-gated verification plan (S1–S4 + V0/V1). Eleven ADRs: TypeScript end-to-end; Preact+Vite under React's model; Node+Hono on web standards; managed PostgreSQL; S3-compatible storage with R2 leading on egress structure; Postgres-backed job queue; open-weight AI models across a ≥2-platform fallback chain; self-hosted auth library with in-house anonymous identity; CDN client + containerized backend; three-tool observability behind our schema; GitHub+Actions with budget-gated CI. Consolidated exit map (two D1 §20 rows improved, none degraded); five risks raised for L4 intake. All unverified market facts carry [K-2025] tags with blocking verification gates per §10. Written under D0 standards, L1 principles, D1 architecture, and D15 findings; awaiting founder review.

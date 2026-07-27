#EditFree — Architecture Documentation Plan

**Version:** 2.0
**Status:** Awaiting founder approval — D0 will not be written until this plan is approved
**Last updated:** 2026-07-19
**Upstream:** [Product Brief v1.0](01-product-brief.md) — every document below traces back to it
**Scope of this document:** the roadmap of architecture documents only. No architecture decisions are made here.

---

## 1. Why documents before code

We are a team of two (founder + AI) building across many working sessions. Written documents are our shared memory and our thinking made checkable. Every hour spent exposing a flawed design on paper saves days of rebuilding it in code. The world's best product companies (Google, Stripe, Figma, Linear, Notion, Vercel) are all, at their core, *writing cultures*: decisions are written, reviewed, and only then built.

Two rules govern everything below:

1. **Clarity over length.** Page estimates exist for planning only — they are never targets, floors, or ceilings. A document is the right length when the engineering decisions in it are clear, and no longer.
2. **A document is not "done" until the founder approves it.** Draft → Review (with plain-language summary + decision points) → Approved. Every review uses the same Documentation Review Checklist (defined in D0). Changes after approval go through the changelog and re-approval.

## 2. Standards we borrow (and from whom)

| Company | Practice we adopt |
|---|---|
| **Google** | Design docs before code; measurable reliability & performance targets (SRE-style SLOs) |
| **Stripe** | API design conventions built to outlive the first product; every irreversible decision recorded in writing (ADRs) |
| **Linear** | Short, opinionated specs; milestone building where every slice is demo-able; anti-bloat discipline |
| **Vercel** | Performance budgets as enforced contracts in CI; preview deployments as the review workflow |
| **Figma** | Client-side editor engineering rigor — performance treated as product identity |
| **Notion** | Data-model-first thinking; documentation as a living single source of truth |

**Key term — ADR (Architecture Decision Record):** a one-page written record of a single significant decision: the context, the options considered, the choice, and why. When future-us asks "why on earth did we pick X?", the ADR answers. Used heavily in D2 and whenever we make a hard-to-reverse choice.

## 3. Unchanged pillars (approved v1.0 strengths, kept exactly as proposed)

Per founder direction, the following survive v2.0 untouched: **ADRs** · **Performance Budgets** (D5) · **AI Provider Abstraction** (D3) · **Privacy-first Architecture** (D4) · **Cost Telemetry** (D10) · **Documentation-first workflow** · **Research Spikes** (§8).

## 4. What changed in v2.0 — the 15 founder refinements and where each landed

| # | Refinement | Where it landed |
|---|---|---|
| 1 | Remove fixed calendar dates | All dates removed; §9 replaces the schedule with **milestone gates**; D12 rewritten as milestone-based |
| 2 | Clarity over page count | Rule #1 in §1; disclaimer on every estimate |
| 3 | UX & Design System | New document **D13** (Phase 2) |
| 4 | AI Prompt Library | New document **D14** (Phase 3) |
| 5 | Competitor Research | New document **D15** (Phase 1, research-first) |
| 6 | Engineering Principles | New living document **L1** (Phase 0, permanent) |
| 7 | Decision Log | New living document **L2** (Phase 0) |
| 8 | Technical Debt Register | New living document **L3** (Phase 0) |
| 9 | Risk Register | New living document **L4** (Phase 0); absorbs the risk register formerly inside D12 |
| 10 | Testing Strategy | New document **D16** (Phase 3) |
| 11 | Asset Management Strategy | New document **D17** (Phase 3) |
| 12 | Versioning Strategy | Folded into **D11** (renamed *Deployment, Release & Versioning Runbook*); cross-linked to D0 (doc changelogs) and D6 (API versioning) |
| 13 | Documentation Review Checklist | Core deliverable of **D0**; applied at every document approval |
| 14 | Keep existing strengths | §3 above |
| 15 | Modular platform — replaceable subsystems | Founding principle in **L1**; hard requirement in **D1** (subsystem replaceability matrix); echoed in D3 (AI providers), D8 (auth), D4 (storage/database) |

## 5. How to read this plan

- **Page** ≈ 500 words. Estimates are planning aids only — never targets (§1, rule 1).
- **Blocks:** what may not be built until this document is approved.
- **Dependencies:** documents that must exist (at least in draft) first. The Product Brief v1.0 is upstream of everything and is not repeated in each list.
- **Document IDs are stable names, not sequence numbers** — writing order is defined by the phases in §9, not by ID.
- **Division of labor:** Claude drafts every document; the founder reviews and approves. Founder review effort is estimated per gate in §9.
- Numbered documents live in `docs/architecture/` (`D01-system-overview.md`, …); living documents live in `docs/living/` (`L1-engineering-principles.md`, …). Naming finalized in D0.

## 6. The document set at a glance

Eighteen numbered documents + four living documents, organized into four phases separated by approval gates. All documents must be approved before production code begins (see §8 for the one disciplined exception: spikes).

| ID | Document | Phase | ≈ Pages* | Blocks |
|---|---|---|---|---|
| D0 | Documentation Standards & Decision Process | 0 — Governance | 3 | All other docs |
| L1 | Engineering Principles (living) | 0 — Governance | 2 | All design decisions |
| L2 | Decision Log (living) | 0 — Governance | template | — |
| L3 | Technical Debt Register (living) | 0 — Governance | template | — |
| L4 | Risk Register (living) | 0 — Governance | template | — |
| D15 | Competitor Research | 1 — Foundation | 5 | D13; positioning-sensitive choices |
| D1 | System Architecture Overview | 1 — Foundation | 6 | Everything |
| D2 | Tech Stack Selection (ADR set) | 1 — Foundation | 8 | Any tool/service commitment |
| D5 | Non-Functional Requirements & Performance Budget | 1 — Foundation | 4 | D3, D7, D13, D16 |
| D3 | AI Processing Pipeline Design | 1 — Foundation | 6 | The hero feature |
| D4 | Data, Storage & Privacy Design | 1 — Foundation | 5 | Any data persistence |
| D8 | Auth, Limits & Abuse Prevention | 2 — Contracts | 4 | Accounts, caps, sign-up flow |
| D6 | API Design Specification | 2 — Contracts | 5 | All client↔server code |
| D13 | UX & Design System | 2 — Contracts | 6 | All UI implementation |
| D7 | Client Architecture & Performance Plan | 2 — Contracts | 6 | All editor/frontend code |
| D9 | Security Baseline & Threat Model | 2 — Contracts | 4 | Public exposure of anything |
| D10 | Observability & Cost Telemetry Plan | 3 — Execution | 3 | Beta launch |
| D11 | Deployment, Release & Versioning Runbook | 3 — Execution | 4 | First deployment |
| D16 | Testing Strategy | 3 — Execution | 4 | Build kickoff |
| D17 | Asset Management Strategy | 3 — Execution | 2 | UI build, benchmark work |
| D14 | AI Prompt Library | 3 — Execution | 4 | Build kickoff |
| D12 | MVP Build Plan & Milestones | 3 — Execution | 4 | Build kickoff |

*\* Planning estimates only — clarity decides actual length (§1). Total ≈ 80–90 pages equivalent.*

## 7. Dependency graph

Living documents (L1–L4) are omitted from the graph: L1 guides every document; L2–L4 receive entries from every document. Solid arrows are hard dependencies.

```mermaid
graph TD
  B["Product Brief v1.0"] --> D0["D0 Doc Standards"]
  D0 --> L1["L1 Engineering Principles"]
  L1 --> D1["D1 System Overview"]
  D0 --> D15["D15 Competitor Research"]
  D0 --> D14["D14 AI Prompt Library"]
  D1 --> D2["D2 Tech Stack ADRs"]
  D1 --> D5["D5 NFRs & Perf Budget"]
  D1 --> D4["D4 Data & Privacy"]
  D2 --> D3["D3 AI Pipeline"]
  D5 --> D3
  D2 --> D4
  D2 --> D8["D8 Auth & Limits"]
  D4 --> D8
  D3 --> D6["D6 API Spec"]
  D4 --> D6
  D8 --> D6
  D15 --> D13["D13 UX & Design System"]
  D5 --> D13
  D5 --> D7["D7 Client Architecture"]
  D6 --> D7
  D13 --> D7
  D3 --> D9["D9 Security Baseline"]
  D6 --> D9
  D8 --> D9
  D3 --> D10["D10 Observability & Cost"]
  D5 --> D10
  D2 --> D11["D11 Deploy, Release & Versioning"]
  D10 --> D11
  D3 --> D16["D16 Testing Strategy"]
  D5 --> D16
  D6 --> D16
  D7 --> D16
  D13 --> D17["D17 Asset Management"]
  D3 --> D17
  D7 --> D12["D12 Build Plan"]
  D9 --> D12
  D11 --> D12
  D14 --> D12
  D16 --> D12
  D17 --> D12
```

## 8. Spikes — the one exception to "no code before docs"

Some decisions need *evidence*, not opinions. A **spike** is a small, disposable experiment (half a day maximum) run during the documentation phase to answer one question with data. Spike code is never product code: its output is a finding written into an ADR, and the code itself is discarded. Google and Stripe do exactly this inside their design phases.

Spikes we already know we need:

1. **Cutout quality** — run 15–20 representative creator images (Indian skin tones, hair detail, jewelry, low-light phone shots) through candidate models; score edge quality. Feeds D2/D3; the image set becomes D16's AI regression benchmark and is governed by D17.
2. **Free-tier latency from India** — measure real round-trip and cold-start times of candidate AI providers and hosts from an India vantage point. Feeds D2/D3/D5.
3. **Quota burn math** — verify candidate providers' actual free quotas against our 5/20 caps at target usage. Feeds D2/D3/D10.

## 9. Milestone gates (replaces the calendar schedule)

Per founder direction, progress is measured by **gates passed, not dates hit**. Quality of decisions gates progress; development begins only when the foundation is approved. A gate is passed when every document in its phase is founder-approved via the D0 review checklist. Drafting may overlap phases; *approval* is strictly sequential. Estimated founder review effort is listed per gate so workload stays predictable (~20 hrs/week availability, per Brief §9).

| Gate | Phase completed | Documents approved | Gate meaning | ≈ Founder review effort |
|---|---|---|---|---|
| **Gate 0** | Governance | D0, L1 (+ L2/L3/L4 templates live) | "We know how we decide, document, and what principles bind us" | ~1 hr |
| **Gate 1** | Foundation | D15, D1, D2 (+3 spikes), D5, D3, D4 | "System shape locked: components, vendors, budgets, pipeline, data" | ~3.5 hrs |
| **Gate 2** | Contracts | D8, D6, D13, D7, D9 | "Every interface locked: API, client, design system, auth, security" | ~2.5 hrs |
| **Gate 3** | Execution readiness | D10, D11, D16, D17, D14, D12 | "We know how we ship, test, measure, version, and build — **build kickoff**" | ~2 hrs |

Total founder review effort across all gates: **≈ 9–10 hours.**

**A note on the Brief's timeline:** Product Brief §9 mentions "usable MVP in 1–2 months." Per this v2.0 direction, that figure is now treated as a scope-sizing guide, not a deadline; D12 remains the honesty checkpoint where scope and effort are reconciled. The Brief will be amended to match at its next revision.

---

## 10. The documents

### Phase 0 — Governance

### D0 — Documentation Standards & Decision Process

**Purpose:** Define how all project documents work: folder structure and naming, document statuses (Draft / In review / Approved / Superseded), the ADR template and when an ADR is required versus a Decision Log entry (L2), the change process for approved documents, and the **Documentation Review Checklist** every document must pass: Is the decision clear? Is unnecessary complexity removed? Does it align with the Product Brief? Are trade-offs documented? Can a new developer understand it? Is the future migration path documented?

**Why it matters:** A solo founder + AI across dozens of sessions has exactly one defense against decision amnesia and contradictory choices: a disciplined paper trail. The review checklist turns "founder approval" from a vibe into a repeatable quality bar — the same six questions interrogate every document. This is the cheapest document in the set and it protects all the others.

**Estimated pages:** 3

**Dependencies:** None (first document written).

**Risks:** Process overhead for a team of two — mitigated by ruthless minimalism (statuses, two templates, one checklist, one folder convention, nothing more). Documents rotting after approval — mitigated by the changelog-and-re-approval rule and a status header on every doc. Checklist theater (ticking boxes without thinking) — mitigated by requiring a written one-line answer per checklist question at approval time.

**Deliverables:** Standards document; ADR template; Decision Log entry template (for L2); Documentation Review Checklist; `docs/` folder structure; status and changelog conventions; initialization of L2/L3/L4 from their templates.

---

### L1 — Engineering Principles (living document)

**Purpose:** The permanent constitution ofEditFree engineering. Founding set, per founder direction: simplicity over cleverness · performance is a feature · privacy is a product feature · measure before optimizing · prefer modularity — **buildEditFree as a modular platform of replaceable subsystems, not a monolithic photo editor** · every feature must justify its complexity · optimize for maintainability · build replaceable systems · cost awareness is part of architecture. Plus one process principle we already live: documentation before code.

**Why it matters:** Principles are how a two-person team makes thousands of future micro-decisions consistently without re-debating each one. Every ADR and design review cites the principles it leans on; when a proposal violates one, the violation must be named and justified in writing. This is the document that keepsEditFree coherent for years — long after any individual design doc has been superseded.

**Estimated pages:** 2 (grows rarely; principles are added or amended only with founder approval)

**Dependencies:** D0 (template/status conventions). Content is founder-set; Claude drafts the rationale under each principle.

**Risks:** Principles so abstract they justify anything — mitigated by pairing each with a concreteEditFree example ("replaceable subsystems" → the D1 replaceability matrix). Principle conflicts (simplicity vs. modularity is a real tension) — mitigated by an explicit tie-breaker note: when principles collide, the Product Brief's user promises win. Rot into wall art — mitigated by requiring ADRs to cite principles, keeping them in active use.

**Deliverables:** Principles document with rationale and one concrete example per principle; conflict/tie-breaker rule; amendment process.

---

### L2 — Decision Log (living document)

**Purpose:** The lightweight historical memory of the project: every meaningful decision that doesn't warrant a full ADR, captured in one line-item each with **Date · Decision · Reason · Alternatives considered · Impact · Current status**. ADR-worthy decisions also get a log line pointing to their ADR, making L2 the single chronological index of everything ever decided.

**Why it matters:** Six months from now, "why is the export button green?" and "why did we cap anonymous users at 5?" deserve instant answers. ADRs cover the architecturally significant; the log covers everything else — product calls, naming, scope trims, pivots. Together they make the project auditable to future collaborators, investors, or simply future-you.

**Estimated pages:** Template at creation; grows continuously.

**Dependencies:** D0 (defines the entry template and the ADR-vs-log-entry boundary).

**Risks:** Logging becoming ceremony (every trivial choice logged) — mitigated by a threshold test in D0: log it if we might ask "why?" in six months. Log going stale mid-build — mitigated by making "log updated" a standing item in the build-milestone review (D12). Status fields rotting — statuses reviewed at every gate.

**Deliverables:** Initialized log seeded retroactively with the founding decisions already made (interview decisions, watermark/caps/persistence calls, this plan's own evolution); maintenance rule in D0.

---

### L3 — Technical Debt Register (living document)

**Purpose:** Every shortcut accepted during MVP building, recorded at the moment it is taken: **Description · Reason · Risk · Priority · Planned resolution** (plus date raised and status). Nothing is allowed to be quietly temporary.

**Why it matters:** MVPs under $0 budgets and gate-driven urgency *will* take shortcuts — that is healthy. What kills products is shortcuts nobody remembers taking: the hardcoded limit, the skipped validation, the "temporary" single-provider coupling. A register converts invisible rot into a visible, prioritized backlog, and it keeps us honest about the difference between "lean" and "sloppy."

**Estimated pages:** Template at creation; grows during build.

**Dependencies:** D0 (template); becomes mandatory practice at build kickoff (D12 makes register entries part of the definition of done for any shortcut).

**Risks:** Register as guilt list that never shrinks — mitigated by reviewing it at every build milestone and scheduling at least some debt paydown into post-MVP planning. Shortcuts taken but not registered (the real failure mode) — mitigated by making it a review-checklist question during build reviews. Priorities set once and never revisited — statuses re-scored at each milestone.

**Deliverables:** Initialized register; entry template; review cadence rule wired into D12's milestone process.

---

### L4 — Risk Register (living document)

**Purpose:** The single living view of everything that could hurt us, across six mandated categories: **technical, product, cloud cost, security, AI provider, privacy**. Each risk carries **Probability · Impact · Mitigation strategy · Owner** (founder or Claude), plus category and status. Seeded during the documentation phase from every risk identified in D1–D17; reviewed at every gate and every build milestone.

**Why it matters:** Risks currently live scattered inside individual documents — real risk management means one consolidated view where the top items are always visible and owned. ForEditFree specifically, the register is where our existential risks (free-tier withdrawal, quota exhaustion, cutout quality, solo-founder bus factor) stay permanently in sight instead of being remembered only when they detonate. This absorbs and replaces the risk register formerly planned inside D12.

**Estimated pages:** Template at creation; grows continuously.

**Dependencies:** D0 (template). Every subsequent document feeds it.

**Risks:** (Meta-risks, appropriately.) Register too long to be useful — mitigated by a "top 5 risks" summary header that every review actually reads. Probability/impact scores as false precision — we use coarse High/Medium/Low, nothing fancier. Ownerless risks — every entry must name an owner at creation or it doesn't merge.

**Deliverables:** Initialized register with scoring rubric; top-5 summary convention; gate-review integration rule.

---

### Phase 1 — Foundation

### D15 — Competitor Research

**Purpose:** Structured study of the seven products creators actually use: **Canva, Photopea, Adobe Express, Photoroom, Pixlr, Remove.bg, CapCut**. For each: strengths · weaknesses · UX observations · AI features · pricing · performance (measured hands-on where possible, on a throttled low-end profile — our differentiator demands we know their numbers) · growth strategy · lessons forEditFree · and **features we intentionally will not copy**.

**Why it matters:** We claim "fastest & lightest" — that claim is relative to these products, so it must be grounded in their measured reality, not vibes. Competitor UX patterns also teach us what creators already understand (conventions we should follow) versus where the market leaves gaps (our openings). The anti-copy list is as valuable as the copy list: bloat is how every editor eventually loses its speed, and we need written immunity.

**Estimated pages:** 5

**Dependencies:** D0. Informs D13 (UX patterns), D5 (competitive performance baselines), D7, and go-to-market thinking. Written first in Phase 1 because research should precede design.

**Risks:** Snapshot decay — pricing and features change quarterly; mitigated by dating every observation and scheduling a refresh pre-launch. Gravity toward imitation — mitigated by the mandatory anti-copy section and L1's "every feature must justify its complexity." Free-tier measurement limits (some competitor features are paywalled) — noted honestly per product; we measure what's reachable.

**Deliverables:** Per-competitor profiles on a fixed rubric; comparative matrix; measured performance table (load time, interactivity on throttled low-end profile); "lessons forEditFree" synthesis; explicit anti-copy list with reasons.

---

### D1 — System Architecture Overview

**Purpose:** The master design document. Names the major components ofEditFree (lightweight client, API layer, AI processing workers, temporary storage, auth & limits) without yet choosing vendors; shows how one edit flows end-to-end (upload → AI cutout → export); defines module boundaries that make the future creative suite an *addition*, not a rewrite (Brief §13); catalogs the main failure modes and what the user experiences in each. Per the modular-platform principle (L1), includes a **subsystem replaceability matrix**: for each major subsystem — AI providers, authentication, storage, database, file processing, background workers, and the future plugin surface — the interface boundary that makes it swappable without a major rewrite.

**Why it matters:** Every other document plugs into this mental model. Google's design-doc culture exists to expose flawed structure while it is still cheap to fix — this is where we find out if "fastest & lightest on $0" hangs together as a system. The replaceability matrix is our survival mechanism: on free tiers, providers *will* change terms or die, and swap-ability decides whether that's a bad week or a rebuild.

**Estimated pages:** 6

**Dependencies:** D0, L1.

**Risks:** Over-engineering for imagined scale (we have zero users) — mitigated by the rule that every component must serve a real MVP feature from Brief §6. Staying so abstract it decides nothing — mitigated by the failure-mode table and sequence diagrams, which force concreteness. Vendor names sneaking in prematurely — that is D2's job, and review will police it. Replaceability abstraction taken too far (interfaces for things that will never be swapped) — mitigated by limiting the matrix to the seven named subsystems.

**Deliverables:** Design document; context diagram; container diagram; end-to-end sequence diagram of the hero flow; failure-mode table; subsystem replaceability matrix; suite-readiness module boundaries.

---

### D2 — Tech Stack Selection (ADR set)

**Purpose:** Evaluate and choose every foundational technology and service as individual ADRs: frontend framework, backend/runtime approach, AI inference providers, file storage, database, auth provider, hosting/CDN, and analytics/monitoring. Each ADR includes a free-tier analysis (limits, terms of service, commercial-use permission), India latency posture, and an exit path if the service changes or dies — the ADR-level expression of the replaceability matrix from D1.

**Why it matters:** Under a hard $0 constraint, service selection is existential — free tiers differ wildly, and the wrong choice means a rebuild or a surprise bill. This is also the project's primary teaching artifact: every "why X over Y" is explained in plain language, which is how the founder learns to think like a CTO.

**Estimated pages:** 8 (mostly one-page ADRs)

**Dependencies:** D1 (component list defines what needs choosing).

**Risks:** Free tiers change or get discontinued (it has happened to major platforms before) — mitigated by exit paths in every ADR and preferring services with generous, long-stable free tiers. Terms-of-service traps (some free tiers prohibit commercial use) — checked explicitly per ADR. India latency ignored — a required evaluation criterion. Analysis paralysis — each ADR is timeboxed and may commission a spike (§8) for evidence instead of endless comparison reading.

**Deliverables:** 8–10 ADRs; comparison matrices for contested choices; free-tier limits table with burn math against the 5/20 daily caps; per-service exit-path notes; corresponding L2 log entries.

---

### D5 — Non-Functional Requirements & Performance Budget

**Purpose:** Turn "fastest & lightest" from a slogan into testable numbers: reference target devices (a budget Android phone and an old low-RAM laptop on Indian 4G), initial-load and time-to-interactive budgets, client bundle-size budget, edit round-trip targets, and MVP-appropriate availability expectations (SLO-lite). Competitive baselines from D15 ground the targets in market reality.

**Why it matters:** Our entire differentiation is a measurable claim. Teams that don't write performance budgets lose performance one small feature at a time — nobody decides to be slow, it accrues. Vercel and Google treat budgets as enforceable contracts; ours will later gate CI (D11). This document also defines "good enough," which protects build momentum from gold-plating.

**Estimated pages:** 4

**Dependencies:** D1; D15 (competitive baselines). Co-developed with D3 (round-trip targets need realistic model inference times).

**Risks:** Setting targets by wishful thinking rather than evidence — mitigated by pairing with D3's spike measurements. Measuring only on the founder's/dev machine instead of reference devices and networks — mitigated by a written measurement plan with throttling profiles. Budgets ignored during build — mitigated by wiring them into CI (D11) and milestone reviews (D12).

**Deliverables:** NFR document; performance budget table with hard and soft limits; reference device + network profiles; SLO-lite table; measurement plan.

---

### D3 — AI Processing Pipeline Design

**Purpose:** Design the engine behind the hero feature: the journey of an image from browser through the API and job queue to an AI model and back; a provider-abstraction layer so models and providers are swappable without touching product code; the fallback chain when a provider is slow, down, or quota-exhausted; the per-edit cost model; and quality benchmarks for cutout results.

**Why it matters:** This pipeline *is* the product's reputation (Brief §3) and simultaneously its biggest cost center and technical risk. Provider abstraction is what makes a $0 budget survivable — the freedom to hop between free tiers is an architectural property, not an afterthought (L1: build replaceable systems). The latency work here decides whether "fastest" survives contact with reality.

**Estimated pages:** 6

**Dependencies:** D1, D2 (AI provider ADRs), D5 (latency budgets).

**Risks:** Cutout quality on real creator content — models are often benchmarked on Western stock photos; edge quality on Indian skin tones, hair, jewelry, and low-light phone shots must be tested by us, not assumed (spike + benchmark set). Free inference quotas too small for 5/20 caps at even modest usage — the burn math must be done *before* committing (with D2). Cold starts on free tiers destroying latency — measured in spikes, mitigated in design. Provider terms retaining or training on user images — must be verified against our privacy promise (with D4).

**Deliverables:** Pipeline design document; sequence and queue diagrams; provider abstraction interface specification; fallback and degradation policy (caps tighten, quality never degrades — Brief §7); per-edit cost model; quality test plan with a benchmark image set representative of Indian creator content (governed by D17, reused by D16).

---

### D4 — Data, Storage & Privacy Design

**Purpose:** Inventory and design every piece of data we hold: the data model (users, projects, edit jobs, usage counters), the storage lifecycle (anonymous uploads deleted within hours; signed-in 7-day/~5-project history with auto-delete), the mechanics that make deletion actually happen, and our compliance posture under India's DPDP Act and GDPR basics — at an honest MVP-appropriate depth.

**Why it matters:** "Process & delete" is a brand promise (Brief §10) and a founding principle (L1: privacy is a product feature). Promises about deletion must be *mechanically true* — enforced by jobs and TTLs — not aspirational. The usage counters designed here are also what makes the freemium caps enforceable; if this data model is wrong, the business model doesn't work.

**Estimated pages:** 5

**Dependencies:** D1, D2 (storage and database ADRs).

**Risks:** Deletion is harder than it sounds — copies linger in caches and third-party AI providers may retain inputs; requires a provider-retention checklist and honest wording in our promise. Compliance scope creep versus MVP reality — we aim for an "honest minimum" now with a clear upgrade path. Counter design that can't handle anonymous users properly — co-designed with D8.

**Deliverables:** Data model diagram (ERD); data lifecycle diagram with TTLs; deletion job specification; data inventory table (what, where, why, how long); AI-provider data-retention checklist; plain-language input for the future privacy policy.

---

### Phase 2 — Contracts

### D8 — Auth, Limits & Abuse Prevention

**Purpose:** Design identity and enforcement for the freemium ladder: how anonymous users are counted for 5 edits/day without an account, the free sign-up flow (and the anonymous → account upgrade that preserves the session's work), server-side cap enforcement that is configurable without redeploying (Brief §7), and defenses against cap evasion, scripted abuse, and disposable-email account farming. Auth is designed behind a replaceable interface (D1 matrix) so the provider can be swapped.

**Why it matters:** The 5 → 20 → paid ladder *is* the business model. If caps are evadable, the $0 budget dies at the hands of bots and quota farmers; if enforcement is hostile, the instant-edit magic that defines our first impression dies instead. This tension deserves deliberate design, not default middleware.

**Estimated pages:** 4

**Dependencies:** D1, D2 (auth ADR), D4 (usage counters).

**Risks:** Anonymous tracking is inherently soft (cleared cookies, incognito, VPNs) — we accept imperfection by design and monitor evasion rates rather than chase perfect enforcement. Over-strictness harming first-use experience — the anonymous flow is reviewed against the "first edit feels like magic" bar. Bot traffic draining AI quota — at minimum basic bot defenses and per-identity rate limits, designed here.

**Deliverables:** Auth flow diagrams (anonymous, sign-up, upgrade path); cap-enforcement design with runtime-tunable configuration; abuse threat list with countermeasures matrix; identity data requirements feeding back into D4.

---

### D6 — API Design Specification

**Purpose:** Define Stripe-grade API conventions — resource naming, versioning strategy (aligned with the D11 versioning policy), a single consistent error format, idempotency for edit jobs, and the async job pattern (submit job → poll/subscribe → result) — plus the concrete endpoint contracts for the MVP surface.

**Why it matters:** The API is the seam between the lightweight client and the cloud. A stable, well-designed contract lets frontend and backend evolve independently — essential when one engineer (me) is building both — and it is the foundation the future suite and any eventual public API will stand on. Error design is UX: it decides how failure feels.

**Estimated pages:** 5

**Dependencies:** D1, D3 (job model), D4 (resources), D8 (auth and limit semantics in requests/responses).

**Risks:** Over-designing for a public API we don't yet have — conventions are public-grade, surface area is internal-only. A rushed async-job model causing breaking changes mid-build — this is the one place we deliberately slow down. Convention drift during implementation — mitigated by the error catalog and spec being the reviewable source of truth.

**Deliverables:** API conventions document; OpenAPI specification for all MVP endpoints; standard error catalog; async job lifecycle state diagram.

---

### D13 — UX & Design System

**Purpose:** The visual and interaction foundation ofEditFree, defined once so the product stays consistent as it grows into a suite: design philosophy (what "fast and light" *looks and feels* like); design tokens — color (including semantic roles), typography, and spacing scales; iconography approach; component specifications for buttons, forms, cards, and dialogs; the three state patterns every screen must handle — loading, empty, and error; accessibility basics (contrast, focus visibility, keyboard paths, touch targets); and responsive behavior rules (desktop-first per Brief §5, mobile-web-aware per its future note). Includes the MVP screen inventory and the key user flows (first visit → upload → edit → export → share prompt; sign-up upgrade).

**Why it matters:** Visual consistency is not aesthetics — it is compounding speed: every new feature built from existing tokens and components ships faster and cannot drift off-brand. For a product whose identity is *lightness*, the design system is also a performance instrument (fonts, icons, and component complexity all spend D5's byte budget). And state patterns are where creator trust is won: an editor that handles loading/empty/error gracefully feels professional even when the cloud misbehaves.

**Estimated pages:** 6

**Dependencies:** D15 (UX conventions and gaps), D5 (performance budget constrains design choices). Co-informs D7 (components map to client modules).

**Risks:** Over-building a design system for a product with five screens — mitigated by a hard rule: only tokens and components the MVP actually uses; the system grows with the product. Founder taste vs. shipping speed (design debates can eat weeks) — mitigated by philosophy-first approval, then component decisions become mechanical. Accessibility as decoration — mitigated by making the a11y basics part of D16's test checklist. Design tokens that fight the perf budget (webfont weight, icon library bloat) — every token choice carries its byte cost.

**Deliverables:** Design philosophy statement; token set (color/type/spacing) with byte-cost notes; component specs (buttons, forms, cards, dialogs) with all states; loading/empty/error pattern library; accessibility basics checklist; responsive behavior rules; MVP screen inventory + key flow diagrams.

---

### D7 — Client Architecture & Performance Plan

**Purpose:** Architect the editor itself: the rendering approach for the editing canvas, the state model for edit history (undo/redo), the explicit matrix of which operations run locally in the browser versus in the cloud (Brief §14), the loading and code-splitting strategy that meets D5's budgets on reference devices, and a module structure that can later host suite features (templates, designs) without a rewrite — implementing D13's design system as its component layer.

**Why it matters:** The client is where "lightest" is won or lost — Figma's dominance is substantially a client-engineering story. The editor is the hardest single piece of code in this MVP, and the local-vs-cloud split simultaneously determines speed (fewer round trips) and cost (fewer AI calls). This document is where our differentiator becomes engineering.

**Estimated pages:** 6

**Dependencies:** D1, D5, D2 (frontend ADRs), D6 (API contracts), D13 (design system).

**Risks:** Editor complexity underestimated — this is the number-one technical risk of the entire MVP; mitigated by scoping the canvas to MVP tools only and buffering it in D12. Over-abstracting for the future suite — module boundaries yes, plugin frameworks no. Lack of real low-end test hardware — mitigated by emulated throttling per D5's measurement plan plus at least one real budget device before beta.

**Deliverables:** Client architecture document; module/folder structure; editor state model including undo/redo design; local-vs-cloud operation matrix; loading and code-splitting plan tied to D5 budgets.

---

### D9 — Security Baseline & Threat Model

**Purpose:** Right-sized security for a public image-upload service: upload validation and malicious-file handling, a content-safety stance (blocking illegal content, a user report flow, strict terms), secrets management for a solo founder, dependency hygiene, and a STRIDE-lite threat pass over the whole design.

**Why it matters:** Image uploaders attract abuse from day one — this is table stakes, not enterprise theater. A single leaked API key can create real bills even on a "$0" architecture. And content-safety failures are the one category of problem that is legally and reputationally existential for a tiny company.

**Estimated pages:** 4

**Dependencies:** D1, D3, D4, D6, D8.

**Risks:** Scope creep into enterprise-grade security — timeboxed to a baseline with a documented "later" list. Content moderation on $0 is genuinely hard — MVP stance will likely combine provider-side safety filters, a report button, and strict terms; documented honestly as a partial mitigation. Solo-founder secret hygiene depends on habits — checklist plus tooling, defined here.

**Deliverables:** STRIDE-lite threat model table (top items promoted to L4); upload validation specification; content-safety policy and user reporting flow; secrets-handling checklist; pre-launch security checklist.

---

### Phase 3 — Execution readiness

### D10 — Observability & Cost Telemetry Plan

**Purpose:** Define what we measure from day one: per-edit cost and free-tier quota burn per provider (with alert thresholds well before exhaustion), latency percentiles against D5 budgets, error rates, and the product events behind our success metric — share-prompt conversion, sign-up conversion, and retention (Brief §11–12).

**Why it matters:** On a $0 budget, quota exhaustion is our version of an outage — we must see it coming days ahead, not discover it from angry users (L1: cost awareness is part of architecture). The brief explicitly mandates cost telemetry (§7, §14). And since retention is the success metric, it must be measured from the first beta user: unmeasured metrics don't improve.

**Estimated pages:** 3

**Dependencies:** D1, D3, D5, D2 (analytics/monitoring ADRs).

**Risks:** Free observability tiers are shallow (short retention, event caps) — mitigated by a deliberately small, high-value event set. Privacy leakage through logs and analytics — no image data or personal content in telemetry, reviewed against D4. Dashboard-building displacing product-building — the deliverable list below is the whole scope.

**Deliverables:** Metrics catalog (each metric: name, why it exists, where measured); quota-burn dashboard specification with alert thresholds; product analytics event schema (privacy-reviewed); the canonical "cost per edit" calculation definition.

---

### D11 — Deployment, Release & Versioning Runbook

**Purpose:** Define how code reaches users safely and how releases are named and governed: environments (local / preview / production), the CI pipeline (checks, tests, and a D5 performance-budget gate), the rollback story, per-environment configuration and secrets, domain/DNS setup — plus the **versioning strategy**: Semantic Versioning (MAJOR.MINOR.PATCH and what each means for us), release naming conventions, the changelog format (kept consistent with D0's document changelogs), and the breaking-change policy (what qualifies as breaking, required deprecation path, alignment with D6's API versioning).

**Why it matters:** A solo developer needs boring, automated deploys — manual deployment error is the most common self-inflicted outage in small teams. Preview deployments (the Vercel-popularized workflow) are also how *we* collaborate: the founder reviews each feature by clicking a link. Versioning discipline, adopted before v0.1.0 exists, is what makes changelogs trustworthy and breaking changes deliberate rather than accidental — cheap now, painful to retrofit.

**Estimated pages:** 4

**Dependencies:** D2 (hosting ADRs), D10 (what must be observable at deploy time); D6 (API breaking-change alignment).

**Risks:** Over-building CI for a team of one — pipeline stays under ~10 minutes, essentials only. Configuration drift between environments — single documented config matrix. Free CI minutes exhausted — lean pipeline plus caching strategy. SemVer pedantry pre-1.0 — policy explicitly defines relaxed pre-1.0 semantics to avoid ceremony.

**Deliverables:** Environment map; CI pipeline definition including the performance-budget gate; rollback runbook; configuration/secrets matrix; versioning policy (SemVer rules, release naming, changelog format, breaking-change policy); launch-day checklist.

---

### D16 — Testing Strategy

**Purpose:** Define how we knowEditFree works before users do, right-sized for an MVP: unit testing (what earns a unit test and what doesn't); integration testing (API contract tests against D6's spec); end-to-end testing (the small set of critical creator journeys, automated); performance testing (D5's budgets enforced in CI per D11); **AI quality evaluation** (the D3 benchmark image set run as a regression suite — cutout quality is a testable property, not an opinion); browser compatibility (the supported matrix: Chrome/Edge/Firefox plus Android Chrome on the reference device); and mobile-web compatibility checks consistent with Brief §5's future posture.

**Why it matters:** A solo builder has no QA team — automation is the QA team. The testing pyramid keeps us honest about where tests pay rent (a few reliable e2e journeys beat hundreds of brittle ones). AI quality regression is the novel piece: when we swap providers to survive on free tiers (D3's whole strategy), the benchmark suite is what tells us the swap didn't quietly ruin our hero feature — replaceability without regression testing is just gambling.

**Estimated pages:** 4

**Dependencies:** D3 (AI benchmark set), D5 (perf budgets), D6 (API contracts), D7 (client architecture).

**Risks:** Over-testing an MVP (coverage worship burning build weeks) — mitigated by explicit "what we don't test yet" scoping. Flaky e2e tests destroying trust in CI — mitigated by keeping the e2e set tiny and stable. AI quality scoring subjectivity — mitigated by a simple written rubric (edge accuracy, artifact count) scored consistently. Browser matrix creep — the matrix is closed; additions require a decision log entry.

**Deliverables:** Test pyramid definition with what-earns-a-test rules; critical-journey e2e list; AI quality regression suite specification (rubric + benchmark set reference); browser/device support matrix; CI integration map (which tests run when, per D11); "not tested yet" honesty list (feeding L3 where appropriate).

---

### D17 — Asset Management Strategy

**Purpose:** Define how every non-code asset is organized, licensed, optimized, and versioned: UI images and illustrations, icons, fonts, future template assets, example/demo datasets, and the AI benchmark image set (from D3). Covers folder conventions, naming, license tracking, optimization pipeline (formats, compression — assets spend D5's byte budget too), and rights management for benchmark images of real people.

**Why it matters:** Asset chaos is slow-motion debt: untracked licenses become legal risk (fonts and icon sets have real terms), unoptimized images silently destroy the performance budget, and benchmark images without provenance undermine the AI quality suite. Ten minutes of convention now prevents the "why is there a 4MB PNG in the bundle and where did this font come from" archaeology later. This is deliberately the smallest document in the set.

**Estimated pages:** 2

**Dependencies:** D13 (fonts/icons chosen there), D3 (benchmark set), D5 (byte budgets).

**Risks:** License violations from casually-grabbed assets — mitigated by a license inventory with a no-entry-no-merge rule. Benchmark images of people without usage rights — mitigated by sourcing from properly-licensed sets or self-created images, documented per image. Over-process for a tiny asset count — the strategy is one page of rules plus one inventory table; it grows only when assets do.

**Deliverables:** Asset folder and naming conventions; license inventory table; optimization pipeline definition; benchmark-set provenance record; asset addition checklist.

---

### D14 — AI Prompt Library

**Purpose:** Treat AI prompts as versioned engineering assets. A curated library of reusable prompts for the seven workstreams of this project: architecture, coding, UI generation, debugging, refactoring, testing, and documentation. Every prompt card carries the founder-mandated fields: **Purpose · Inputs · Expected output · Limitations · Best practices**.

**Why it matters:** This project is built by a founder directing an AI — the prompts *are* the management interface. Good prompts encode hard-won context (our principles, our stack, our constraints) so quality is repeatable instead of re-negotiated every session; they are how the founder gets consistent results even months apart. The Limitations field is the honesty mechanism: knowing where a prompt's output must be verified by a human or a test is what separates engineering from wishing.

**Estimated pages:** 4 at creation (a living library; grows as patterns prove themselves during build)

**Dependencies:** D0 (conventions); enriched by every approved document (prompts reference the principles, stack, and budgets once those exist). Must exist before build kickoff.

**Risks:** Prompt rot as the codebase and models evolve — mitigated by versioning prompts and pruning at build milestones. Over-templating (a prompt card for trivial asks) — mitigated by admitting only prompts used ≥3 times or covering high-stakes work. Prompts as magic spells (trusting output because the prompt was "good") — mitigated by the Limitations field and D16's verification net.

**Deliverables:** Prompt card template; initial library seeded with the core set per workstream (architecture, coding, UI generation, debugging, refactoring, testing, documentation); usage guidance; maintenance/pruning rule.

---

### D12 — MVP Build Plan & Milestones

**Purpose:** The capstone: translate all approved designs into a sequenced, **milestone-based** build plan — no calendar dates, only ordered milestones where every one ends in something demo-able and each unlocks the next (Linear's method: always a shippable slice, never a big bang). Includes the definition-of-done checklist mapped to Brief §6, explicit complexity buffers on the two danger zones (editor engine, AI pipeline), the working rhythm between founder and Claude (review cadence per milestone, not per week), and integration rules for the living documents (L2 log updates, L3 debt entries, L4 risk reviews at every milestone).

**Why it matters:** Milestone-based building gives the founder a steady stream of clickable progress and course-correction points, while respecting the v2.0 principle that quality gates progress — a milestone is done when it meets its demo criteria and checklist, whenever that is. This document is also the honesty checkpoint: if the full design set implies more effort than the founder's availability supports, we renegotiate scope *here*, before code, not mid-build.

**Estimated pages:** 4

**Dependencies:** All of D1–D17 and L1 (it sequences the whole approved design).

**Risks:** Plan optimism — editor and AI pipeline get explicit buffers; everything else fits around them. Scope creep re-entering through "small additions" — the D0 change process and L2 log are the gate. Milestone sprawl (milestones so large they stop being checkpoints) — each milestone must be demo-able and reviewable in a single founder session. Founder review becoming the bottleneck — review load is designed into the milestone rhythm.

**Deliverables:** Ordered milestone plan with demo criteria and definition-of-done per milestone; MVP definition-of-done checklist mapped to Brief §6; complexity buffers; founder–Claude working rhythm; living-document integration rules.

---

## 11. What we deliberately will NOT write now (anti-goals)

No documents for: microservices or Kubernetes architecture, multi-region scaling, video editing architecture, public developer API productization, team/collaboration features, ML model *training* infrastructure (we consume hosted models; we don't train), or compliance certifications (SOC 2 and friends). Each becomes relevant only at a scale we have not earned yet. Writing them now would be procrastination dressed as diligence. (The modular-platform principle is what keeps these futures *possible* without designing them today.)

## 12. Adjacent documents (needed, but not architecture)

- **Product Requirements:** already exists — the Product Brief v1.0 serves as the PRD.
- **Beta launch & community plan:** the distribution execution plan (Brief §11); post-architecture, pre-beta.
- **Privacy policy & terms of service (user-facing legal):** drafted from D4 and D9 inputs near launch; plain-language first.

(UX flows & wireframes, listed as adjacent in v1.0, are now part of D13.)

## 13. Approval & change process for this plan

This plan follows the D0 rules it proposes: it is **Draft** until the founder approves; once approved, adding/removing/reordering documents requires a changelog entry and re-approval. Approving this plan approves the *roadmap, phase structure, and gate criteria* — each individual document still gets its own review (against the D0 checklist) and approval as it is written.

---

## Changelog

- **v2.0 (2026-07-19)** — Founder review applied: all 15 refinements incorporated. (1) All calendar dates removed; milestone gates replace the schedule. (2) Clarity-over-page-count made rule #1. (3–5) New documents D13 UX & Design System, D14 AI Prompt Library, D15 Competitor Research. (6–9) Living documents added: L1 Engineering Principles, L2 Decision Log, L3 Technical Debt Register, L4 Risk Register (L4 absorbs D12's former risk register). (10–11) New documents D16 Testing Strategy, D17 Asset Management Strategy. (12) Versioning strategy folded into renamed D11. (13) Documentation Review Checklist added to D0 and applied at every approval. (14) v1.0 pillars preserved unchanged. (15) Modular-platform/replaceable-subsystems principle added to L1 and as D1's replaceability matrix. Document count: 13 → 18 numbered + 4 living. Awaiting founder approval.
- **v1.0 (2026-07-18)** — Initial documentation roadmap: 13 documents across 3 tiers, ~3-week dated writing schedule. Superseded by v2.0.

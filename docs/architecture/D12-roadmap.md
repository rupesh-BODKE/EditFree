# D12 — Development Roadmap & Delivery Strategy

> **The architecture's execution order.** This document converts D1–D11's approved designs into the permanent build sequence: the layers, their dependencies, the milestone discipline, and the laws that keep delivery honest under pressure. Per the founder's mandate (Architecture Plan v2.0, refinement 1), progress is measured in gates passed and milestones demonstrated — never calendar dates. This is not a sprint plan; it is the architectural answer to "in what order must this system come into existence?"

| Field | Value |
|---|---|
| **Document ID** | D12 |
| **Title** | Development Roadmap & Delivery Strategy |
| **Type** | Execution (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 3 — Execution |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [Architecture Plan v2.0](../02-architecture-plan.md) · [D0](D0-documentation-standards.md) · [L1](../living/L1-engineering-principles.md) · [D1](D1-system-overview.md) · [D2](D2-tech-stack.md) · [D3](D3-ai-pipeline.md) · [D4](D4-data-privacy.md) · [D5](D5-performance-budgets.md) · [D6](D6-api-contracts.md) · [D7](D7-client-architecture.md) · [D8](D8-ui-design-system.md) · [D9](D9-state-data-flow.md) · [D10](D10-observability.md) · [D11](D11-devops-platform.md) · [D15](D15-competitor-research.md) |
| **Downstream** | The build itself · D13 (design work sequenced here) · D16 (test tiers arrive per layer) · D14 (prompts serve these units) · L2/L3/L4 (the living documents' build-phase rhythms activate here) |
| **Last updated** | 2026-07-20 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Development philosophy](#2-development-philosophy)
3. [Development layers](#3-development-layers)
4. [Dependency rules](#4-dependency-rules)

*(Table of contents extends as subsequent parts of this document are drafted.)*

---

## 1. Purpose

### 1.1 Why D12 exists

**Rule:** the build order of EditFree is a designed, approved artifact — not an emergent property of enthusiasm.
**Rationale:** with fifteen approved documents describing one system, the space of possible build orders is enormous and almost all of them are wrong: orders that build features before their enforcement exists (caps after the hero flow — the business model arriving late), orders that defer the hardest risk (the editor engine last — discovering the #1 risk, R-D7-1, with no buffer left), orders that build atop unverified assumptions (the chain before the spikes — D2 §10's evidence gates skipped). The Architecture Plan made D12 the capstone: the honesty checkpoint where the full design set is reconciled against buildability *before* code (its charter: "if the timeline doesn't survive contact with the full design set, we renegotiate scope here, not in week five").
**Long-term consequence:** every future "what next?" has a documented answer traceable to dependency logic; scope renegotiations happen against a written sequence, visibly (D0 §21), never by silent drift.

### 1.2 Relationship with D1–D11

**Rule:** D12 sequences what D1–D11 decided; it never re-decides. Where this document names a component, the owning document's design is the complete specification (D0 P5's link-don't-copy).
**Rationale:** the roadmap's authority is *ordering*, not *content* — a roadmap that re-describes designs forks them (the drift D0 exists to prevent).
**Long-term consequence:** design changes ripple to the roadmap through amendments to their owning documents first; the roadmap stays thin, current, and conflict-free.

### 1.3 Relationship with D13–D16

**Rule:** D13 (UX/design system values), D14 (prompt library), and D16 (testing strategy) are Phase-3 peers whose *work* is sequenced by this document (D13's tokens land before UI-heavy layers; D16's tiers arrive with the layers they verify; D14 exists before build kickoff per the Plan's gate); their *content* is theirs.
**Rationale:** the peers are consumed mid-build — sequencing them inside the layer model prevents the classic failure of design and tests trailing implementation (L1 §22's premise; D8 §12.6's handoff needs a slot, not a hope).
**Long-term consequence:** design, testing, and tooling are build-order citizens with the same standing as code.

### 1.4 Why execution order is an architectural decision

**Rule:** ordering is governed by the same discipline as any architecture choice: justified, trade-off-named, founder-approved, amendable only visibly (D0 §21).
**Rationale:** order determines *which risks are discovered when* (the editor spike early vs late is the difference between a scoped adjustment and a crisis — L1 §24 DP3's evidence-proportional-to-stakes applied to time), *what each unit can rely on* (building atop unbuilt foundations forces mocks that lie), and *what the founder can see* (demo-able milestones are the founder's course-correction instrument — the Plan's Linear-method mandate).
**Long-term consequence:** ordering disputes during build are resolved by this document's laws, not by momentum.

### 1.5 Why implementation priority differs from feature priority

**Rule:** the build order follows *dependency and risk*, not user-facing importance. The hero feature (cutout — Brief §3) is the product's #1 feature and deliberately *not* the first thing built: it rides atop identity, caps, storage, jobs, and the engine — all of which precede it.
**Rationale:** feature priority answers "what matters most to users?"; implementation priority answers "what must exist for that to work honestly?" — conflating them ships demos (a cutout with no caps is a quota-burning demo, not the business — Brief §7's model requires enforcement *at* the hero's birth, not after).
**Long-term consequence:** every feature arrives *complete with its obligations* (enforcement, telemetry, tests, scenes — L1 §31's Done); the product never passes through a phase where its promises are decorative.

### 1.6 Why roadmap stability matters

**Rule:** the layer structure (§3) and dependency laws (§4) are permanent; the milestone details (later parts) may re-plan within them via D0 §21's visible-change path.
**Rationale:** a roadmap re-shuffled weekly is not a roadmap — it's mood with formatting; but a roadmap that cannot adapt to spike findings (D2 §10's evidence may reorder vendor work) is a fossil. The split — stable structure, adaptable schedule-within-structure — is the same two-tier design as D2 §3.4's architecture-vs-vendor confidence.
**Long-term consequence:** the founder can trust the shape of the journey while the journey adapts to evidence (L1 §24 DP6's decisions-expire, bounded to the right tier).

### 1.7 Long-term maintainability goals

**Rule:** the build order optimizes for the system's *maintainers*, not its launch: each layer leaves behind its tests (D16's tier), its documentation currency (L1 §23 DC3), its L2/L3/L4 entries, and its operational runbooks (D11 DP9) — the build's residue *is* the maintainable system.
**Rationale:** a launch achieved by deferring maintainability is a launch of future rewrite (L1 CP8; the Brief's suite future needs the MVP's bones to be load-bearing, D1 §21).
**Long-term consequence:** at MVP's completion, the suite era inherits a governed, tested, documented platform — not a prototype that shipped.

### 1.8 Team assumptions

**Rule:** the plan assumes exactly the real team: one founder (~20 hrs/week — Brief §9: decisions, reviews, product judgment, community) + Claude (execution across memoryless sessions — L1 §21's premise). Every unit of work is sized for session-completability or explicitly designed for multi-session continuity through the written record (D0's whole purpose).
**Rationale:** plans written for imaginary teams produce real failures; the founder's hours are the scarcest resource (D0 §14's economy) and are budgeted to judgment surfaces (D11 §5's authority map), never to toil.
**Long-term consequence:** the rhythm (later parts) is sustainable indefinitely — no crunch architecture, no hero weeks (quality gates over deadlines: the founder's standing re-prioritization).

### 1.9 Scope

**Rule:** D12 covers: the development philosophy (§2); the permanent layer model with dependencies and completion criteria (§3); the dependency laws (§4); the milestone plan with demo criteria and the definition of done (later parts); risk-driven sequencing (spikes-first discipline); the working rhythm (founder↔Claude cadence, living-document integration); scope-adjustment governance; and the MVP completion definition mapped to Brief §6.
**Rationale:** the Plan's D12 charter, delivered under the founder's no-dates refinement.
**Long-term consequence:** one document answers "how does building work here?" for every future contributor.

### 1.10 Explicit non-goals

**Rule:** D12 is not: a task tracker (tasks live in the working sessions and PRs); a Gantt chart or dated schedule (refinement 1's ban — gates and milestones only); an estimation exercise (effort classes appear only where sequencing needs them — L1 §29 AP15's no-false-precision); a feature-request intake (scope changes ride the Brief's amendment path); or a post-MVP suite roadmap (the suite era gets its own planning under D0's process when the Brief's §13 future activates — L1 §29 AP3 applies to planning too).
**Rationale:** each non-goal is a document-rot vector — roadmaps die by absorbing project management's daily churn.
**Long-term consequence:** D12 stays a *constitution of order*, amended rarely, consulted always.

## 2. Development philosophy

Ten permanent laws of building — the L1 constitution applied to sequence:

### DL1 — Foundation before features

**Rule:** no feature work begins until the platform skeleton (Layers 0–1) is deployed end-to-end: pipeline, environments, config seam, telemetry spine, and the walking skeleton serving through production.
**Rationale:** features built before the foundation exist twice — once on mocks, once for real (the rework tax); and the foundation's absence is invisible until the worst moment (the first deploy attempted in week six discovers what week one should have — D11 §1.1's death list).
**Long-term consequence:** every feature from the first onward ships through real gates to real environments — DP6's always-shippable holds from the start.

### DL2 — Documentation before implementation

**Rule:** the D0 constitution's DC1, restated as build law: no unit of work begins without its governing design being approved; discoveries that contradict designs amend the document first (D0 §21), then the code.
**Rationale:** the project's entire method (fifteen documents before one line of product code) would be betrayed by its own build phase otherwise; the memoryless maintainer needs the docs true *continuously*, not eventually (L1 §23 DC3).
**Long-term consequence:** the documentation corpus remains the reliable map of the system forever — the project's defining asset compounds instead of rotting.

### DL3 — Contracts before integrations

**Rule:** where two components meet, their contract (D6's endpoints, D3's operation vocabulary, D7's engine interface, D9's flow shapes) is implemented and conformance-tested *before* the integration is built; both sides build against the contract's fakes (D7 §17's seams) until real.
**Rationale:** L1 §11 AF1's whole design; integrations built contract-last weld their accidents together (the tangle D6 §1 exists to prevent).
**Long-term consequence:** components remain independently buildable, testable, and replaceable — the seams stay seams.

### DL4 — Infrastructure before scale

**Rule:** the capacity machinery (quota guards, burn ledger, caps, alerts — D3 §10, D5 §15, D10's cost series) exists *before* the traffic that needs it; scale responses follow the D5 escalation ladder, never improvisation.
**Rationale:** at $0, the first unwatched viral hour can exhaust a month's quota (L1 §16 CO3) — the instruments must precede the exposure.
**Long-term consequence:** growth is a watched, valved event from day one; the survival machinery is never retrofitted under fire.

### DL5 — Security before convenience

**Rule:** the security posture (validation at boundaries, least-privilege credentials, secrets custody — D11 §10, D1 §14) is built *with* each layer, never deferred to a hardening phase; no "temporarily open" configurations exist even in preview (D11 SM5).
**Rationale:** hardening phases harden what shipped, not what should have shipped; and the $0 constraint makes credential hygiene existential (a leaked spend key is the outage — D11 S-1).
**Long-term consequence:** there is never a "before we cared about security" stratum in the codebase — the archaeology stays clean.

### DL6 — Testing before optimization

**Rule:** each layer's D16 tier (the tests that pin its contracts) lands with the layer; optimization waits for measurement against those pinned behaviors (L1 CP4; D5's budgets arbitrate).
**Rationale:** optimizing untested code optimizes unverified behavior (the classic way correctness quietly trades for speed); the budgets, not instincts, name what needs optimizing (L1 §29 AP2).
**Long-term consequence:** performance work is always safe (the nets exist) and always justified (the numbers demanded it).

### DL7 — Automation before repetition

**Rule:** D11 DP2's law as build discipline: the second manual performance of anything (deploy step, test run, benchmark pass, config change) triggers its automation or its runbook — before the third performance.
**Rationale:** the build phase is where operational toil patterns set; toil tolerated in week two is toil institutionalized by week ten.
**Long-term consequence:** the operational load at launch is already the steady-state load — launch changes traffic, not workload.

### DL8 — Incremental delivery

**Rule:** every milestone ends in something demonstrable through a preview URL (the Plan's Linear-method mandate; D11's preview surface) — a walking slice of real behavior, never a report of internal progress.
**Rationale:** demo-ability is the founder's only honest window into progress (Brief §9's ship-first learning style; undemonstrable progress is unverifiable progress — L1 §29 AP15 applied to status).
**Long-term consequence:** the founder's course-correction points arrive continuously; no big-bang integration risk accumulates (L1 §28 MG2's expand-contract, applied to the product's own growth).

### DL9 — Small validated changes

**Rule:** work lands in PR-sized units through the full gate set (D11 §7) — no long-lived branches, no batch merges, no "big integration Friday" (D11 DP6's operational law as build law).
**Rationale:** change size is diagnosis size; the gates' value is per-change (a week's batch passing gates proves the batch, not the pieces).
**Long-term consequence:** main's history is a sequence of verified, revertable, comprehensible steps — the L1 §21 archaeology stays readable forever.

### DL10 — Never rewrite without architectural reason

**Rule:** rework during build happens only when: a design amendment demands it (D0 §21's path), a measurement demands it (L1 CP4), or a named L3 debt's repayment is scheduled — never from taste, framework fashion, or "while I'm here" (L1 §29 AP4/AP13).
**Rationale:** the rewrite impulse is the solo-project killer (momentum dies in the third rewrite of the same module); the architecture's seams (D1 §20) exist precisely so imperfect implementations can be replaced *later, measurably, locally*.
**Long-term consequence:** velocity compounds; the L3 register holds the itch list honestly; replacements happen through the designed swap paths.

## 3. Development layers

### 3.1 The layer model

EditFree's build divides into **eight ordered layers** (0–7). The numbering is dependency depth, not calendar: a layer *may* begin when its dependencies' exit criteria are met, and lower layers continue hardening while higher layers build (layers are strata, not sprints). The Plan's future phases (suite, billing, enterprise-class concerns) are deliberately *outside* this model — they are post-MVP planning under D0's process (§1.10; the Brief §13 future consumes the seams these layers leave, D1 §21).

| Layer | Name | Purpose | Primary designs consumed |
|---|---|---|---|
| **L-0** | Project Foundation | The governed workshop: repo, pipeline, environments, config/secrets seams, the walking skeleton | D11 (whole), D2 (ADR-0011/0009/0003), D0 (operationally) |
| **L-1** | Core Platform | The system's spine: Gateway + module skeletons, database + migrations, telemetry spine, error contract | D1 (A1/A5/B-rules), D4 (schema), D6 (envelope/errors), D10 (registry + pipeline) |
| **L-2** | Identity & Limits | The ladder and the meter: anonymous identity, counters/caps, quota surfaces, account auth + upgrade | D4 (§11–12), D6 (§10, §15), D2 (ADR-0008), D1 (§13) |
| **L-3** | Storage & Content Lifecycle | The byte path and the promises: buckets + prefixes, upload slots, TTL rules, the sweep, deletion flows | D4 (§10, §13–14), D6 (§11, §14), D1 (A6/A7), D2 (ADR-0005) |
| **L-4** | Editing Engine & Client Core | The product's hardest core: engine + history, client layers/stores, canvas rendering, recovery, the D13-dressed UI system | D7 (whole), D8 (whole), D9 (whole), D13 (tokens/components as they land), D5 (§10–12's budgets binding) |
| **L-5** | AI Platform | The magic, complete with its obligations: adapters + chain, job flow end-to-end, benchmark harness, cost ledger, refunds | D3 (whole), D6 (§12), D2 (ADR-0006/0007 + spikes S1–S3), D5 (§13) |
| **L-6** | Export & Completion | The finished job: compositing, platform presets, the share prompt, project save/history surfaces | D7 (§11's export rows), D6 (§13), Brief §6's completion set, D15 (L-3's whole-flow lesson) |
| **L-7** | Launch Hardening | The public bar: full e2e + a11y verification, D9-security posture checks, legal/policy surfaces (D4 §16.5), the launch checklist, beta operations | D16 (full pyramid), D11 (launch checklist), D4 (§16), D5 (V0/V1-hardened budgets), D10 (full watch live) |

### 3.2 Per-layer contracts

**L-0 — Project Foundation.**
*Responsibilities:* repository + branch protection; the seventeen-stage pipeline (D11 §6) with gates armed (initially thin suites — the gates' *structure* lands first); Local/Preview environments live; staging-slot + production provisioned; config matrix + secrets custody initialized (D11 §4/§10); the **walking skeleton**: a hello-shell client + health-endpoint backend deploying through the full promotion path to production.
*Dependencies:* the approved document set; vendor accounts (founder — D11 §5's account law).
*Completion criteria:* a one-line change reaches production through every gate, founder-approved, with deploy markers visible in telemetry.
*Exit criteria:* the D2 §10 spikes (S1–S4, V0/V1) are executed and founder-signed (the evidence gates — they ride L-0's infrastructure and *must* complete before L-5 commits to vendors; D2's Proposed ADRs harden here).
*Risks:* vendor-verification surprises reordering D2's selections (R-D2-2 — the spikes exist to surface this now).
*Future impact:* every subsequent unit inherits working delivery; the skeleton is the permanent integration proof.

**L-1 — Core Platform.**
*Responsibilities:* the modular monolith's skeleton (five modules with B-rule boundaries — D1 §7); Postgres schema v1 + migration discipline (D4 §9, D11 §9.3); the Gateway with envelope/error/requestId conventions (D6 §7, §16 — the catalog's shape with its first codes); the telemetry registry + both pipelines + first dashboards (D10); boot validation (D11 CF1).
*Dependencies:* L-0 complete.
*Completion criteria:* contract tests pin the envelope + error geometry; the schema's lifecycle tests pass (D16's lifecycle tier against a test bucket/DB); telemetry events flow from both client and server to sinks with schema conformance green.
*Exit criteria:* D6's conventions demonstrated on at least one real resource (sessions bootstrap — L-2's first slice rides in).
*Risks:* module-boundary erosion at birth (the B-rules' lint/CI enforcement must land *with* the skeleton, not after — D16's architecture tests are L-1 deliverables).
*Future impact:* the boundaries drawn here are the suite's boundaries (D1 §21); erosion here is permanent.

**L-2 — Identity & Limits.**
*Responsibilities:* anonymous mint + token custody (D6 §10.1, D4 §11.1); the atomic counter + cap config (D4 §12); quota echo + standalone endpoint (D6 §15); account auth via the S4-spike-selected library (ADR-0008); the work-preserving upgrade (D4 §11.2, D6 §10.2); rate limiting's first tier (D6's `RATE_LIMITED` surface).
*Dependencies:* L-1 (schema, Gateway, contracts).
*Completion criteria:* the ladder's flows pass their D16 scenarios (mint → count → cap-refuse → upgrade with quota carry); fail-closed behavior verified (D1 F6's test); the honest-limits data serves (echo + reset clocks IST-true).
*Exit criteria:* caps enforce against real counted operations (initially a stub counted op — the *enforcement* is real before the *magic* exists; §1.5's law).
*Risks:* auth-library integration friction (R-D2-4 — S4's spike bounds it before this layer commits).
*Future impact:* the business model's mechanics exist before any feature can burn quota uncounted — DL4 delivered.

**L-3 — Storage & Content Lifecycle.**
*Responsibilities:* buckets + prefix regimes + platform TTL rules (D4 §10, §13.1); upload slots + the direct byte path (D6 §11, D1 A6); the sweep's five passes + audit trail (D4 §13.2–13.3); user deletion flows including the cascade (D6 §14, D4 §14); lifecycle dashboards + promise-integrity alerts (D10's privacy compliance view).
*Dependencies:* L-2 (identity scopes the keys — D4 §10.1's identity_scope).
*Completion criteria:* create-age-delete tests green against real storage (D4 §13.4's setup-time verification); reconciliation runs clean; deletion receipts synchronous (D6 §14's semantics); the anonymous TTL rule verified live.
*Exit criteria:* the promise machinery audits itself (a full sweep cycle with audit lines and zero discrepancies on test content).
*Risks:* S3-dialect edges at the storage seam (bounded by ADR-0005's thin adapter; the conformance tests catch).
*Future impact:* every byte the product ever holds is clocked from the first upload — the D15 O-5 positioning is mechanically true before launch marketing exists.

**L-4 — Editing Engine & Client Core.**
*Responsibilities:* the engine (document model, operations, history — D7 §9–10) with its property tests; the client's five layers + stores + actions/selectors (D7 §4–7, D9's whole law); canvas rendering + preview channel (D7 §15); session persistence + recovery (D7 §13); the D8 primitive/control tiers dressed by D13's tokens (D13's value work is sequenced *into* this layer); the local-op matrix's rows live (D7 §11).
*Dependencies:* L-1 (client foundation, telemetry); L-2/L-3 only for the flows that touch them (upload-adjacent stores) — the engine itself is dependency-light (deliberately: the hardest work starts as early as its foundations allow — §4's risk-first law).
*Completion criteria:* the engine's unit/property tier green; frame-budget rows measured on the emulated binding pair (D5 §12); recovery survives the crash tests (D7 §17's seams); the keyboard-complete core paths verified (D8 TS-5's first pass).
*Exit criteria:* a creator can upload, crop, adjust, undo, and recover a session — the *local* product complete and instant (the D1 §8 split's client half demonstrated without AI).
*Risks:* **R-D7-1 — the #1 technical risk lives here**; its buffer is structural: L-4 is the *longest* layer by design, starts at its earliest dependency-legal moment, and its scope is bounded by the two-node model (D7 §9.1) — scope relief valves (founder decisions) are pre-identified in the milestone plan (later parts).
*Future impact:* the engine seam is the suite's foundation (D1 §21); its quality ceiling is the product's ceiling.

**L-5 — AI Platform.**
*Responsibilities:* adapters for the S1-cohort platforms + conformance suite (D3 §6); chain selector + breakers + quota guards (D3 §10); the job flow end-to-end (D6 §12 ↔ D3 §9 ↔ D9 §10.2/10.4's composites); cold-start policy + warming (D3 §11); the benchmark harness + founding scores (D3 §15 — the founding cohort was S1's spike; the *harness* productionizes here); the cost ledger + burn dashboards (D3 §14, D10's cost view); refund mechanics (D3 R5 ↔ D4 QC2).
*Dependencies:* L-2 (caps — the counted operation becomes real), L-3 (bytes), L-4 (the pending protocol + scenes need the client core); the S1–S3 spikes (vendor evidence — L-0's exit).
*Completion criteria:* the hero journey's cloud half passes its D16 scenarios including every F-row this layer owns (F1/F2/F7/F8 + P-F1–P-F8); the benchmark suite runs on schedule; the ledger's transactional exactness verified (D10 §13's routing tests); refunds render in the same paint as failures (D9 §10.4).
*Exit criteria:* **the magic moment works end-to-end** — upload → cutout → composite on canvas — within D5 §13's budgets on the binding pair, with quota honestly counted and every failure path demonstrably designed.
*Risks:* provider-floor reality vs D5's allocation (R-D5-1 — the spikes bound it; the chain's structure absorbs single-vendor failures).
*Future impact:* the operation vocabulary's additivity (D3 §4.3) makes every future AI capability an extension, not a redesign.

**L-6 — Export & Completion.**
*Responsibilities:* full-resolution compositing + platform presets (D7 §11's export rows; the preset data model); the export scenes + share prompt (Brief §11's honest bet, D13's surfaces); project save/list/open with expiry honesty (D6 §13, D4 §14.2); the completed hero journey (D15 L-3's whole-flow positioning).
*Dependencies:* L-4 (compositing rides the processing layer), L-5 (results to export), L-2 (account rung for saves).
*Completion criteria:* the export-path spike's verdict implemented (local-first with the server fallback if the D1 §8 assumption failed); presets export correctly across the Brief §6 set; the share prompt's funnel events flow (D10's product view).
*Exit criteria:* the full Brief §6 feature set demonstrable as one unbroken flow: land → upload → cutout → refine → export → share prompt — the D15 §20 "completed job" gap closed.
*Risks:* the export assumption (D1 §8's spike-gated bet) — its fallback is pre-designed (one more job type; no new machinery).
*Future impact:* the preset-as-data seam (D1 §21) carries every future platform without code.

**L-7 — Launch Hardening.**
*Responsibilities:* the full D16 pyramid live (e2e set, keyboard-only run, the complete conformance families); security posture verification (boundary tests, the D11 §10 custody audit, dependency review — the D9-security-original's operational residue); V1's market-fact verification + D5's evidence hardening (the (P) values' spike-backed finalization); the legal pass (D4 §16.5 — policy + terms from the inventory); launch checklist execution (D11's); beta operations live (alert routing, the weekly rhythm, dashboards consulted).
*Dependencies:* L-0–L-6 complete.
*Completion criteria:* the MVP definition of done (later parts — Brief §6 mapped, all gates green, budgets hardened, promises verified).
*Exit criteria:* founder launches.
*Risks:* the unknown-unknowns layer — bounded by everything before it (the whole method's bet: fifteen documents and seven layers of verified increments make L-7 a *confirmation* layer, not a discovery layer).
*Future impact:* launch is the beginning of the operated life every document designed for — the quarterly calendar (D11 §14.2) takes over.

### 3.3 Dependency and interaction structure

```mermaid
graph TB
    L0["L-0 Foundation<br/>(pipeline · environments · skeleton · SPIKES)"]
    L1["L-1 Core Platform<br/>(modules · schema · contracts · telemetry)"]
    L2["L-2 Identity & Limits<br/>(ladder · counters · caps)"]
    L3["L-3 Storage & Lifecycle<br/>(bytes · TTLs · sweep · deletion)"]
    L4["L-4 Engine & Client Core<br/>(THE HARD CORE — earliest legal start)"]
    L5["L-5 AI Platform<br/>(chain · jobs · benchmark · ledger)"]
    L6["L-6 Export & Completion<br/>(the finished job)"]
    L7["L-7 Launch Hardening"]

    L0 --> L1
    L1 --> L2
    L2 --> L3
    L1 -->|"engine's light dependency<br/>(starts early, runs long)"| L4
    L2 --> L5
    L3 --> L5
    L4 --> L5
    L4 --> L6
    L5 --> L6
    L6 --> L7
```

*Caption: the dependency lattice. Two long spines run in parallel after L-1: the platform spine (L-2→L-3→L-5) and the client spine (L-4, started at its earliest legal moment because it carries R-D7-1). They converge at L-5's job flow and complete in L-6. The spikes live in L-0's exit — evidence before vendor commitment.*

**Why this ordering cannot change:** each edge is a *definitional* dependency, not a preference — caps before AI because an uncounted hero is the business model absent (§1.5); storage before AI because jobs move bytes (D1 §9); identity before storage because keys are identity-scoped (D4 §10.1); the engine early because risk-discovery time is the one non-renewable resource (§4's law); export after both spines because it composites their products; hardening last because it verifies a whole. Reordering any edge either builds on absence (mocks that must be rebuilt — DL3's violation) or defers risk discovery (the anti-pattern §1.4 names).

## 4. Dependency rules

The permanent laws governing the lattice — each binding on all build-phase decisions:

- **DR1 — Nothing starts before its prerequisites' exit criteria.** A layer's work begins when its §3.2 dependencies are *exited* (criteria met, founder-demonstrated), not merely "mostly done." **Rationale:** "mostly done" dependencies are the mocks-that-lie factory (DL3); exit criteria are the honest boundary. **Consequence:** pressure to start early converts into pressure to *finish the prerequisite* — effort flows to the true bottleneck.
- **DR2 — No circular dependencies, in build order as in architecture.** The lattice is acyclic (§3.3); a proposed unit that needs a higher layer's product is mis-scoped (split it) or mis-ordered (move it). **Rationale:** D1's acyclic module law (B-rules) has a temporal twin — build cycles manifest as "we'll stub it and come back," which becomes permanent stubs. **Consequence:** every stub has a scheduled death (its layer's completion criteria) or doesn't exist.
- **DR3 — Infrastructure before features** (DL1/DL4 as dependency law): the pipeline, telemetry, caps, and clocks precede what they govern. **Consequence:** no feature ever operates ungoverned, even for a week.
- **DR4 — Database before application logic.** Schema + migration discipline (L-1) precede every module that reads it; schema changes during build follow D4 PP4 (expand-contract, tested) from the *first* migration — there is no "before we cared about migrations" era. **Rationale:** L1 §27 BC4's user-data law binds from the first real row; discipline installed late meets data installed early. **Consequence:** the D11 §9.3 machinery is exercised dozens of times before it ever touches production user data.
- **DR5 — Contracts before implementations** (DL3 as law): D6's shapes, D3's vocabulary, D7's interfaces implement-and-pin before their consumers integrate. **Consequence:** the conformance suites (D16's contract families) are *born with* their contracts — CT coverage lag (R-D6-1) is structurally resisted.
- **DR6 — APIs frozen before frontend expansion.** Within each layer, the server-side contract slice lands and pins before the client's dependent surfaces build against it (the L-2/L-3/L-5 pattern: endpoint → contract tests → client flows). **Rationale:** pre-beta contract freedom (D6 §6.2) is for *designed* change, not churn under a building client. **Consequence:** client rework tracks design amendments, never contract drift.
- **DR7 — Security review before production exposure.** Each layer's boundary surfaces (new endpoints, new credential scopes, new input paths) pass their D16 boundary tests + the D11 custody checks before production deploy — per layer, not per launch (DL5). **Consequence:** L-7's security pass is confirmation, not discovery.
- **DR8 — Testing before release** (DL6 as law): a layer's D16 tier is part of its completion criteria — untested completion is not completion (L1 §31's clause 2). **Consequence:** the pyramid grows with the system; no test-debt bow-wave builds toward launch.
- **DR9 — Rollback defined before deployment.** Every deployable unit rides D11 §9's flows (which carry rollback by construction); every migration is expand-contract-staged (D11 §9.3); every config change is history-appended (D4 PP6). **Rationale:** D11 DP7 — reversibility is what makes shipping routine. **Consequence:** no build-phase deploy is ever a one-way door.
- **DR10 — Documentation updated in the same development unit** (DL2; L1 §23 DC3): the PR that changes behavior changes its document (or carries the amendment). **Consequence:** the corpus's truth is continuous; D0's CT3-class drift gates enforce where mechanized.
- **DR11 — Architecture decisions override schedule pressure.** When a milestone strains, the relief valves are (in order): scope within the milestone (founder-decided cuts from the demo, visibly), milestone re-planning (D0 §21's visible path), Brief-level scope renegotiation (the founder's honest checkpoint) — **never** gate relaxation, boundary erosion, or silent quality trades (D5 §18.1's law; D11 §7's override table is the complete exception list). **Rationale:** the founder's own re-prioritization (quality gates over deadlines) is the standing order; pressure-driven architecture decay is the debt nobody approved. **Consequence:** schedule stress produces *decisions*, documented and owned — never erosion.
- **DR12 — Temporary shortcuts require documented approval.** Any deliberate deviation from a design (a stubbed path, a deferred obligation, a narrowed implementation) exists only with its L3 entry (D0 §19's same-session law; L1 §29 AP7) naming its repayment trigger; shortcuts without entries are defects wherever found. **Consequence:** the L3 register is the complete, honest map of the gap between design and build at every moment — the founder can always see it.

**Dependency validation:** at each milestone review (the rhythm, later parts): the lattice check (is any in-flight work violating DR1/DR2?), the L3 sweep (DR12's entries against their triggers), the gate-integrity check (DR11 — no informal relaxations), and the docs-currency spot-check (DR10). **Failure examples, named so they're recognizable:** *"Let's build the cutout UI while the job API stabilizes"* — DR6 violation; the UI gets built twice. *"Ship the hero without caps for the demo, add limits after"* — DR3/§1.5 violation; the demo becomes the product and the business model becomes a retrofit. *"Skip the storage sweep until after launch, TTLs mostly work"* — DR12 without an entry + a promise shipping decorative (D4's whole regime says no). *"The engine's hard; let's do export screens first and come back"* — the risk-deferral §1.4 names; R-D7-1 discovered with no runway. Each example's antibody is the law it violates.

---

**Cross-document consistency note:** this part sequences — it does not re-decide. Every component named herein is specified by its owning document (§1.2's rule); every law herein extends a named upstream principle (L1's constitution, D0's process, D11's operations) into the temporal dimension. Conflicts, if found, resolve in the owning document's favor per D9 SG-9's host-deference pattern.

## 5. Development milestones

### 5.1 The milestone model

A **milestone** is a stable architectural state: the moment a §3 layer's exit criteria are met, demonstrated, and founder-signed. Milestones are the layers' *completion events* — M-0 through M-7 map one-to-one onto L-0 through L-7 (the lattice is the schedule's skeleton; the milestones are its joints). No dates attach to any milestone (refinement 1's ban); the sequence and the criteria are the plan. Layers may *overlap in work* (L-4's early start — §3.3's parallel spines) but milestones *complete in dependency order* (a milestone cannot close before those it depends on — DR1 at milestone scale).

### 5.2 The milestones

**M-0 — Repository Foundation** *(closes L-0)*
*Purpose:* the governed workshop exists; evidence gathering complete.
*Architectural objective:* D11's platform operational end-to-end; D2's Proposed ADRs hardened by spike evidence.
*Deliverables:* pipeline with armed gates; four environments; config/secrets custody initialized; the walking skeleton in production; **the spike reports (S1–S4, V0/V1) founder-signed with D2's vendor selections hardened** (D2 §10's acceptance gates).
*Entry criteria:* document set approved (Gates 0–3 of the Plan); vendor accounts created.
*Exit criteria:* one-line change → production through every gate; spikes signed; D5's (P) values updated with S2/V0 evidence (D5 §17.5's hardening map, first pass).
*Success metrics:* pipeline ≤10 min (D11 §6.1); skeleton's D5 §11 load row measured on the binding pair.
*Founder demonstration:* the founder approves a production deploy from their own screen (the GV-D1 gate exercised); reviews the spike evidence summaries.
*Risks:* R-D2-2 (verification surprises) — absorbed here by design.
*Deferred work:* none (a foundation with deferrals isn't one).
*Documents primarily affected:* D2 (ADRs → Accepted), D5 (hardening pass 1), L2 (spike decisions).
*Long-term impact:* every later unit ships through real machinery; the evidence era begins.

**M-1 — Core Platform** *(closes L-1)*
*Purpose:* the system's spine stands.
*Architectural objective:* D1's modular monolith skeleton with enforced boundaries; the contract, schema, and telemetry foundations live.
*Deliverables:* five module skeletons + B-rule enforcement (lint/CI — D16's architecture tests); schema v1 + migration machinery exercised; Gateway with envelope/error/requestId (D6 §7/§16's geometry); telemetry registry + pipelines + first two dashboards (Reliability, Cost — D10 §12's priority pair); boot validation (CF1).
*Entry criteria:* M-0.
*Exit criteria:* sessions bootstrap serves as the first real contract (D6 §10.3 pinned by contract tests); telemetry flows end-to-end with schema conformance.
*Success metrics:* contract suite green; architecture tests green; deploy-marker events visible in dashboards.
*Founder demonstration:* the founder loads a preview URL, sees the shell bootstrap a session, and views the same event landing in the dashboard — the system's nervous system visible.
*Risks:* boundary erosion at birth (mitigated: enforcement lands *with* the skeleton — L-1's completion criteria).
*Deferred work:* error catalog codes beyond the bootstrap set (arrive with their features — additive, D6 §6.3).
*Documents affected:* none structurally (implementation of approved designs).
*Long-term impact:* the boundaries that will host the suite are drawn and defended from day one.

**M-2 — Identity & Limits** *(closes L-2)*
*Purpose:* the ladder and the meter are real.
*Architectural objective:* Brief §7's business mechanics enforced before any feature can consume quota.
*Deliverables:* anonymous mint + persistence; atomic counters + cap config (runtime-tunable — the D11 §9.4 path); quota echo + endpoint; account auth (S4's library) + the work-preserving upgrade; first-tier rate limiting.
*Entry criteria:* M-1.
*Exit criteria:* the full ladder demonstrated: mint → count (stub op) → cap-refuse (the limit card's data serving) → sign-up → upgrade with quota carry-over verified.
*Success metrics:* D16's ladder scenarios green including fail-closed (F6) and race cases (D9 §14's interleavings); IST reset semantics verified across a simulated midnight.
*Founder demonstration:* the founder burns a stub cap in preview, hits the honest limit (remaining/reset data visible), signs up, and watches their quota carry — the conversion moment's mechanics, live.
*Risks:* R-D2-4 (auth library) — S4's spike already bounded it.
*Deferred work:* abuse defenses beyond first-tier rate limits (harden through L-7 as exposure grows — L3-tracked).
*Documents affected:* none structurally.
*Long-term impact:* no quota-consuming feature can ever exist un-metered (§1.5's law made concrete).

**M-3 — Storage Platform** *(closes L-3)*
*Purpose:* bytes move; promises tick.
*Architectural objective:* D4's clock machinery live and self-auditing before any user content exists.
*Deliverables:* buckets + prefix regimes + platform TTL rules; upload slots + direct byte path with resume; the five-pass sweep + audit trail; deletion flows (project/session/cascade) with synchronous receipts; the Privacy Compliance dashboard.
*Entry criteria:* M-2 (identity-scoped keys).
*Exit criteria:* a full lifecycle demonstrated on test content: upload → TTL/sweep deletion → audit line → reconciliation clean.
*Success metrics:* create-age-delete tests green against live storage; sweep discrepancies = 0; deletion receipt p95 within D6 §14's budget class.
*Founder demonstration:* the founder uploads in preview, deletes, and reads the audit line — then sees an aged object vanish by TTL with its reconciliation record: the promise machinery, witnessed.
*Risks:* S3-dialect edges (adapter-bounded).
*Deferred work:* none on the promise path (D4's regime admits no deferral — §6's cannot-postpone list).
*Documents affected:* D4's TTL value finalizes (the public-promise number — founder-signed).
*Long-term impact:* D15 O-5's checkable-promise positioning is true before the first real user.

**M-4 — Editing Engine** *(closes L-4)*
*Purpose:* the hard core conquered; the local product complete.
*Architectural objective:* D7/D8/D9's client — the MVP's deepest build — working within budgets on the binding pair.
*Deliverables:* the engine (document/operations/history) + property tests; five client layers + stores/actions/selectors under D9's law; canvas + preview channel; persistence/recovery; D8's primitive/control/composite tiers dressed by D13's tokens; the local-op rows live and instant.
*Entry criteria:* M-1 (client foundation); M-2/M-3 for their touching flows (upload path integration lands here against real slots).
*Exit criteria:* the local product: upload → crop/adjust/undo → recover-after-crash — instant, keyboard-complete on core paths, budget-green.
*Success metrics:* D5 §12's frame rows green on the emulated pair + the first physical-device pass (D5 §17.4); recovery scenarios green; the D8 taxonomy audit clean (zero forks).
*Founder demonstration:* the founder edits a photo on a throttled preview session — feels the instant-ness — then kills the tab and recovers their work with history intact (the trust moment, D7 UR2).
*Risks:* **R-D7-1 — the plan's central risk.** Structural buffers: earliest legal start (§3.3); the two-node scope bound (D7 §9.1); pre-identified relief valves (founder scope decisions): adjustment preview-tier fallback (D7 §11's designed degradation), erase-region UX simplification, panel-precision paths trailing canvas gestures. The valve *never* pulled: engine correctness, recovery, or budget gates (DR11).
*Deferred work:* WebGL renderer (the measured escape — D7 §15.1); virtualization (PR-5's seam).
*Documents affected:* D7 §11's export-path assumption resolves (the spike verdict lands here or in M-6's entry).
*Long-term impact:* the suite's engine seam exists, tested, at its permanent quality bar.

**M-5 — AI Platform** *(closes L-5)*
*Purpose:* the magic, complete with its obligations.
*Architectural objective:* D3's pipeline live: swappable, benchmarked, cost-counted, failure-designed.
*Deliverables:* the S1-cohort adapters + conformance; chain selector + breakers + guards; jobs end-to-end (submit → poll → terminal with the D9 §10.4 composite); cold-start policy + warming; the productionized benchmark harness on cadence; the cost ledger + burn dashboards + runway alerts; refund mechanics.
*Entry criteria:* M-2 + M-3 + M-4 (the convergence point — §3.3); spikes signed (M-0).
*Exit criteria:* **the hero journey end-to-end within D5 §13's budgets**: upload → cutout → composited on canvas, quota counted, refund-on-failure verified, every owned F-row demonstrably designed.
*Success metrics:* job success rate on test volume; benchmark suite scoring on schedule; ledger-vs-job transactional exactness green; the P-F rows' scenario tests green.
*Founder demonstration:* the founder performs their first real cutout on preview — the magic moment — then watches a *forced* provider failure fall through the chain and a forced total-failure refund their quota in the same paint (the honest-failure demo matters as much as the magic one).
*Risks:* R-D5-1 (provider floors) — spike-bounded; R-D9-2 (the terminal composite) — its scenario/race suite is an M-5 deliverable.
*Deferred work:* warm-probe tuning beyond initial config (operational, post-launch data-driven).
*Documents affected:* D3's chain config becomes operational truth (L2-logged order, founder-signed).
*Long-term impact:* the operation vocabulary and its harness carry every future AI capability.

**M-6 — Export & Completion** *(closes L-6)*
*Purpose:* the whole job, finished.
*Architectural objective:* Brief §6's feature set as one unbroken flow; D15 L-3's whole-flow moat closed.
*Deliverables:* full-res compositing + the preset set; export scenes + the share prompt (funnel-instrumented); project save/list/open with expiry honesty; the completed hero journey.
*Entry criteria:* M-4 + M-5.
*Exit criteria:* land → upload → cutout → refine → export (each Brief §6 preset) → share prompt — demonstrated as one flow, anonymous and signed-in variants.
*Success metrics:* the export row's budget green (or the fallback's activation criteria met and implemented); funnel events flowing (Product Health dashboard live); project window semantics verified (touch/re-arm/retire).
*Founder demonstration:* the founder completes a real thumbnail for a real (or staged) video — the product used *as a creator* for the first time, start to finish.
*Risks:* the export assumption's fallback path (pre-designed — one job type).
*Deferred work:* additional presets beyond the Brief §6 set (data-driven additions, post-launch).
*Documents affected:* none structurally.
*Long-term impact:* the completed-job identity (the positioning's spine) is real.

**M-7 — Launch Readiness** *(closes L-7)*
*Purpose:* the public bar cleared.
*Architectural objective:* everything verified, hardened, and operable — §6.9's launch requirements met.
*Deliverables:* the full D16 pyramid including keyboard-only e2e; security posture verification (boundaries, custody audit, dependency review); V1 market verification + D5 evidence hardening complete; the legal pass (policy + terms live); D11's launch checklist executed; beta operations running (alerts routed, weekly rhythm active).
*Entry criteria:* M-6.
*Exit criteria:* the MVP definition of done (§6.7) — and the founder's launch decision.
*Success metrics:* all gates green on the release candidate; zero P1-class open issues; the D5 budget table fully hardened (no (P) values remain).
*Founder demonstration:* the founder walks the launch checklist personally and signs it — the last approval before the world.
*Risks:* the confirmation-not-discovery bet (§3.2 L-7); residual unknowns bounded by seven layers of verified increments.
*Deferred work:* everything in §6.4's deferred list, by design.
*Documents affected:* the Brief (launch annotations), all annexes current.
*Long-term impact:* the operated life begins; the quarterly calendar (D11 §14.2) takes over as the governing rhythm.

**Post-MVP milestones (informational only — §1.10's non-goal):** M-8+ (suite modules per D1 §21's seams; the paid tier per Brief §7's ladder; mobile-web layouts per D8 §10.4's promise; Hindi+ localization per D15 §19's logged lever) are named here solely so the MVP's seams are visibly *pointed somewhere* — their planning is future work under D0's process, activated by the founder post-launch.

### 5.3 Milestone transition and validation rules

- **MT1 — A milestone closes by demonstration, not declaration:** the founder-demonstration requirement is constitutive (DL8's law) — the milestone's exit criteria are shown working on a preview/staging surface, and the founder signs (the D0 §13 approval pattern applied to build states).
- **MT2 — The completion validation pass:** at each close: exit criteria checked item-wise; the layer's D16 tier green in CI (DR8); the L3 sweep (open shortcuts against triggers — DR12); the L4 re-score for the layer's risks (D0 §20's rhythm); the docs-currency check (DR10); the D5 budget-health pass (D5 §18.3 — the milestone review *is* its rhythm).
- **MT3 — Transitions are forward-only with visible re-opening:** a closed milestone's regressions are defects (P1/P2 per impact — D10's language), not re-opened milestones; if an exit criterion proves wrongly-passed, the re-opening is a founder-visible event (D0 §21's honesty), never silent.
- **MT4 — Between-milestone work obeys the lattice:** overlapping layer work (the parallel spines) proceeds under DR1's exit-criteria law — L-4 work during M-2/M-3's closes is legal (its dependencies are M-1-class); L-5 work before M-4's close is not (the convergence dependency).

## 6. MVP strategy

### 6.1 Why the MVP exists, and why it is intentionally incomplete

The MVP is a *market experiment with a permanent foundation*: its job is to put the empty-intersection position (D15 O-1 — full-quality free cutout, complete flow, genuinely light, India-first) in front of real creators and measure the Brief §12 metric (retention) — nothing more. It is intentionally incomplete in *breadth* (one hero flow, few presets, no suite) because breadth before retention-evidence is speculation with a payroll (L1 §5 S2). It is deliberately *complete in depth*: everything it does carries its full obligations (enforcement, promises, budgets, tests, scenes) — the incompleteness is horizontal, never vertical.

### 6.2 Why architecture quality is never sacrificed for speed

The founder's standing order (quality gates over deadlines) plus the economic logic: this MVP's foundation *is* the company's long-term asset (the suite builds on these exact seams — D1 §21; the D15 L-6 trust moat compounds on these exact promises). A fast-but-rotten MVP would spend the one thing the $0 constraint cannot buy back: the rebuild time. DR11 is this subsection as law.

### 6.3 Included capabilities (the Brief §6 set, complete)

AI cutout & object removal + auto-enhance (the D3 vocabulary); basic editing (crop/rotate/resize/adjustments — instant, unlimited); platform export presets; anonymous-first usage with the 5/20 ladder; optional accounts + the 7-day window; the share prompt; the honest-limits UX throughout; process-and-delete privacy, mechanically true.

### 6.4 Excluded and deferred

**Excluded (not built, no seams pending):** generation, templates-as-front-door, ads, watermarks, per-image pricing — the D15 anti-copy list's refusals (AC-1–AC-12) are permanent exclusions, not deferrals. **Deferred (seams exist, work postponed):** the paid tier (the ladder's next rung — Brief §7); suite modules (D1 §21's seams); mobile-web layouts (D8 §10.4's inheritance); dark mode (D8 §12.4's binding); WebGL renderer, virtualization, push channels, PWA packaging (each with its named seam and trigger); localization (D15 §19's logged lever); the D2 §22 exit rehearsals not yet drilled.

### 6.5 Quality expectations and technical debt policy

The MVP ships at the documents' full bar: every gate green (D11 §7), every budget hardened (D5), every promise mechanical (D4), every failure designed (the F-tables). Technical debt exists only as L3 entries (DR12) — the register is expected to be *non-empty and honest* at launch (a zero-debt claim would be the lie L1 §29 AP15 bans) but every entry carries its trigger and no entry sits on the §6.6 cannot-postpone list.

### 6.6 What cannot be postponed even for MVP

The non-negotiable set, named so pressure never renegotiates it implicitly: **(1) cap enforcement at the hero's birth** (§1.5 — the business model is not a fast-follow); **(2) the deletion machinery** (D4's clocks + sweep + audit — the promise ships working or the promise isn't made); **(3) fail-closed counting** (D1 F6 — uncounted spend is unbounded spend); **(4) refund-on-failure** (D3 R5 — meter honesty is the trust floor); **(5) the performance gates** (D5 §18.1 — the identity is not a later optimization); **(6) recovery** (D7 §13 — work-is-sacred is not a feature tier); **(7) the a11y floor** (D8 P8's primitive-tier guarantees); **(8) secrets custody + boundary validation** (DL5); **(9) the honest-limits data surfaces** (D15 O-3 — the positioning *is* the product); **(10) telemetry's privacy law** (D10 PE2 — one violation poisons the checkable-promise stance). Each traces to a promise or survival mechanism — the classes of things whose absence converts the launch into a different, worse product.

### 6.7 Acceptance criteria (the MVP definition of done)

The MVP is done when: every Brief §6 capability demonstrates in the M-6 unbroken flow; every §6.6 item verifies; all D16 tiers green including the keyboard-only e2e; the D5 table fully hardened with all rows green on the binding pair; the D4 §13.4 verification cycle has run clean on production infrastructure; the legal surfaces are live (D4 §16.5); the D11 launch checklist is founder-signed; and the L3/L4 registers are current with no §6.6-class entries open.

### 6.8 Rollback and launch readiness

Launch readiness includes *retreat* readiness: every deployable's rollback armed (D11 §9), the caps' emergency valve rehearsed (a config-tightening drill — D5 §15's ladder rung 1 exercised before real traffic), and the D1 F-table's degradation scenes verified (launch-day failures land on designed surfaces). The D11 launch checklist is the operational gate; §6.7 is the product gate; the founder holds both signatures.

### 6.9 Success measurements

Post-launch, the MVP is measured by the Brief's own metric ladder (instrumented in M-1–M-6): the hero funnel's completion rate (activation), D1/D7/D30-class retention (the north star — Brief §12), share-prompt and sign-up conversion (the growth loops' honesty check — Brief §11's bet gets its data), cap-utilization distribution (the 5/20 calibration evidence — Brief §7's future tuning), and cost-per-edit against the demand model (the economics' reality check — D2 §4.3 vs actuals). Product decisions post-launch ride this evidence (L1 CP4's regime extending to the product itself).

## 7. Progressive delivery strategy

### 7.1 The rollout stages

The MVP reaches the world through five gates — each a deliberate exposure increase with its own stability bar:

| Stage | Purpose | Eligible users | Stability bar | Required verification | Monitoring | Rollback readiness | Approval |
|---|---|---|---|---|---|---|---|
| **Internal Development** | The build itself (M-0→M-6) | Founder + Claude | Preview-grade; breakage normal on branches, main always deployable (DP6) | Per-PR gates (D11 §7) | Environment-tagged sinks | Per-deploy (D11 §9) | Per-PR merge; founder at demos |
| **Internal Validation** | M-7's hardening: the team as users | Founder + Claude, production infrastructure | Production-grade; defects are P-classed | Full D16 pyramid + launch checklist items | Full D10 regime live | All paths armed + the caps drill run | Founder (M-7's close) |
| **Closed Alpha** | First outside eyes: trusted creators (single-digit count) | Founder-invited individuals | Honest-beta: designed failures acceptable, promise failures are P1s | The full bar + real-device sessions from India where inviteable | Watch-priority: funnel + error rates + burn | Same-day response posture (D10 §9.2) | Founder per invite |
| **Private Beta** | Scale the evidence: tens of creators; the retention metric starts meaning something | Invite/waitlist (founder-controlled growth) | Stable core; degradations designed and communicated | Regression-free release cadence (§8); benchmark cadence live | Full dashboards consulted on rhythm; capacity runway watched (D5 §15) | The valve rehearsed under real (small) load | Founder (stage entry + growth rate) |
| **Public Beta → GA** | The Brief's launch: open door, India-first channels (Brief §11's distribution) | Everyone | The §6.7 bar continuously; "beta" labels honesty about age, not quality | The full regime, continuously | Everything, on the operated-life rhythm (D11 §14.2) | Full runbook readiness (D11 §11) | **Founder (the launch decision)** — GA follows public beta when the D5 §15 capacity picture and defect rates hold at open-door volume |

### 7.2 Promotion and rollback rules

**Promotion:** a stage promotes when its exit bar holds *at its current exposure* (Internal Validation exits via M-7; Alpha exits when its cohort completes hero journeys without promise-class failures; Private Beta exits when retention instrumentation reads clean and capacity runway sustains the projected open-door step — the D2 §4.3 model's first real test); every promotion is a founder decision informed by the stage's dashboard evidence (the D0 §14 review-packet pattern applied to exposure). **Rollback between stages:** exposure can *contract* (pausing invites, closing the door temporarily) as an operational act (founder-decided, honestly communicated — the D15 L-6 trust rules bind: contraction is stated plainly, never disguised); a promise-class failure (P1 on the §6.6 list) at any stage triggers contraction + the incident path (D11 §12) before re-expansion. **The rollout's law:** exposure never outruns evidence — each stage exists to make the next one boring.

```mermaid
graph LR
    ID["Internal Dev<br/>(M-0→M-6)"] --> IV["Internal Validation<br/>(M-7)"]
    IV --> CA["Closed Alpha<br/>(single digits)"]
    CA --> PB["Private Beta<br/>(tens; retention data begins)"]
    PB --> PUB["Public Beta<br/>(open door — the launch)"]
    PUB --> GA["GA<br/>(label follows evidence)"]
    CA -.->|"promise-class failure:<br/>contract + incident path"| IV
    PB -.->|contract| CA
    PUB -.->|"pause door"| PB
```

*Caption: five exposure gates, founder-held. The dotted paths are designed retreats — exposure contraction is an operational tool, not a failure of nerve.*

## 8. Release governance

### 8.1 Release philosophy and cadence

Releases are *small, boring, and evidence-gated* (D11 DP6/DP8): the release unit is whatever verified increment is ready when the release rhythm arrives — cadence is *regular but unforced* (a release with nothing ready ships nothing; the rhythm exists to prevent batch-accumulation, not to force output). During Internal Development: continuous (per-merge preview, milestone-gated production pushes). From Closed Alpha onward: the release workflow (D11 §6.2's release trigger) with the full staging-slot ceremony per production push.

### 8.2 Versioning policy (the Architecture Plan's folded-in mandate, delivered)

**Product releases follow SemVer with pre-1.0 semantics:** `0.MINOR.PATCH` through the MVP era — MINOR: capability additions and milestone closes; PATCH: fixes and non-capability changes. **`1.0.0` is the GA event** (the label follows §7.1's evidence, founder-declared). Post-1.0: MAJOR reserves for breaking-promise-class changes (API `/v2` events — D6 §6; user-visible contract breaks), MINOR for capabilities, PATCH for fixes. **Relaxed pre-1.0 discipline, explicitly:** breaking internal changes ride MINOR bumps pre-launch (D6 §6.2's freedom) — the ceremony scales with the dependent count (ADR-0011's folded versioning note honored: pre-1.0 pedantry is refused). **Version numbering rules:** versions stamp artifacts at release cut (D11 §8.1); no version reuse ever; the version's changelog entry is written at cut (never retroactively).

### 8.3 Release classes

| Class | Trigger | Path | Approval |
|---|---|---|---|
| **Standard (MINOR/PATCH)** | The rhythm + ready increments | Full ceremony: cut → staging-slot → checklist → production (D11 RB-1) | Founder (GV-D1) |
| **Hotfix (PATCH)** | P2-class defect needing out-of-rhythm shipping | The same ceremony, expedited (the slot verification compresses to the affected surfaces + regression smoke — never skipped) | Founder (same gate; expedition ≠ exemption) |
| **Emergency (PATCH)** | P1-class: product down / promise broken | RB-2's rollback *first* (restore service by retreat); the forward fix then rides the hotfix path — emergencies roll back, they don't rush forward | Rollback: Claude executes immediately (RB-2's authority); the forward fix: founder gate as always |
| **Config release** | Cap/chain/sampling changes | The D11 §9.4 path (no artifact; history-appended) | Per D11 §5's authority map (founder where product-facing) |

**Breaking-change policy:** post-launch breaking changes follow D6 §6's ladder (parallel `/v2`, deprecation window) + a MAJOR version + explicit release-note prominence — and the D15 L-6 rule binds them: user-visible contractions (a cap tightening, a capability removal) are announced honestly in advance, never shipped silent (the never-silently-tighten law is release governance, not just marketing posture).

### 8.4 Release documentation and audit

Every release carries: its **changelog entry** (the D0 §12 format: what changed and why, per version, newest-first — the repository's release log is the product's changelog spine); **release notes** for user-visible changes from Closed Alpha onward (plain language, D13's copy standards — what a creator sees differently); the **deploy markers** (D10's events — the audit's automatic half); and the **ops log line** (D11 DP9 — who approved, when, verification outcome). **Release audit:** the quarterly platform review (GV-D9) sweeps the release history: ceremony compliance (any gate bypasses? — expected: zero), rollback events + their postmortems, version-changelog integrity. **Rollback governance:** rollbacks are releases in reverse (versioned events with markers and log lines — D11 §9's paths); a rollback's postmortem (D11 §12.4) is mandatory at P1 class; repeated rollbacks of one subsystem trip the L4 re-score (a quality signal, not just an operational one).

```mermaid
graph LR
    RC["Increment ready<br/>(gates green on main)"] --> CUT["Release cut<br/>(version + changelog written)"]
    CUT --> SLOT["Staging-slot<br/>(ceremony per class — §8.3)"]
    SLOT --> APPR["Founder approval<br/>(GV-D1 — the one human gate)"]
    APPR --> PROD["Production<br/>(markers + verification window)"]
    PROD --> DONE["Release done<br/>(notes published · ops log · audit trail)"]
    PROD -.->|"regression"| RB["Rollback (RB-2)<br/>= a versioned reverse release"]
    RB -.-> PM["Postmortem → fixes ride the next release"]
```

*Caption: the release lifecycle. One ceremony, four classes, one approval gate, and the reverse path as a first-class citizen.*

---

**Cross-document consistency note:** Part 2 instantiates Part 1's lattice as milestones and wraps it in the delivery machinery D11 built — every ceremony referenced is D11's, every gate D5/D11's, every promise D4's, every scope boundary the Brief's. Where this part names numbers (cohort sizes, stage bars), they are delivery-governance values owned here; where it names designs, the owning documents govern (§1.2's rule, standing).

## 9. Implementation governance

### 9.1 The development workflow (the unit of work's life)

Every unit of work follows one shape: **select** (from the current milestone's scope, lattice-legal — DR1) → **design-check** (is the governing document approved and sufficient? — DL2; gaps trigger amendments first) → **build** (in a branch, PR-sized — DL9) → **verify** (the full gate set — D11 §7) → **review** (preview URL + the review packet where founder judgment is touched — D0 §14) → **land** (merge; docs/L2/L3/L4 updates in the same unit — DR10/DR12) → **demonstrate** (accumulated into the milestone's demo — MT1). No unit skips stages; the workflow *is* the quality system experienced at working speed.

### 9.2 Decision ownership and approval workflow

The decision map is already law — this section consolidates its pointers: product decisions and scope: **founder** (D0 §38; Brief amendments via D0 §21); technical decisions within approved designs: **Claude executes, recommends, and records** (D0 §39; L2/ADR per D0 §16–18's threshold); the judgment surfaces (releases, chain order, caps, TTL/promise values, gate policy, exposure stages): **founder-signed** per D11 §5's authority map + §7.2's stage gates; everything else mechanical: runbook-governed (D11 DP2). **Approval workflow:** the D0 §13 pattern applies at every scale — Claude prepares (with the packet: summary, decision points, trade-offs, self-check), the founder decides; no self-approval exists anywhere in the system (D0 R13.1; D11 GV-D1).

### 9.3 Architecture review and change management

**Standing architecture review** rides the milestone close (MT2's validation pass) — boundary integrity, budget health, register currency: the architecture is re-verified at every joint, not annually. **Change management** is D0 §21, applied by tier: implementation choices within designs (L2 lines, free); design amendments (the owning document's MINOR/MAJOR path with founder sign-off); cross-document changes (the owning-document-first rule — §1.2; D9 SG-9's deference pattern resolves ownership disputes). **The build phase adds one rule:** discoveries mid-build that contradict a design *stop that unit* until the amendment lands (DL2's law — hours of documentation beat weeks of divergence).

### 9.4 Scope control and risk escalation

**Scope control:** the milestone's deliverable list is its scope contract; additions ride the §11 evaluation path (never "while I'm in there" — L1 §5 S2 at task scale); the DR11 relief-valve ladder governs subtraction under pressure. **Risk escalation:** risks surface through the standing instruments (L4's register, D10's alerts, the milestone's L4 re-score — MT2); escalation to founder-decision follows the L4 owner map + D11 §12.1's incident split; a risk crossing probability/impact thresholds (H/H class) interrupts the milestone for a founder session (the one designed interruption — risk outranks rhythm).

### 9.5 Documentation synchronization

The corpus stays true by the same-unit law (DR10) + the mechanized drift gates (D6 CT3's diff; D0-convention checks in the docs lane — D11 §6.2) + the milestone docs-currency check (MT2) + the quarterly annex sweep (GV-D8). The synchronization *direction* is constitutional: documents lead, code follows (DL2); where reality teaches, the amendment records the lesson before the code embodies it.

## 10. Team operating model

### 10.1 Responsibilities

**Founder** (the judgment surface — ~20 hrs/week, Brief §9): product decisions and scope; every approval gate (documents, milestones, releases, exposure stages, the judgment-surface config); review of demos and packets; community/distribution work (Brief §11's founder-driven channels); the learning journey (Brief's teach-while-building mandate — the packets and demos are the curriculum). **Claude** (the execution surface): all building, testing, operating within approved designs; preparation of every decision (packets with recommendations + reasoning — D0 §39's honest-advisor duties); the living documents' upkeep (L2/L3/L4 in the moment — D0's same-session laws); the runbook execution (D11's actor map); the standing rhythms' mechanics (reviews assembled, drills run, sweeps executed).

### 10.2 Decision boundaries and communication rules

The boundary test (from D0 §38–39, operational): *does this choice change what the product promises, costs, or shows users?* → founder. *Is this how-to-implement within an approved design?* → Claude, recorded. Ambiguous cases → framed as a decision point in the next packet (never resolved by silence — D0 R14.3's surface-doubts duty). **Communication rules:** decisions travel in packets (structured: context, options, recommendation, trade-offs — D0 §14); status travels in demos (DL8 — working software over reports); risk travels immediately (the §9.4 interruption class); everything else batches to the rhythm (respecting the founder's hours — §1.8).

### 10.3 Review cadence and progress reporting

**The working rhythm:** *per-session* — Claude works units through §9.1's workflow, L2/L3/L4 current at session end (the memoryless handoff discipline — L1 §21); *weekly-class touchpoint* — the founder reviews accumulated preview work + the P2/P3 digest + pending decision points (D10 §9.2's routing rhythm); *per-milestone* — the demonstration + MT2's validation pass + the packet for the close decision; *quarterly (post-launch)* — D11 §14.2's consolidated calendar. **Progress reporting is demonstration-first** (DL8): the preview URL is the status report; the milestone map (which criteria met, which open) is the progress metric; no percent-complete theater (L1 §29 AP15 — a criterion is met or it isn't).

## 11. Scope evolution

### 11.1 Feature-request evaluation and change classification

Every scope idea (founder inspiration, alpha feedback, competitive observation) enters one funnel: **classify** — (a) *within-MVP adjustment* (touches current milestone scope → the §9.4 control path), (b) *MVP-scope change* (adds/removes Brief §6 capability → a Brief amendment, founder-decided with the packet's honest cost: what it displaces), (c) *post-MVP candidate* (the default class → logged to the post-MVP intake, no further cost now — §1.10's non-goal protecting the build). **The evaluation questions** (the packet's shape for class b): which promise/metric does it serve (Brief §12's retention lens)? what does it displace (zero-sum honesty at fixed capacity)? does it violate any anti-copy refusal (D15 §23 — the immune system consulted)? what does it cost in §6.6's non-negotiable obligations (every feature carries its full depth — §6.1's vertical-completeness law)?

### 11.2 Amendment process and deferred-work policy

Amendments ride D0 §21 with this document's additions: milestone-plan changes are MINOR D12 amendments (visible re-planning — §1.6's adaptable tier); layer/dependency-law changes are MAJOR (the stable tier — expected never). **Deferred work** lives in exactly two registers: the §6.4 deferred list (seams named, triggers named) and L3 (shortcuts with repayment triggers) — deferral without a register entry is the forgotten-forever anti-pattern (DR12's law); both registers sweep at milestones (MT2) and quarterly (GV-D9).

### 11.3 Technical debt, compatibility, and roadmap evolution

**Debt management:** L3's regime (D0 §19) with the build-phase rhythm: entries born in-session (DR12), re-scored at milestones, repaid when triggers fire (DL10's third legitimate rework reason). **Backward compatibility:** the L1 §27 ladder governs by dependent-count (pre-beta freedom → beta-onward discipline — D6 §6.2's line; user-data promises bind from the first real row always — DR4). **Long-term roadmap evolution:** post-MVP, this document gains its successor planning (the M-8+ era) through a new planning cycle under D0's process — D12 itself is *not* extended feature-by-feature (the roadmap stays a constitution, §1.10; the suite era gets its own capstone document consuming the same lattice discipline).

## 12. Long-term execution rules

The permanent laws — the build phase's constitution, consolidated:

### XR1 — Architecture over speed

**Rule:** approved architecture is never violated for velocity; the DR11 relief ladder (scope, re-plan, renegotiate) is the *only* response to pressure.
**Rationale:** architecture violated under pressure is debt nobody priced (L1 §5's compounding); the seams' entire value (D1 §20) assumes their integrity.
**Long-term consequence:** the platform the suite inherits is the platform the documents describe.

### XR2 — Evidence over assumptions

**Rule:** decisions ride evidence at their stakes' tier (L1 §24 DP3): spikes before vendor commitment (M-0's exit), measurements before optimization (DL6), stage evidence before exposure promotion (§7.2), retention data before post-MVP bets (§6.9).
**Rationale:** the $0 constraint cannot afford assumption-driven rework; the whole D2→D5 evidence machinery exists to make evidence cheap.
**Long-term consequence:** the project's beliefs stay calibrated; surprises shrink monotonically.

### XR3 — Documentation over memory

**Rule:** the written record is the project's only memory (D0 §1's founding thesis): same-unit updates (DR10), in-session registers (DR12), packet-borne decisions (§10.2) — nothing load-bearing lives in recollection.
**Rationale:** the team's memory model (memoryless sessions + a part-time founder) makes this survival, not style (L1 §21/§23).
**Long-term consequence:** any future collaborator — or any future session — inherits the whole project by reading.

### XR4 — Stability over shortcuts

**Rule:** shortcuts exist only as registered L3 entries with triggers (DR12); the §6.6 list admits no shortcuts at all.
**Rationale:** unregistered shortcuts are the invisible rot (L1 §29 AP7); the register converts temptation into managed debt.
**Long-term consequence:** the gap between design and build is always visible, priced, and shrinking.

### XR5 — Quality over deadlines

**Rule:** the founder's standing order, as execution law: gates never relax for dates (there are no dates — refinement 1); milestones close when criteria hold (MT1).
**Rationale:** the project's own history (the founder's re-prioritization at the Plan's approval) made this the explicit trade; deadline-driven quality decay is the industry's default failure this project was structured against.
**Long-term consequence:** every shipped state is a state the team stands behind indefinitely.

### XR6 — Small validated changes

**Rule:** DL9 permanently: PR-sized units, full gates per unit, no batching, no long-lived divergence.
**Rationale:** change size is risk size and diagnosis size (D11 DP6); the gates' guarantees are per-change guarantees.
**Long-term consequence:** main's history remains an audit trail of verified steps forever.

### XR7 — Continuous improvement

**Rule:** the improvement loops run on their rhythms regardless of phase: postmortems convert incidents (D11 §12.4), quarterly reviews convert drift (GV-D9, OG-6, BC5), benchmark cadence converts quality data (D3 §15.5), the L3/L4 sweeps convert debt and risk — improvement is scheduled work, not spare-time aspiration.
**Rationale:** a two-person system improves by mechanism or not at all (the same logic as D10's alerts: rhythm compensates for attention scarcity).
**Long-term consequence:** the platform gets *better* under operation, not just bigger.

### XR8 — Never violate approved architecture without formal amendment

**Rule:** the capstone law (DL2 + DR11 + D0 §21 as one sentence): no code contradicts an approved document; contradictions are resolved by amendment-first, visibly, founder-signed where the tier demands.
**Rationale:** this is the whole method's integrity condition — fifteen documents govern only if governance is unconditional; the first silent violation prices every document at zero.
**Long-term consequence:** the documentation corpus remains the system's true constitution for the product's entire life — the asset this project's method exists to create.

```mermaid
graph TB
    subgraph LAWS["The execution constitution"]
        XR1["XR1 Architecture > speed"] --> XR8
        XR2["XR2 Evidence > assumptions"] --> XR8
        XR3["XR3 Documentation > memory"] --> XR8
        XR4["XR4 Stability > shortcuts"] --> XR8
        XR5["XR5 Quality > deadlines"] --> XR8
        XR6["XR6 Small validated changes"] --> XR8
        XR7["XR7 Continuous improvement"] --> XR8
        XR8["XR8 — No violation without amendment<br/>(the integrity condition)"]
    end
    XR8 --> GOV["D0 §21's amendment machinery<br/>+ the founder's signature"]
```

*Caption: seven laws converge on the eighth — the integrity condition that makes the entire documentation method real. Its enforcement mechanism is D0's, its authority the founder's.*

END OF D12 PART 3

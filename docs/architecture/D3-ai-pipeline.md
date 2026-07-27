# D3 — AI Provider Abstraction & Inference Pipeline

> **The engine behind the magic.** This document turns D1's AI Pipeline subsystem (S4) and D2's open-model chain decision (ADR-0007) into an implementation-ready design: the operation contracts, the adapter architecture, the job state machine, the fallback chain, the cost model, and the quality benchmark that together make EditFree's hero feature fast, swappable, and honest about failure.

| Field | Value |
|---|---|
| **Document ID** | D3 |
| **Title** | AI Provider Abstraction & Inference Pipeline |
| **Type** | Foundation (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 1 — Foundation |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [D0 Documentation Standards](D0-documentation-standards.md) · [L1 Engineering Principles](../living/L1-engineering-principles.md) · [D15 Competitor Research](D15-competitor-research.md) · [D1 System Architecture](D1-system-overview.md) · [D2 Tech Stack & ADRs](D2-tech-stack.md) |
| **Downstream** | D5 (round-trip budgets consume §12's latency model) · D6 (job API contracts mirror §9's states) · D7 (client job UX consumes §9/§13) · D8 (quota refund rules interlock §10) · D10 (telemetry consumes §14's cost model) · D16 (benchmark harness implements §15) · D17 (benchmark set governance) · L4 (risk updates from §17) |
| **Last updated** | 2026-07-20 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [AI philosophy](#3-ai-philosophy)
4. [AI operation vocabulary](#4-ai-operation-vocabulary)
5. [Provider abstraction goals](#5-provider-abstraction-goals)
6. [Adapter architecture overview](#6-adapter-architecture-overview)
7. [Inference lifecycle overview](#7-inference-lifecycle-overview)
8. [Terminology and document conventions](#8-terminology-and-document-conventions)
9. [Job state machine](#9-job-state-machine)
10. [Fallback chain and provider selection](#10-fallback-chain-and-provider-selection)
11. [Cold starts, timeouts and warming strategy](#11-cold-starts-timeouts-and-warming-strategy)
12. [Latency model and budget interlock](#12-latency-model-and-budget-interlock)
13. [Result handling and client delivery](#13-result-handling-and-client-delivery)
14. [Per-edit cost model](#14-per-edit-cost-model)
15. [Quality benchmark system](#15-quality-benchmark-system)
16. [Privacy gate: provider onboarding checklist](#16-privacy-gate-provider-onboarding-checklist)
17. [Failure modes and risk updates](#17-failure-modes-and-risk-updates)
18. [Decisions summary and downstream consumption](#18-decisions-summary-and-downstream-consumption)
19. [Approval record](#19-approval-record)
20. [Changelog](#20-changelog)

---

## 1. Purpose

D1 decided *that* EditFree's AI runs behind a seam we own (A4), asynchronously (A3), with privacy gated at the boundary (A5) and failure designed in (A9). D2's ADR-0007 decided *what* fills the seam: open-weight models executed on at least two hosted inference platforms in a fallback chain. This document decides **how** — at the level of detail where implementation can begin without further architectural questions:

- The **operation contracts**: exact inputs, outputs, and semantics for each AI capability the product offers (§4).
- The **adapter architecture**: how a provider is wrapped, registered, selected, and retired (§5–§6).
- The **inference lifecycle**: what happens between "user taps Remove Background" and "pixels appear," including every state, timeout, retry, and fallback along the way (§7, §9–§13).
- The **economics**: the per-edit cost model that D10 instruments and the business model stands on (§14).
- The **quality machinery**: the benchmark system that gatekeeps every provider and makes swaps safe (§15).
- The **privacy gate**: the onboarding checklist no provider skips (§16).

> **Why this matters:** The pipeline is simultaneously EditFree's reputation (the hero feature, Brief §3), its biggest cost center (L1 §16's dominant marginal cost), and its least controllable dependency (L1 §18's premise). A design that nails the happy path but improvises on cold starts, quota exhaustion, or quality drift would ship a demo, not a product. This document exists so that every one of those realities has a designed answer before code.

## 2. Scope

**In scope.** The AI Pipeline module (S4) and its collaboration contracts: operation definitions; the provider adapter interface and registry; chain configuration and selection logic; the job state machine as S4 experiences it (extending D1 §9's flow with inference-specific states); timeout/retry/warming policy; result post-processing and delivery; the canonical per-edit cost model; the benchmark suite's design (content classes, scoring rubric, cadence); and the provider onboarding gate.

**Out of scope.** Which specific platforms fill the chain (D2 §10's S1–S3 spikes decide with evidence; this document is spike-independent by design — it works whatever the spikes select); the queue's substrate mechanics (ADR-0006 settled it; §9 consumes it as the queue seam); job API wire contracts (D6 owns; §9's states are its input); client-side progress UX (D7/D13 own; §13 hands them the material); quota *enforcement* (D8 owns S6; §10 interlocks with its refund rules); benchmark image sourcing/licensing mechanics (D17 owns; §15 defines requirements).

**Change discipline.** This document implements D1 without amendment — every design below traces to a D1 decision ID or D2 ADR. If implementation reveals a need to change the architecture (a new state D1's flow can't express, a seam D1 didn't draw), the path is a D1/D2 amendment first (D0 §21), never a quiet workaround here (L1 §23 DC3).

## 3. AI philosophy

Five stances govern every design choice in this document. They extend L1 §18's principles into pipeline-specific commitments:

1. **The model is a commodity; the harness is the asset.** Models leapfrog quarterly and platforms repriced yesterday (D15 §21). EditFree's durable AI advantage is never "we picked the best model" — it is the harness that *measures* candidates (benchmark, §15), *swaps* them safely (adapters + nets, §6), and *notices* when reality changes (telemetry, §14; weekly benchmark runs, §15.5). We invest accordingly: the harness gets engineering excellence; any individual model gets a thin adapter. **Why:** this is L1 §18 AI1–AI3 turned into an investment rule — and it is what makes ADR-0007's chain architecture real rather than aspirational.
2. **Inference is a guest in our house, not the other way around.** Providers see the minimum: image bytes and operation parameters — never identity, never usage history, never context (D1 DF3). Providers keep nothing: the onboarding gate (§16) verifies retention terms before an adapter exists. Providers decide nothing: chain order, timeouts, and quality bars are our configuration, informed by our measurements. **Why:** L1 §7 PR3 and §8 applied jointly — privacy and anti-lock-in are the same discipline here.
3. **Every millisecond is accounted for, and most of them aren't ours.** The AI round-trip is EditFree's slowest user-facing path and the one we control least (network + queue + cold start + inference). The design response is not heroics but *accounting*: §12 decomposes the round-trip into named segments, each with an owner, a budget line (D5 sets numbers), and a telemetry tag (D10). What is measured per-segment can be improved per-segment; what is measured as a blob can only be worried about. **Why:** L1 CP4 (measure first) applied to the path that decides whether "fastest" survives the hero feature.
4. **Failure is a first-class output.** A cutout job has three honest outcomes: a great result, a designed failure (F1/F2's polite recovery, quota refunded), or — the one we refuse — a silent hang. The state machine (§9) has no state without a user-visible meaning and no path without an exit; timeouts are chosen, not defaulted; and the fallback chain's exhaustion is a *designed scene* (D1 F2's messaging), not an exception trace. **Why:** L1 §14 RE2, §19 EH6; the first impression is the product (Brief §3), and first impressions include first failures.
5. **Quality is a number with a date, or it is a rumor.** No provider enters, moves within, or survives in the chain except by benchmark score (§15). The benchmark reflects *our* users' content — Indian skin tones, jewelry, fabric, low-light phone shots (L1 §18 AI2; D15 §21's hard-case mapping) — because a model that aces stock photography and fails a sari's zari border fails EditFree. **Why:** L1 §29 AP15 (no pretended certainty) applied to the claim that matters most.

## 4. AI operation vocabulary

The operations are EditFree's AI API to itself — the vocabulary D1 §11 mandated, now specified. Product code, job records, telemetry, and adapters all speak these names and only these names (D1's glossary extends with them; D0 §30 TM2).

### 4.1 Contract conventions

Every operation contract specifies: **Input** (what the pipeline receives — always object-storage references, never inline bytes through the API, per D1 A6/DF1), **Parameters** (operation-specific, validated at the Gateway per D1 B3), **Output** (what lands in storage and what metadata returns), **Semantics** (what the operation promises and does not), and **Cost class** (its quota weight — all MVP operations cost 1 cap unit; the field exists so future heavier operations can cost more without contract redesign, per D1 §21's additivity).

### 4.2 The MVP operations (Brief §6's AI surface, complete)

**`removeBackground`** — the hero.
- **Input:** working-object reference (original image, post client-preprocessing: max dimension bounded per D1 §8's downscale rule).
- **Parameters:** `output` — `"cutout"` (default: subject on transparency) or `"mask"` (grayscale alpha matte; the client requests this when it needs to composite locally, which is the MVP export path per D1 §8).
- **Output:** result object in storage (PNG with alpha for cutout; single-channel PNG for mask) + metadata: result dimensions, processing provider (for telemetry, never shown to users), timing segments (§12).
- **Semantics:** subject = the dominant foreground figure(s) as the model perceives them. No parameter promises *which* subject in multi-subject scenes at MVP — that honesty lives in the contract now so the UI never over-promises (L1 §29 AP15). Deterministic re-runs are *not* promised (models and providers may vary); the client treats each run as fresh.
- **Cost class:** 1.

**`eraseObject`** — remove a thing from the scene.
- **Input:** working-object reference + region specification.
- **Parameters:** `region` — a client-drawn mask reference (brush-selection uploaded as a small object; region-as-mask keeps the contract model-agnostic — bounding boxes would leak model assumptions into the API, violating seam neutrality per L1 §10 RC2).
- **Output:** full-frame result object (original with region in-painted) + metadata as above.
- **Semantics:** plausible fill, not guaranteed invisibility — busy backgrounds yield visible artifacts on hard cases; the contract says so, so D13's UX can set expectations honestly (D15 §20's failure-with-dignity gap).
- **Cost class:** 1.

**`enhance`** — the one-click auto-fix.
- **Input:** working-object reference.
- **Parameters:** `strength` — `"standard"` (default) or `"subtle"`; two values only at MVP. **Why two, not a slider:** every parameter multiplies the benchmark matrix (§15 must score each meaningful configuration) and the support surface; a slider's illusion of control costs more than its value to our results-not-mastery creator (Brief §2; L1 §5 S3 applied to API surface).
- **Output:** full-frame enhanced result + metadata.
- **Semantics:** global lighting/color/sharpness correction; never geometric changes, never content addition — the boundary that keeps "enhance" trustworthy (a creator's face is corrected in tone, never restructured; this is a product-trust line, logged as such).
- **Cost class:** 1.

### 4.3 Explicitly absent operations

Not in the vocabulary at MVP (and therefore not buildable by accident): `replaceBackground` with generated scenes (Photoroom's territory — post-MVP candidate via the same seam; D15 AC-avoidance of scope creep), `generateImage` (Brief §6 excludes generation), `upscale` as a standalone (enhance covers MVP need; standalone upscale is a paid-tier candidate). Additions follow D1 §21's operation-additivity path: new contract here (MINOR bump), adapter capability check (§6.3), benchmark class added (§15), then D6 exposure. **Why documented:** the absent list is the L1 §5 S2 fence — future-us finds the boundary written, not implied.

## 5. Provider abstraction goals

What the abstraction must achieve, stated as verifiable properties — each traceable, each with a named enforcement mechanism (the goals become §6's design):

- **P1 — Ignorance above the seam.** No code outside S4's adapter layer can name a provider, construct a provider URL, or branch on provider identity. *Enforced by:* D1 B4 (review-blocking rule) + the registry pattern (§6.2) being the only provider entry point + D16's architecture tests (imports of adapter internals outside S4 fail CI).
- **P2 — Uniform semantics at the seam.** Whatever a platform returns (base64 blobs, URLs, polling handles, webhook promises), the adapter normalizes to the operation contract: result object in *our* storage, standard metadata, standard error taxonomy (§6.4). Product code sees one behavior. *Enforced by:* the adapter conformance test suite (§6.5) every adapter must pass before registry admission.
- **P3 — Swap cost stays at Config→Adapter class.** Chain reorder = config change; new platform = one adapter + conformance pass + benchmark pass; nothing else moves (D1 §20's row, D2 §22's confirmation). *Enforced by:* X5's standing rule — any design change degrading this class amends D1 first.
- **P4 — No adapter without a gate pass.** The privacy checklist (§16) and benchmark entry score (§15) precede registry admission — always, including "temporary" additions (L1 §29 AP7's cousin: there are no temporary providers, only undocumented ones). *Enforced by:* the onboarding runbook (§16) with founder sign-off per D2 G4.
- **P5 — Observable per provider, always.** Every inference call emits its segment timings, outcome, and cost attribution tagged by provider+model+operation (D10's schema) — the data that powers chain reordering (§10), cost truth (§14), and quality drift detection (§15.5). *Enforced by:* emission built into the adapter base class (§6.1), not left to each adapter's discipline (L1 §21 MT3 — the pattern is implemented once).

**Why goals-as-properties:** "abstraction" fails by erosion — one convenient direct call, one provider-specific branch, and the seam is decorative (D1 §7's drift warning). Properties with named enforcement mechanisms make erosion visible and reviewable instead of gradual and silent.

## 6. Adapter architecture overview

The concrete shape of S4's interior. Design principle throughout: **one smart base, many dumb adapters** — all shared behavior (timing, telemetry, error mapping, storage handoff) lives in the base layer, written once (L1 §21 MT3); each adapter contributes only its platform's translation quirks (L1 §10 RC4's thinness rule).

### 6.1 The layers

```mermaid
graph TB
    subgraph S4["AI Pipeline module (S4)"]
        EXEC["Operation Executor<br/>(receives job from Orchestrator; owns §9's inference states)"]
        CHAIN["Chain Selector<br/>(§10: picks adapter by config + health + quota state)"]
        BASE["Adapter Base<br/>(shared: segment timing, telemetry emission, error taxonomy mapping,<br/>result normalization, storage handoff via Storage seam)"]
        A1["Adapter: platform α<br/>(translate contract ↔ platform API)"]
        A2["Adapter: platform β"]
        A3["Adapter: platform γ (future)"]
        REG["Adapter Registry<br/>(admitted adapters + capability map + config binding)"]
    end
    EXEC --> CHAIN
    CHAIN --> REG
    REG --> BASE
    BASE --> A1
    BASE --> A2
    BASE -.-> A3
```

*Caption: S4's interior. The Executor owns job-level concerns, the Chain Selector owns choice, the Base owns everything shareable, adapters own only translation. Registry admission is the enforcement point for P4's gates.*

### 6.2 The adapter interface (conceptual contract)

Each adapter implements, per operation it supports: `execute(operation, inputs, parameters) → normalized result | taxonomized error`, plus `capabilities() → {operations, constraints}` (declared limits: max input dimensions, output formats — consumed by the capability map), and `healthProbe() → status` (cheap liveness/readiness signal feeding §10's selection). Adapters are stateless between calls (D1 §17's statelessness applied inside S4); anything an adapter must remember (quota burn state, breaker state) lives in the shared layers where it is visible and testable.

**Why an explicit `capabilities()` rather than uniform assumptions:** platforms genuinely differ (max resolutions, format support); pretending uniformity pushes the differences into runtime surprises. The capability map lets the Chain Selector skip an adapter that cannot serve a given job *before* wasting a timeout on it — differences become routing data, not errors (L1 §14 RE2's spirit).

### 6.3 Model identity inside the adapter

An adapter binds **platform + specific model + version/checkpoint** as one registry entry (e.g., conceptually, "platform-α running cutout-model-v2"). The same platform hosting two candidate models = two entries, separately benchmarked and separately orderable in the chain. **Why this granularity:** quality lives at the model level, platforms swap models silently (L1 §18's warning), and §15's scores must attach to the thing that actually produces pixels — entry-level identity is what makes "provider A got worse" a detectable, actionable event (§15.5) rather than a mystery.

### 6.4 The error taxonomy (adapter output vocabulary)

Every adapter failure maps to exactly one: `RETRIABLE_TRANSIENT` (network blip, 5xx, rate-limit backoff — §9 retries same adapter), `COLD_START_TIMEOUT` (§11's designed case — retry or fall through per policy), `QUOTA_EXHAUSTED` (this platform's free tier spent — §10 marks the link down for the window, chain falls through), `INPUT_REJECTED` (platform refused the payload — capability mismatch or content policy; falls through *once*, then surfaces as job failure with honest messaging), `PROVIDER_ERROR_TERMINAL` (malformed response, model failure — falls through), `SEAM_ERROR` (our storage/config fault — *not* a provider failure; surfaces to our own alerting, never burns chain links). **Why a closed taxonomy:** retry/fallback policy (§9–§10) branches on error *class*, and policy-by-string-matching is the bug factory this vocabulary exists to prevent (L1 §19 EH3 applied inside the seam).

### 6.5 Conformance testing (the admission bar)

Before registry admission, every adapter passes the shared conformance suite (D16 implements): contract compliance (valid inputs → normalized outputs for each supported operation), error taxonomy compliance (induced failures → correct classes, verified via mocks), constraint honesty (`capabilities()` claims tested against behavior), telemetry completeness (all P5 emissions present), and privacy compliance (no identity fields in any outbound payload — asserted mechanically). **Why conformance-as-suite:** P2's uniformity is only real if it is executable; the suite is also the swap-safety net's first layer — a new adapter that passes conformance + benchmark is *known* interchangeable, which is what makes ADR-0007's chain calm instead of hopeful (L1 §10 RC3).

## 7. Inference lifecycle overview

The pipeline's view of one AI edit, end to end — the narrative §9–§13 then formalizes. Seven phases, each with its owner and its designed failure:

1. **Admission** (Gateway, S2 — before S4 ever sees the job): request validated, identity resolved, cap checked-and-consumed, job created with idempotency key (D1 §9's front half). *Designed failure:* cap exhausted → F7's friendly limit card; nothing reaches the queue.
2. **Queueing** (Orchestrator, S3): job row enters the Postgres queue (ADR-0006), state `QUEUED`, visible to polling (D6). *Designed failure:* queue depth breach → D10 alert (D1 §17's backpressure signal); jobs wait honestly rather than failing.
3. **Dispatch** (S3 → S4): a worker claims the job (SKIP LOCKED), state `RUNNING`; the Executor receives it and consults the Chain Selector. *Designed failure:* worker crash mid-claim → visibility timeout returns the job to the queue; the idempotency key makes the re-run safe (D1 DF5).
4. **Selection** (Chain Selector, §10): eligible adapters filtered (capability map, health, quota state), ordered by configured chain; first link chosen. *Designed failure:* zero eligible links → immediate transition toward F2's parked state — no doomed attempts, fast honest feedback.
5. **Inference** (Adapter + platform, §11–§12's clocks): input fetched via Storage seam, platform called, result awaited under segment-budgeted timeouts. *Designed failure:* the taxonomy (§6.4) decides — retry same link, fall to next link, or park — per §9's policy table.
6. **Landing** (Adapter Base): raw platform output normalized, result object written to storage with its TTL clock (D1 §15 — results inherit the content class's deletion schedule), metadata + telemetry emitted, state `SUCCEEDED`. *Designed failure:* storage write fails → `SEAM_ERROR`, bounded retry on our side; the inference result is not re-purchased (the platform call is not repeated for our storage fault — cost discipline, L1 §16 CO4).
7. **Delivery** (Client via D6/D7): poll observes terminal state, pre-signed GET fetches the result, canvas renders the magic (D1 §9's back half; §13's specifics). *Designed failure:* client vanished (tab closed) → nothing special: the result lands, TTLs govern, quota stands (the work was delivered to storage as contracted).

> **Note:** phases 1–3 and 7 are D1 §9's flow, restated only to place S4's ownership precisely (phases 4–6). The formal state machine (§9) adds the inference-specific sub-states — `AWAITING_PROVIDER`, retry/fallback transitions, `PARKED` — that D1's system-level view compressed into "processing."

## 8. Terminology and document conventions

Extends D1 §22's canonical glossary (D0 §30 TM1) with pipeline vocabulary. All downstream documents use these terms verbatim:

| Term | Definition |
|---|---|
| **Operation** | (D1 §22, now specified) One of the §4 contracts: `removeBackground`, `eraseObject`, `enhance` |
| **Platform** | A hosted inference service capable of running our models (ADR-0007's vendor class) |
| **Model** | Specific open-weight network + version producing an operation's output |
| **Registry entry** | The admitted unit: platform + model + version bound in one adapter binding (§6.3) — the granularity of benchmarking, chain ordering, and telemetry |
| **Chain** | The configured, ordered list of registry entries per operation (§10); config data, not code |
| **Link** | One registry entry's position in a chain |
| **Fall-through** | Selector movement to the next link after a taxonomized failure (§6.4 → §10's policy) |
| **Park** | Job state after all links are exhausted: held for bounded re-attempt, user honestly informed (D1 F2) |
| **Segment** | A named span of the round-trip clock (§12): `queue-wait`, `input-fetch`, `provider-call`, `landing` |
| **Cold start** | Platform-side model-load delay on first/idle invocation (§11's designed-for reality) |
| **Conformance suite** | §6.5's admission tests — the executable definition of adapter correctness |
| **Benchmark set** | The India-representative image collection (§15, D17-governed) scoring every registry entry |
| **Entry score** | A registry entry's dated benchmark result — its license to serve (§15) |
| **Warm probe** | A minimal scheduled inference keeping a link's model loaded (§11), used only within platform terms |

**Document conventions.** Design decisions in this document carry inline rationale (**Why:**) per the founder's teach-the-reasoning requirement; policies are stated as numbered rules where downstream documents must cite them (e.g., "§10 R2"); everything unmeasured is labeled an estimate pending D2 §10's spikes (D0 §35 E2 — this document is deliberately spike-independent: its designs hold for whatever entries S1–S3 admit).

## 9. Job state machine

The formal model every job obeys — D6's API states, D7's UX states, and D16's lifecycle tests all derive from this one machine (single source, D0 P5).

### 9.1 States and transitions

```mermaid
stateDiagram-v2
    [*] --> ACCEPTED: Gateway admits (cap consumed, idempotency key bound)
    ACCEPTED --> QUEUED: job row committed
    QUEUED --> RUNNING: worker claims (SKIP LOCKED)
    RUNNING --> AWAITING_PROVIDER: adapter call dispatched
    AWAITING_PROVIDER --> LANDING: platform returned output
    AWAITING_PROVIDER --> RUNNING: taxonomized failure → retry same link or fall-through (§10 policy)
    RUNNING --> PARKED: all links exhausted (bounded)
    PARKED --> QUEUED: re-attempt window (bounded, backoff)
    PARKED --> FAILED: park budget exhausted → quota refunded (D8 interlock)
    LANDING --> SUCCEEDED: result object committed + telemetry emitted
    LANDING --> RUNNING: SEAM_ERROR on landing → bounded storage retry
    RUNNING --> FAILED: INPUT_REJECTED surfaced after single fall-through
    SUCCEEDED --> [*]
    FAILED --> [*]
```

### 9.2 State rules

- **R1 — Every state is pollable and meaningful.** D6 exposes exactly these states (no internal-only states leak; no API states exist that this machine lacks). D7/D13 map each to a designed user moment: `QUEUED`/`RUNNING`/`AWAITING_PROVIDER` → honest progress stages; `PARKED` → D1 F2's "AI is busy, your work is safe" scene; `FAILED` → refund + retry invitation. **Why:** L1 §19 EH6 — an unrepresentable failure is an undesigned failure.
- **R2 — Transitions are transactional with their side effects.** State change + queue row + telemetry emission commit together (ADR-0006's single-store advantage doing its job). A job can never be in a state whose side effects half-happened. **Why:** the dual-write bugs this prevents are the classic queue-vs-database pathology; our substrate choice exists to delete them (D2 §16's rationale, cashed in).
- **R3 — Retry ≠ re-admission.** Retries and fall-throughs reuse the job's identity, input objects, and consumed cap unit. Only `FAILED` triggers the refund path (D8's rule, interlocked at §10 R5). A user retrying a `FAILED` job creates a *new* job (new admission, new cap check) — but against the same uploaded input, which storage still holds within TTL (D1 F2's "retry reuses the upload"). **Why:** cost discipline and honest limits simultaneously (L1 §16 CO4, §19 EH4).
- **R4 — Park is bounded and rare.** `PARKED` exists for the all-links-down window (provider-wide outage class), holding the job for bounded backoff re-attempts before honest failure. Budget: small fixed re-attempt count, minutes-scale total (concrete numbers land with D5's budget table; the *shape* — bounded, minutes not hours — is this document's decision). **Why:** an unbounded park is a hang wearing a state name (§3.4's refused outcome); minutes-scale respects a creator mid-thumbnail, who needs an answer, not an ellipsis.
- **R5 — Terminal states are immutable.** `SUCCEEDED`/`FAILED` never transition; late provider responses to already-parked-then-failed jobs are discarded at landing (the platform call was abandoned; a straggler result must not resurrect a refunded job). **Why:** refund-then-result would double-deliver value and corrupt the cap accounting (D8's interlock depends on terminal meaning terminal).

## 10. Fallback chain and provider selection

The Chain Selector's policy — where ADR-0007's "chain" becomes decidable behavior.

### 10.1 Selection inputs

Per operation, the Selector filters registry entries by: (1) **capability fit** (§6.2's map vs the job's input properties), (2) **health** (breaker state from recent taxonomized outcomes), (3) **quota state** (per-entry burn tracking vs configured platform ceilings — S6-style counters applied to *our* provider quotas, fed by §14's telemetry), then orders survivors by **configured chain order** (the config artifact; runtime-tunable per L1 §8 V6, changes logged in L2).

### 10.2 Selection rules

- **R1 — Config orders; runtime disqualifies.** The chain order is a human decision (founder-signed at spike hardening, re-signed at reorders) informed by entry scores (§15) and measured latency (D10). Runtime never *reorders* — it only skips disqualified links. **Why:** self-reordering systems optimize metrics into surprises (quality regressions chasing latency); keeping ordering human-owned keeps quality-vs-speed a *decided* trade-off (L1 §24 DP4), while runtime skipping keeps availability automatic (L1 §14).
- **R2 — Breaker per entry, cheap and coarse.** Consecutive taxonomized failures (threshold: small, single-digit) open an entry's breaker for a cooldown window; a half-open probe readmits it. Coarse is deliberate: at ~300 jobs/day (D2 §4.3), statistical breaker sophistication has no sample size to stand on (L1 §5; AP2). **Why:** the breaker's job is merely to stop paying timeout-tax on a dead link while the chain serves users.
- **R3 — Quota guard leaves headroom.** Each entry carries a configured monthly ceiling below the platform's actual free quota (default posture: stop at ~80%, preserving margin for benchmark runs (§15.5), warm probes (§11), and measurement error). `QUOTA_EXHAUSTED` at the guard → link marked down until window reset; D10's alert fired days earlier at the burn threshold (D1 F8's sequence). **Why:** L1 §16 CO3 — quota exhaustion discovered by user-facing failure is the outage class this whole design exists to prevent.
- **R4 — Fall-through is taxonomy-driven.** `RETRIABLE_TRANSIENT` → bounded same-link retry (small count, jittered backoff) before falling; `COLD_START_TIMEOUT` → policy per §11 (one extended-patience retry if the link is warmable, else fall); `QUOTA_EXHAUSTED`/`PROVIDER_ERROR_TERMINAL` → immediate fall; `INPUT_REJECTED` → single fall (maybe the next platform accepts), then surface. **Why:** each class has a different prior for "will retrying here help?" — policy follows the prior, not hope (L1 §14 RE5's bounded discipline).
- **R5 — Exhaustion is honest, and the meter is settled at the end.** All links exhausted → `PARKED` (R4 §9.2) → `FAILED` with **automatic cap-unit refund** via D8's interlock. The refund fires on `FAILED`, never on user complaint. **Why:** L1 §19 EH4 — the cap must reflect value received; unasked-for refunds are the trust move the ambush-monetizing field never makes (D15 §24's no-ambush thesis, enforced in accounting).

### 10.3 What the chain is not

Not a load balancer (no traffic splitting at MVP — one best link serves until disqualified; splitting is a measured-need future), not a cost optimizer (order optimizes *quality first, then latency*, within free tiers — there is no per-call price to arbitrage at $0), not self-healing beyond breakers (a permanently dead platform is a human decision to retire, via the exit runbook — X4's triggers, D2 §22). **Why stated:** fenced scope prevents the Selector from growing into the distributed-systems project L1 §29 AP1 forbids.

## 11. Cold starts, timeouts and warming strategy

Free-tier inference's defining pathology, designed for rather than suffered.

- **The reality (spike-pending numbers, firm shape):** idle open-model endpoints unload; first inference after idle pays model-load — seconds to tens of seconds on free tiers *[S2 measures per candidate; the design below holds across the plausible range]*.
- **W1 — Two-clock timeout policy.** Every provider call runs two timeouts: a **progress clock** (generous; accommodates cold start on links flagged cold-prone by S2's data) and a **user-experience clock** (the D5-budgeted ceiling on `AWAITING_PROVIDER` before the Selector acts). A link may be *given* patience only while the job's total remaining budget affords it — the Selector computes patience from the round-trip budget's unspent balance (§12), not from static per-link constants. **Why:** static timeouts either strangle cold links (wasting a viable chain member) or hang users (spending the whole budget on one link's warmup); budget-aware patience spends the user's time portfolio deliberately.
- **W2 — Warm probes, strictly inside terms.** Where a platform's free tier permits scheduled invocations, a minimal-input warm probe (tiny image, real operation) may run on a cadence that keeps the primary link loaded during active hours (India-peak weighted). Probes are: config-enabled per entry, counted in §14's cost model (they consume quota — the guard's headroom includes them), and **terms-verified in §16's checklist** (a probe pattern a platform forbids is not a strategy, it is a ToS violation with a countdown). **Why the caution:** free-tier gaming that violates terms converts a latency problem into an account-termination problem (L1 §16 CO5's time-bomb logic).
- **W3 — Cold-start honesty in UX.** When the Selector knowingly enters a cold-prone link (probes disabled/insufficient), the job's progress metadata flags extended-warmup likelihood, letting D7/D13 shape the wait honestly ("warming up the AI — first edit of the quiet hours takes a bit longer") instead of a lying spinner. **Why:** perceived speed is managed honesty (L1 §6 PF5); an explained 20 seconds beats a mysterious 12.
- **W4 — Cold links sort last, warm links sort first — by data.** S2's cold-start measurements and D10's live segment telemetry feed chain-order reviews (R1's human reorders): a link whose p95 warmup violates the UX clock in practice gets demoted at the next review, not silently tolerated. **Why:** L1 CP4 — the chain order is a standing measured decision, not a founding-era fossil.

## 12. Latency model and budget interlock

The round-trip decomposed into owned, measured segments — D5 sets each segment's numeric budget; this section defines the segments, owners, and improvement levers (the accounting §3.3 promised).

| Segment | Clock span | Owner | Improvement levers |
|---|---|---|---|
| `admission` | request → job ACCEPTED | S2 (Gateway) | validation efficiency; D8 counter design |
| `queue-wait` | ACCEPTED → worker claim | S3 (Orchestrator) | worker count config (D1 §17); poll interval |
| `input-fetch` | claim → input in adapter hands | S4 + Storage seam | storage region proximity (S2 spike); input size (D1 §8's preprocessing — the biggest lever, exercised *before* this clock starts) |
| `provider-call` | dispatch → platform output | Platform (via adapter) | chain order (§10); warming (§11); model choice (§15's speed dimension) |
| `landing` | output → result committed + state terminal | S4 (Base) | normalization efficiency; storage write region |
| `delivery` | poll observes terminal → client renders | S1 (Client) + D6 | poll cadence (adaptive: tight early, relaxed late — D6/D7 tune); pre-signed GET region |

**Interlock rules.** (1) D5 budgets the *user-perceived total* (upload-confirmed → pixels rendered) and allocates it across segments; the allocation is D5's decision informed by S2's measured floors — this document only mandates that *every segment has a line* (no unbudgeted spans). (2) Every segment emits its span per job (P5's base-class emission) tagged by entry, so D10's percentiles decompose exactly along these lines. (3) The two-clock policy (§11 W1) reads its patience balance from this model: patience = D5's total − spent segments − reserved landing/delivery estimate. **Why this shape:** the alternative — one end-to-end number — makes every regression a whodunit; segment accounting makes it an arrest (L1 §20 OB5's trustworthy-measurement rule applied to time).

## 13. Result handling and client delivery

The last mile, where pipeline correctness becomes perceived magic:

- **RH1 — Results are working objects with standard TTLs.** Outputs land in storage under the same content class and deletion clocks as inputs (D1 §12/§15 — anonymous: hours; signed-in: project window). No pipeline by-products escape lifecycle governance: intermediates (fetched inputs in worker memory, temporary normalization buffers) are process-transient by design and never persisted outside the two committed objects (input, result). **Why:** D1 DF4 — a flow that leaks untracked persistence is a privacy defect regardless of intent.
- **RH2 — Mask-first delivery for the hero flow.** `removeBackground` defaults to delivering the **mask** when the client's edit session requested it for local compositing (D1 §8's export path): masks are dramatically smaller than full cutout PNGs (single channel vs RGBA), which shrinks the `delivery` segment on Indian 4G — the last-mile twin of upload preprocessing. The full cutout render happens client-side against the original the client already holds. Cutout-object delivery remains contract-available (§4.2's `output` parameter) for flows that need it. **Why:** L1 §6 PF6 — the cheapest bytes are the ones not sent; the client holding the original makes the mask sufficient.
- **RH3 — Metadata travels with the state, not the object.** Job completion metadata (dimensions, timing, provider tag for telemetry) rides the D6 status response; the storage object stays a clean image (no custom metadata dependencies that would complicate storage-vendor exits — X2's cleanliness extended to object schemas). **Why:** the exit map's storage row stays honest when objects are boring.
- **RH4 — Late results die at landing.** Per §9 R5: an entry returning output for a job no longer in `AWAITING_PROVIDER`/`LANDING` gets its output discarded (never committed, never billed to the user's meter — the platform quota was spent, and §14 accounts it as waste, visibly). **Why:** waste made visible becomes a chain-order datum (a link whose timeouts produce paid-but-discarded work is expensive in the way §14 exists to expose).

## 14. Per-edit cost model

The canonical calculation (D10 implements its instrumentation; the *definition* lives here — one formula, one owner, per L1 §20 OB5).

### 14.1 The formula

For each completed or failed job, attributed cost is the sum of:

```text
cost(job) =
    inference_units_consumed        (per attempt, per entry: the platform-quota units
                                     each attempt burned — including discarded/late results
                                     and failed attempts; §13 RH4's waste is counted here)
  + storage_object_days             (input + result objects × their actual residency
                                     until TTL/sweep — privacy's thrift, measured)
  + egress_bytes                    (input-fetch by workers + result delivery to client)
  + probe_amortization              (§11 W2's warm-probe consumption ÷ jobs served
                                     in the probe's window, attributed per entry)
```

At $0, every term is denominated in **free-tier percentage consumed**, not currency: "this edit cost 0.011% of platform-α's monthly quota + 0.002% of storage's" — currency enters the same formula unchanged when paid tiers arrive (L1 §16 CO6's designed continuity).

### 14.2 Model rules

- **C1 — Attempts cost, successes deliver.** Failed attempts' consumption attributes to the job that caused it (and aggregates per entry) — making retry-happy links and timeout-tax visible in exactly the ledger chain-order reviews read (§10 R1, §11 W4). **Why:** a cost model that only counts successes hides the chain's real burn shape.
- **C2 — The demand model is the denominator's sibling.** D2 §4.3's ~9K edits/month projects each entry's monthly burn under any proposed chain order; the projection lives beside D10's actuals, and divergence (actuals ≫ projection) is itself an alert condition (something — retries, probes, abuse — is consuming beyond the model). **Why:** L1 §16 CO1's burn math, kept alive after selection instead of dying in the ADR.
- **C3 — Per-entry, per-operation, per-day granularity.** Aggregation floors: fine enough to answer "which link is expensive?" and "did yesterday's chain reorder change burn?", coarse enough to stay inside free observability tiers (D10's constraint). No per-user cost attribution — identity never joins the cost ledger (L1 §20 OB4; the caps already bound per-user consumption by construction).
- **C4 — The model is testable.** D16 includes cost-model tests: synthetic job sequences with known consumption → asserted ledger outputs. **Why:** the business model's foundational number (Brief §7's economics; future paid-tier pricing) must not rest on un-tested arithmetic (L1 §22 TE2's "business mechanics" class).

## 15. Quality benchmark system

The machinery behind "quality is a number with a date" (§3.5) — the entry gate, the drift detector, and the swap-safety net, as one system.

### 15.1 The benchmark set

**Composition (D17 governs sourcing, licensing, and provenance; this section sets requirements):** 25–40 images at MVP (small enough to run cheap and often, large enough to cover the classes), spanning the content classes our creators actually shoot (L1 §18 AI2; D15 §21's hard-case mapping):

| Class | Why it is in the set |
|---|---|
| Portraits across Indian skin tones, varied lighting | The primary thumbnail subject; tone-fidelity failures are instantly visible to our users |
| Hair detail: flyaways, curls, dupatta/veil edges | The classic cutout failure frontier (D15 §21) |
| Jewelry and fine ornament (zari, bangles, chains) | India-specific fine-structure stress; D15's differentiating class |
| Fabric texture and drape (saris, patterned clothing) | Complex edges against busy grounds |
| Low-light / high-noise phone captures | The reference device's real camera output (Brief §2) |
| Product-style objects (creator merch, food, gadgets) | The seller-adjacent creator's use case |
| Multi-subject and busy-background scenes | `removeBackground`'s honesty boundary (§4.2's semantics) + `eraseObject`'s stress class |
| Transparency and reflection (glasses, glass, water) | Known open-model weak class — tracked even if MVP scores are modest (honest baseline) |

Each image carries: class tags, a **golden reference** (hand-corrected ideal mask/output, created once at set assembly), and provenance per D17 (licensed or self-produced; no scraped content — the benchmark must be as clean as the product's promises).

### 15.2 Scoring rubric

Per image, per registry entry: **edge fidelity** (mask agreement with golden reference — mechanical pixel-level scoring: boundary-region IoU class metrics), **artifact count** (halos, holes, amputations — rubric-guided human scoring at MVP: a 0–3 scale per artifact type with written anchors), **class-critical checks** (per class: e.g., "hair: strand preservation grade", "jewelry: fine-chain continuity"), and **speed** (the entry's measured `provider-call` p50/p95 on the set — quality and speed scored together because chain order trades them consciously, §10 R1). Aggregate: per-class scores + weighted overall (weights favor portrait/hair/jewelry — our reputation classes). **Why human scoring survives at MVP:** artifact perception is what users experience; mechanical proxies for "looks wrong" are a research project we refuse (L1 §5) — a written-anchor rubric keeps human scores consistent enough (D16 implements the scoring workflow; two-person team = same two raters, drift-checked against anchors).

### 15.3 The entry bar

A registry entry is admissible when: overall score ≥ the chain's current *worst admitted entry* (the bar rises with the chain — no admission that degrades the floor), no reputation-class score below its written minimum anchor, and speed within the UX clock's serviceable range (§11 W1). The *first* entries (spike S1's cohort) set the founding floor — founder reviews the scored gallery and signs the initial bar (the founding quality decision is a product call, not a technical one; D0 §38).

### 15.4 Swap verification

Any chain change (new entry, reorder, model-version bump on a platform) requires: conformance pass (§6.5) + benchmark run + score comparison published in the review packet (D0 §14) + founder sign-off for order changes affecting the primary link. **Why even for "upgrades":** platforms bump model versions silently (§6.3's rationale); version-pinning where platforms allow it, benchmark-on-change where they don't — the suite is the tripwire either way.

### 15.5 Drift detection cadence

**Weekly scheduled benchmark run** against all *active* chain links (quota-guard headroom reserves this consumption — §10 R3), scores appended to the entry's dated history; a class score dropping past its anchor threshold → alert + chain-order review trigger (§11 W4's data feed). **Why weekly:** monthly is too slow for silent platform changes to hurt users; daily spends quota on paranoia; weekly matches the drift rate the field actually exhibits (L1 §18's "providers leapfrog quarterly" — drift is slower than leapfrogs).

## 16. Privacy gate: provider onboarding checklist

The gate no platform skips (P4; D1 §15's provider row; D2 G4) — run per registry entry, findings recorded in the entry's admission record, founder-signed:

1. **Retention terms:** platform's documented handling of inference inputs/outputs — required: no retention beyond transient processing, or contractually bounded transient windows compatible with our promise wording (D4's honest-limitation clause). Evidence: dated terms citation (D0 tier 3).
2. **Training rights:** terms grant the platform *no* rights to train on our traffic — the disqualifying clause (L1 §7 PR3; D2 G4's absolute). Open-model platforms usually pass by construction (ADR-0007's rationale); the check runs anyway — platform terms can exceed model licenses.
3. **Payload minimalism verification:** conformance suite's mechanical assertion (§6.5) — outbound payloads contain image bytes + operation parameters, nothing else (no identity, no client metadata, no filenames — D1 DF3).
4. **Geography note:** processing region(s) recorded — feeds D4's DPDP posture honesty (where user images transit, stated plainly in our privacy wording).
5. **Terms-compatibility of our patterns:** warm probes (§11 W2), benchmark cadence (§15.5), and burst behavior checked against acceptable-use terms — the anti-time-bomb review (L1 §16 CO5).
6. **Exit hygiene:** confirm nothing about the platform's usage creates data-side exit friction (no stored state at the platform, by construction of stateless inference — verified, not assumed).

**Cadence:** at admission; re-checked at every terms-change notice and at least each quarter (calendar tickler in the ops rhythm D12 sets); a failed re-check opens the entry's exit runbook (X4 trigger class).

## 17. Failure modes and risk updates

### 17.1 Pipeline-specific failure modes (extends D1 §19's table rows F1/F2/F8 with S4-interior detail)

| # | Failure | Designed behavior | Where designed |
|---|---|---|---|
| P-F1 | Single link cold-start overrun | Budget-aware patience → retry-or-fall per §11 W1 | §10 R4, §11 |
| P-F2 | Link quota guard trip | Link down for window; chain serves; alert fired days prior | §10 R3, D1 F8 |
| P-F3 | All links down (platform-wide event) | `PARKED` → bounded re-attempts → honest `FAILED` + refund | §9 R4, §10 R5 |
| P-F4 | Silent model-version change degrades quality | Weekly benchmark trips class threshold → review trigger | §15.5 |
| P-F5 | Late/straggler results after park | Discarded at landing; counted as waste in cost ledger | §9 R5, §13 RH4, §14 C1 |
| P-F6 | Storage seam failure mid-landing | Bounded landing retry; inference not re-purchased | §7 phase 6, §14 |
| P-F7 | Adapter bug producing malformed normalization | Conformance suite catches at admission; runtime taxonomy `PROVIDER_ERROR_TERMINAL` + Sentry alert for the escape | §6.4–6.5 |
| P-F8 | Probe pattern flagged by platform | §16 item 5's pre-check prevents; if flagged anyway: probes off (config), link demoted, terms re-review | §11 W2, §16 |

### 17.2 Risk register updates (L4 intake on approval)

- **R-D2-3 refinement** (open-model quality on hard cases): §15's transparency/reflection class keeps the weakness *measured and visible* rather than discovered by users; the paid-tier commercial-link option remains the named mitigation. Status: Mitigating (machinery now designed).
- **R-D2-5 refinement** (cold starts vs budgets): §11's two-clock + warming design is the mitigation's concrete form; residual risk concentrates in "platforms forbidding probes *and* exhibiting long cold starts" — S2's spike must specifically test this combination per candidate. Probability M → L-M once S2 data lands.
- **New: R-D3-1 — Benchmark set unrepresentative drift** (Product/AI): as real users arrive, their content distribution may diverge from the founding set (new classes: gaming overlays, pet content, festival-specific imagery). *Mitigation:* quarterly set review against observed operation mix (content-free telemetry only — operation types and failure rates, never user images; L1 §20 OB4 respected); set additions via D17's governance. Probability M / Impact M / Owner: Claude (detection), Founder (class decisions).

## 18. Decisions summary and downstream consumption

| # | Decision | Rationale anchor | Consumed by |
|---|---|---|---|
| D3-1 | Three-operation MVP vocabulary with closed contracts; absent-list fence | §4; L1 §5 S2 | D6 (endpoints), D7 (tools), D13 (UI surface) |
| D3-2 | One-smart-base/many-dumb-adapters; registry entry = platform+model+version | §6; L1 §21 MT3, §10 RC4 | D16 (conformance), D10 (tagging) |
| D3-3 | Closed error taxonomy driving all retry/fallback policy | §6.4; L1 §19 EH3 | D6 (error mapping), D16 |
| D3-4 | Nine-state job machine; transactional transitions; terminal immutability | §9; L1 §14, §19 | D6 (API states), D7/D13 (UX states), D16 |
| D3-5 | Human-ordered, runtime-disqualified chain; coarse breakers; 80% quota guards | §10; L1 §24 DP4, §16 CO3 | D10 (alerts), D8 (refund interlock), L2 (reorder log) |
| D3-6 | Automatic cap refund on FAILED | §10 R5; L1 §19 EH4 | D8 (implementation), D6 (response semantics) |
| D3-7 | Two-clock budget-aware timeouts; terms-verified warm probes; cold-start UX honesty | §11; L1 §6 PF5, §16 CO5 | D5 (clock budgets), D7/D13 (wait UX) |
| D3-8 | Six-segment latency accounting with per-segment emission | §12; L1 CP4, §20 OB5 | D5 (allocations), D10 (percentiles) |
| D3-9 | Mask-first delivery for local compositing; boring storage objects; late-result discard | §13; L1 §6 PF6 | D7 (compositing), D4 (object hygiene) |
| D3-10 | Canonical per-edit cost formula in quota-percentage units; attempts-cost accounting | §14; L1 §16, §20 OB5 | D10 (implementation), future pricing |
| D3-11 | India-representative benchmark set with golden references; rising entry bar; weekly drift runs | §15; L1 §18 AI2 | D16 (harness), D17 (set governance), D2 S1 (founding cohort) |
| D3-12 | Six-point privacy/terms onboarding gate with quarterly re-checks | §16; L1 §7 PR3, §16 CO5 | D2 ADRs (evidence), D4 (wording inputs) |

**Deliberately left open:** all numeric budgets and clock values (D5); wire-level shapes of states and errors (D6); the founding chain's membership and order (S1–S3 spikes + founder sign-off); benchmark set's concrete images (D17's sourcing under §15.1's requirements).

## 19. Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 0.1.0 | Draft — awaiting founder approval | — | 2026-07-20 | Initial complete draft; spike-independent by design (holds for any S1–S3 outcome) |

## 20. Changelog

- **v0.1.0 (2026-07-20)** — Initial complete draft of D3, the AI pipeline's implementation design. Five-stance philosophy (harness over models; providers as guests; segment accounting; failure as first-class output; dated quality numbers). Three-operation vocabulary with closed contracts and an explicit absent-list. Five verifiable abstraction properties with named enforcement. Adapter architecture: smart base / dumb adapters, platform+model+version registry granularity, closed six-class error taxonomy, conformance admission suite. Nine-state job machine with transactional transitions, bounded park, immutable terminals, and refund-on-failure. Chain policy: human-ordered/runtime-disqualified, coarse breakers, 80% quota guards, taxonomy-driven fall-through. Cold-start design: two-clock budget-aware timeouts, terms-verified warm probes, honest wait UX. Six-segment latency model interlocked with D5. Mask-first delivery; late-result discard. Canonical per-edit cost formula in quota-percentage units with attempts-cost accounting. Benchmark system: eight India-representative content classes with golden references, mixed mechanical/anchored-human rubric, rising entry bar, weekly drift cadence. Six-point privacy onboarding gate with quarterly re-checks. Eight pipeline failure modes designed; L4 updates including new benchmark-drift risk. Twelve decisions summarized with downstream consumers. Written under D0 standards, L1 principles, D1 architecture, and D2's ADR-0007; awaiting founder review.

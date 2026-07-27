# D5 — Performance, Latency & Capacity Budgets

> **Where "fastest & lightest" becomes numbers with teeth.** This document converts D1's performance architecture, D3's segment accounting, and D4's lifecycle behavior into the budget system that governs every byte shipped, every millisecond spent, and every quota consumed — with targets, limits, and failure thresholds that CI enforces and telemetry watches. A budget here is a contract, not an aspiration.

| Field | Value |
|---|---|
| **Document ID** | D5 |
| **Title** | Performance, Latency & Capacity Budgets |
| **Type** | Foundation (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 1 — Foundation |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [D0 Documentation Standards](D0-documentation-standards.md) · [L1 Engineering Principles](../living/L1-engineering-principles.md) · [D15 Competitor Research](D15-competitor-research.md) · [D1 System Architecture](D1-system-overview.md) · [D2 Tech Stack & ADRs](D2-tech-stack.md) · [D3 AI Pipeline](D3-ai-pipeline.md) · [D4 Data & Privacy](D4-data-privacy.md) |
| **Downstream** | D7 (client executes the byte/interaction budgets) · D11 (CI gates enforce them) · D10 (production telemetry watches them) · D13 (perceived-performance patterns work within them) · D16 (performance test implementation) · D6 (polling cadence bounds) · D12 (budget reviews at milestones) |
| **Last updated** | 2026-07-20 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Performance philosophy](#3-performance-philosophy)
4. [User-visible latency philosophy](#4-user-visible-latency-philosophy)
5. [Capacity philosophy](#5-capacity-philosophy)
6. [Latency accounting overview](#6-latency-accounting-overview)
7. [Budget hierarchy](#7-budget-hierarchy)
8. [Terminology](#8-terminology)
9. [Reference profiles: devices and networks](#9-reference-profiles-devices-and-networks)
10. [Byte budgets: the client payload](#10-byte-budgets-the-client-payload)
11. [Load and interactivity budgets](#11-load-and-interactivity-budgets)
12. [Interaction and local-edit budgets](#12-interaction-and-local-edit-budgets)
13. [The AI round-trip budget](#13-the-ai-round-trip-budget)
14. [API and polling budgets](#14-api-and-polling-budgets)
15. [Capacity budgets: quotas and burn ceilings](#15-capacity-budgets-quotas-and-burn-ceilings)
16. [SLO-lite: availability expectations](#16-slo-lite-availability-expectations)
17. [Measurement plan](#17-measurement-plan)
18. [Enforcement: CI gates and production watch](#18-enforcement-ci-gates-and-production-watch)
19. [Budget change management](#19-budget-change-management)
20. [Failure modes and risk updates](#20-failure-modes-and-risk-updates)
21. [Decisions summary and downstream consumption](#21-decisions-summary-and-downstream-consumption)
22. [Approval record](#22-approval-record)
23. [Changelog](#23-changelog)

---

## 1. Purpose

Every upstream document has deferred its numbers here: D1 §16 named three performance theaters and promised D5 their budgets; D3 §12 decomposed the AI round-trip into six segments and mandated that "every segment has a line"; D2's gates asked "does it fit D5's class?" against budgets not yet written; D15 §16 set the competitive bar (Photopea–Remove.bg load class) that our numbers must honor. This document pays those debts:

- **The reference profiles** (§9) — the devices and networks every number is measured against, because a budget without conditions is a wish (D0 §31 PD1).
- **The budget tables** (§10–§16) — bytes, load, interaction, round-trip, API, capacity, and availability: each with target, limit, and failure threshold, each with its *why*.
- **The measurement plan** (§17) — how every number gets its evidence, from CI to production to the India vantage.
- **The enforcement machinery** (§18) — which budgets gate merges (D11's CI), which page humans (D10's alerts), and which trigger reviews.
- **The change discipline** (§19) — how budgets evolve without eroding: loosening a budget is a founder decision, never a convenience.

> **Why this matters:** Performance is EditFree's entire differentiation (Brief §4), and performance is never lost in one decision — it leaks through twenty small ones nobody measured (L1 §6's founding premise). Budgets convert that slow leak into a loud, immediate, per-commit signal. This document is also where the two-person team's honesty system meets physics: every claim of "fast" made anywhere in this project resolves to a row in these tables, measured under §9's conditions, or it is marketing fiction (L1 §29 AP12, AP15).

## 2. Scope

**In scope.** All measurable performance and capacity commitments: client payload (bytes), first load and interactivity, local-edit interaction latency, the AI round-trip end to end (consuming D3 §12's segments), API response and polling behavior, upload/delivery paths (D1 A6's byte routes), our own consumption ceilings against vendor free tiers (capacity as the fourth budget class — L1 §16's cost-performance duality), availability expectations (SLO-lite), the reference device/network profiles, the measurement plan, and the enforcement wiring into CI (D11) and telemetry (D10).

**Out of scope.** Optimization techniques and implementation (D7 owns client execution; D3 owns pipeline execution — this document says *what must be true*, not *how to make it true*); competitor re-measurement mechanics (D15 §16's Spike V0 protocol; its results calibrate §11's bars); test harness implementation (D16); alert routing mechanics (D10); the perceived-performance UX patterns that make waits feel honest (D13 — §4 sets their boundaries).

**Binding force.** On approval, hard limits (§7's tier definitions) bind CI: a change that breaches one does not merge without the §19 exception path. Numbers marked **provisional** bind at their stated provisional values until the S2/V0 measurement passes (D2 §10) confirm or adjust them through §19's process — the budget system operates from day one; evidence refines it rather than precedes it. **Why this posture:** waiting for perfect baselines to enforce anything is how projects ship heavy and optimize never (L1 §6 PF1; the budget's existence changes behavior even while its exact value hardens).

## 3. Performance philosophy

Six commitments governing every number below — L1 §6 extended into budget-system design:

1. **Budget first, optimization second.** The budget is set from the *user promise* downward (what must the creator experience?), never from the *implementation* upward (what does our stack happen to cost?). If the implementation can't meet the budget, the implementation changes — smaller feature, different approach, harder engineering (L1 §6 PF1's "the feature gets smaller"). Optimization without a breached budget is refused work (CP4; L1 §29 AP2). **Why:** budgets derived from implementations ratify whatever exists; budgets derived from promises defend the product's identity.
2. **Three-tier honesty: target, limit, threshold.** Every budget row carries three numbers (§7): the **target** we engineer toward (green), the **hard limit** that blocks merges or triggers action (the contract), and the **failure threshold** where the experience is broken and incident response applies (red). One number would force a false choice between aspiration and enforcement; three make the gradient explicit and each tier's consequence mechanical. **Why:** teams with one number argue about whether it's a goal or a gate; we pre-answer.
3. **Percentiles, not averages — and the tail is the product.** All latency budgets bind at **p50 and p95** (§8's definitions). Our reference user *is* the tail of the global distribution (budget device, congested 4G); an average that looks fine while p95 suffers means the product is broken exactly for the users we exist to serve (Brief §2). **Why p95 over p99 at MVP:** at our traffic scale (D2 §4.3), p99 is statistical noise from a handful of events; p95 is measurable and actionable (L1 §29 AP15's honest precision).
4. **Steady-state and cold-start are different products; budget both.** Free-tier infrastructure sleeps (D2 R-D2-5; D3 §11) — the first edit of a quiet morning and the tenth edit of a busy evening live different lives. Every server-touching budget states both regimes explicitly (§13–§14); the cold-start budget is honest about the free-tier reality while bounding it, and the UX treats a knowingly-cold path as a designed scene (D3 W3), never a silent overrun. **Why:** a single-regime budget either lies about mornings or wastes money preventing them.
5. **The budget system is itself budgeted.** Measurement and enforcement must fit the $0 constraint: CI performance checks inside GitHub Actions minutes (ADR-0011), production sampling inside free telemetry tiers (ADR-0010), synthetic probes inside prober quotas. Where measurement precision costs quota, we sample deliberately and say so (§17). **Why:** L1 §16 CO-discipline applies to our own instruments; a measurement regime we can't afford collapses into no measurement at all.
6. **Numbers decay; conditions don't.** Every budget's *conditions* (§9's profiles, §17's methods) are permanent structure; its *values* are dated evidence expected to evolve through §19 (S2/V0 hardening, real-user data, vendor changes). The system survives its numbers changing — what it forbids is numbers changing *silently* (L1 §20 OB5's one-truth rule applied to time).

## 4. User-visible latency philosophy

The user's clock is the only clock that matters; internal clocks exist to serve it. Four rules shape every user-facing budget:

- **UV1 — Two kinds of waiting.** *Interaction waits* (tap → response) are perceptual: they bind to human perception thresholds (~100 ms feels instant; ~1 s holds attention; beyond ~1 s needs feedback — the Nielsen-class thresholds §12 applies). *Progress waits* (upload, AI round-trip) are narrative: they bind to honest, moving progress and a credible total (§13). A 12-second cutout with truthful staged progress beats an 8-second one behind a frozen spinner — but only the numbers make both classes governable. **Why:** budgeting all waits on one scale either over-engineers narrative waits or under-engineers perceptual ones.
- **UV2 — User-visible vs internal latency, named per row.** Every §10–§14 row is tagged **UV** (the user's experienced clock: load, tap response, upload→result) or **INT** (internal spans composing UV rows: segment times, API server time, queue pickup). INT budgets exist *only* to make UV budgets achievable and diagnosable (D3 §12's decomposition logic) — an INT breach with UV health is an investigation; a UV breach is an incident. **Why:** teams that alert on internal numbers page themselves into numbness; the tag keeps priority mechanical.
- **UV3 — Perceived speed is engineered, but never dishonest.** D13's patterns (skeletons, optimistic UI, staged progress, D3 W3's cold-start honesty) legitimately improve experienced speed within these budgets — masking *variance*. They must never mask *breach*: a progress bar that lies about stage, or an optimistic state that can't be honored, converts a performance problem into a trust problem (L1 §19 EH4; D15's no-ambush thesis). The budget line stays the truth the patterns decorate. **Why:** perceived-performance work is a multiplier on honest budgets and a corrosive on dishonest ones.
- **UV4 — The first experience is the binding experience.** Budgets bind at the *first-visit, cold-cache, anonymous* path (the Brief §3 magic moment; D15 L-5's checkable-behavior positioning) — not the warmed return visit. Return-visit performance may be better (cache policy, D7); it may never be *required* to be better for the budget to hold. **Why:** our growth model is first-impression word-of-mouth (Brief §11); a product fast only for regulars markets itself to nobody.

## 5. Capacity philosophy

Capacity is the fourth budget class (bytes, time, availability, *consumption*) — L1 §15/§16 rendered as budget discipline:

- **CA1 — Quota is latency's sibling.** Every free-tier quota (inference units, storage-GB-days, egress, DB operations, CI minutes, telemetry events) gets the same three-tier treatment as a latency row: target burn (planned consumption), guard limit (D3 §10 R3's ~80% ceilings), failure threshold (exhaustion = D1 F8's outage class). §15 is the consolidated ledger; D10 watches it with days-of-runway alerts (L1 §16 CO3). **Why:** on $0, running out of quota *is* running slow — one budget system, not two.
- **CA2 — Headroom is a budgeted quantity, not a hope.** The demand model (D2 §4.3: ~9K edits/month at MVP success) is the denominator; every vendor row must show ≥2× headroom at admission (D2 G1) and its *current* headroom continuously (D10). Headroom shrinking toward 2× triggers review before it triggers caps (§15's escalation ladder). **Why:** headroom consumed silently becomes an emergency; headroom watched becomes a calm decision with a date.
- **CA3 — The caps are the shock absorber, and their tuning is a budget action.** Brief §7's 5/20 caps bound worst-case burn by construction; their runtime tunability (D4 PP6's config) is the emergency valve (D1 §17). Tightening caps is the *last* rung of §15's escalation (after chain rebalancing and provider addition), is founder-signed, and is publicly honest if user-visible (D15 L-6's never-silently-tighten). **Why:** the valve exists so exhaustion never reaches users; the ladder exists so the valve isn't pulled casually.
- **CA4 — Capacity budgets serve growth, not fear.** The ledger's purpose is to make "can we afford success?" a daily-answerable question — converting viral-moment anxiety into arithmetic (queue depth absorbs spikes per D1 §17; caps bound the integral; the ledger prices the growth). When arithmetic says the free tier is outgrown, that is the *business model working* (Brief §7's paid-tier trigger), reported as opportunity, not incident. **Why:** a capacity system that only says "no" teaches the team to stop looking at it.

## 6. Latency accounting overview

How the clocks compose — the map every budget row plugs into:

```mermaid
graph TB
    subgraph UV["User-visible clocks (§4 UV2)"]
        L["First load → interactive<br/>(§11)"]
        I["Interaction response<br/>(local edits — §12)"]
        R["AI round-trip<br/>(confirm → pixels — §13)"]
        U["Upload experience<br/>(drop → confirmed — §13)"]
    end
    subgraph INT["Internal clocks (compose the UV rows)"]
        B["Payload bytes (§10)<br/>bytes ÷ network = transfer floor"]
        S1["admission (D3 §12)"]
        S2["queue-wait"]
        S3["input-fetch"]
        S4["provider-call<br/>(steady ∥ cold — §3.4)"]
        S5["landing"]
        S6["delivery + render"]
        A["API server time (§14)"]
        P["poll cadence (§14)"]
    end
    B --> L
    A --> R
    S1 --> R
    S2 --> R
    S3 --> R
    S4 --> R
    S5 --> R
    S6 --> R
    P --> S6
    U --> R
```

*Caption: the accounting tree. Byte budgets floor the load clock (physics: bytes over a §9 network are a lower bound no cleverness beats); D3's six segments compose the round-trip clock; poll cadence bounds how fast `delivery` can observe completion. Every UV budget decomposes into INT lines with owners — which is what makes a breach an arrest instead of a mystery (D3 §12's principle, now with numbers attached).*

**Accounting rules.** (1) UV budgets are *allocated down*: §13 distributes the round-trip total across D3's segments; the segment allocations must sum within the UV total (with stated slack for variance) — no unowned time. (2) INT lines inherit their measurement points from D3 §12's emission spans (D10's percentiles decompose exactly along them). (3) The transfer floor is physics: §10's bytes over §9's reference network compute a hard minimum for §11's load clock — any load budget tighter than its transfer floor is arithmetic fantasy, checked at every byte-budget change (§19). **Why this structure:** budgets that don't compose can all be "met" while the user's experience fails; the tree makes the composition auditable.

## 7. Budget hierarchy

The three-tier system (§3.2) formalized, plus the budget classes and their enforcement homes:

### 7.1 The three tiers

| Tier | Meaning | Consequence when crossed | Who acts |
|---|---|---|---|
| **Target** | The engineered-toward value; green health | None — this is the design point | — |
| **Hard limit** | The contract: worst acceptable value | **Build-time rows:** CI blocks the merge (D11's gate). **Runtime rows:** D10 alert → §19 review within its stated window | Claude (fix or invoke §19) |
| **Failure threshold** | Experience is broken / capacity is critical | Incident path: immediate action per the row's runbook reference (D1 F-table; §15's ladder) | Both (per severity) |

**Tier discipline.** Targets may be beaten freely (faster is always legal); hard limits move only through §19 (founder-signed for loosening); failure thresholds are re-derived whenever their hard limit moves. A row sitting between target and limit is *watched* (D10 trend), not celebrated — drift toward the limit is the leak L1 §6 warns about, and sustained drift triggers the same review a breach would (§18).

### 7.2 The budget classes and their enforcement homes

| Class | Rows | Measured | Enforced |
|---|---|---|---|
| **Byte budgets** | §10 | CI (exact, deterministic) + V0-class field checks | CI gate (D11) — the strongest enforcement, because bytes are the one thing measurable perfectly pre-deploy |
| **Load/interactivity** | §11 | CI (throttled emulation) + production RUM sampling (D10) | CI gate on emulated profile; production watch |
| **Interaction** | §12 | D16 perf tests (emulated) + targeted manual verification on reference hardware (§17) | CI smoke + milestone verification (D12) |
| **Round-trip & API** | §13–§14 | Production telemetry (D3's segments); S2 synthetics from India vantage | Production watch + alert (D10) |
| **Capacity** | §15 | D10's burn ledger (D3 §14's cost model) | Guard limits (D3 R3) + runway alerts + escalation ladder |
| **Availability** | §16 | External prober (ADR-0010) + error rates | Production watch; honest status behavior (D1 F-table) |

**Why enforcement follows measurability:** a budget is only as strong as its measurement is trustworthy (L1 §20 OB5). Bytes gate CI because CI measures them perfectly; round-trips watch production because only production knows the truth of Indian 4G at 9pm. Putting enforcement where measurement is weak breeds gate-gaming and alert-numbness — each class lives where its evidence is strongest.

## 8. Terminology

Extends D1 §22, D3 §8, and D4 §8's glossaries (D0 §30 TM1) with budget vocabulary:

| Term | Definition |
|---|---|
| **Target / Hard limit / Failure threshold** | §7.1's three tiers — design point, contract, and broken-experience line |
| **UV / INT** | User-visible vs internal clock classification per §4 UV2 |
| **Reference profile** | A §9-defined device+network pair; the mandatory conditions under which budget values bind (D0 PD4) |
| **RD-phone / RD-laptop** | The two reference device profiles (§9) |
| **RN-4G / RN-3G-fallback** | The two reference network profiles (§9) |
| **Transfer floor** | The physics minimum: payload bytes ÷ reference bandwidth (+RTT costs); no load budget may be tighter (§6) |
| **Steady-state / Cold-start regime** | The two server-side operating modes budgeted separately per §3.4 (D3 §11's reality) |
| **p50 / p95** | Median and 95th-percentile of a measured distribution over its stated window (§3.3's binding percentiles) |
| **RUM** | Real-user monitoring: production timing sampled from actual sessions via D10's events (content-free, L1 §20 OB4) |
| **Synthetic probe** | A scheduled scripted measurement from a controlled vantage (S2's India checks; ADR-0010's prober) |
| **Burn / Runway** | Capacity consumption rate against a quota / days remaining at current burn before its guard limit (§15; L1 §16 CO3) |
| **Guard limit** | The ~80% consumption ceiling per vendor quota (D3 §10 R3) — capacity's hard limit tier |
| **Escalation ladder** | §15's ordered capacity responses: rebalance chain → add provider → tighten caps (founder-signed) |
| **Budget drift** | Sustained movement from target toward hard limit without breach — a watched condition triggering review (§7.1) |
| **Provisional value** | A binding budget number awaiting S2/V0 evidence hardening per §2; changes ride §19, never silence |

**Document conventions.** Every budget table in §10–§16 carries columns: *Row (UV/INT) · Target · Hard limit · Failure threshold · Regime (where applicable) · Why this number*. Values are stated for the binding profile (RD-phone × RN-4G unless a row says otherwise); provisional values are marked `(P)` and §17 names the evidence that hardens each. Mermaid diagrams appear where composition or flow needs them (D0 §24); all rationale follows the founder's teach-the-reasoning mandate.

## 9. Reference profiles: devices and networks

The mandatory conditions (D0 PD4) — every budget value in this document binds under these profiles, and a measurement without its profile tag is not evidence (L1 §29 AP12):

### 9.1 Device profiles

| Profile | Definition | Emulation recipe (CI/dev) | Why this device |
|---|---|---|---|
| **RD-phone** (binding) | Budget Android class: ~2–3 GB RAM, entry-level SoC (≈2018–2021 mid-tier performance), Android Chrome current-2 | Chrome DevTools CPU throttle ×6, 2 GB memory pressure flag | The Indian hobbyist creator's actual hardware (Brief §2; D15 §19's device reality) — the user the product exists for |
| **RD-laptop** | Aged laptop class: dual-core, 4 GB RAM, integrated graphics, ~2015-era, Chrome/Edge/Firefox current-2 | CPU throttle ×4 | Brief §4's "10-year-old laptop" promise; the desktop-browser primary platform (Brief §5) |

**Binding rule:** RD-phone × RN-4G is the *binding pair* — hard limits bind there. RD-laptop budgets are derived (generally equal or slightly looser on interaction, equal on bytes — bytes don't care about keyboards). At least one *physical* RD-phone-class device joins verification before beta (D7's risk note; §17.4) — emulation calibrates against reality at least once per milestone. **Why binding on the weaker profile:** L1 §12 PE1 — the baseline device *is* the product; anything faster inherits health for free.

### 9.2 Network profiles

| Profile | Definition (throttle parameters) | Why this network |
|---|---|---|
| **RN-4G** (binding) | ~8 Mbps down / 4 Mbps up · 80 ms RTT · 3% jitter-loss episodes | Congested-cell Indian 4G at evening peak — the median reality of our first market (D15 §19; L-7's duty), not the lab ideal |
| **RN-3G-fallback** | ~1.5 Mbps down / 0.5 Mbps up · 250 ms RTT · lossy | The degraded floor: coverage gaps, network hand-offs. Budgets don't *bind* here; behavior must *survive* here (progress honesty, resume, no data loss — D1 F3; L1 §12 PE4) |

**Vantage rule:** synthetic probes (S2's protocol) run from an India vantage point; RUM (D10) segments by geography so the India-p95 is a first-class series, not a global blend. **Why:** a Frankfurt-measured "fast" is fiction for Indore (D0 PD4; the whole point of India-first).

## 10. Byte budgets: the client payload

The most enforceable budget class (§7.2) and the root of the accounting tree (§6's transfer floor). All values: compressed transfer size (what crosses the wire), split per D7's loading plan (D1 §16.1's code-splitting):

| Row (INT) | Target | Hard limit | Failure threshold | Why this number |
|---|---|---|---|---|
| **Critical path** (shell + upload surface + core UI) | ≤ 150 KB (P) | **200 KB** (P) | 300 KB | The identity moment's payload: 200 KB over RN-4G ≈ 0.2s transfer + RTT costs ≈ well under §11's interactive budget after parse/exec on RD-phone's throttled CPU. This is Preact's dividend spent deliberately (ADR-0002): framework ~15 KB leaves ~185 KB for product. Photopea-class load (D15 L-1) is unreachable above this line |
| **Editor module** (canvas, tools, local engine — lazy) | ≤ 200 KB (P) | **300 KB** (P) | 450 KB | Arrives while the user contemplates upload (D7's split point); must complete before first tool interaction on the RN-4G timeline |
| **Deferred modules** (export presets, share, account, per-tool extras) | ≤ 150 KB total (P) | **250 KB** (P) | — | Behind-interaction loads; bounded so "deferred" never becomes a dumping ground (the L1 §6 leak's favorite hiding place) |
| **Total application JS+CSS** | ≤ 450 KB (P) | **650 KB** (P) | 900 KB | The whole-app ceiling that keeps the sum honest when splits shift; ~⅕ of the suite-class payloads D15 §16 expects V0 to confirm (5–15 s class) — the category difference, quantified |
| **Fonts + icons** | ≤ 60 KB (P) | **90 KB** (P) | — | D13's byte-cost mandate: system-font-first strategy; icons as optimized sprite/inline SVG. A webfont family alone can blow this — that's the point (D13 decides within it) |
| **Static imagery** (empty states, onboarding art) | ≤ 80 KB (P) | **120 KB** (P) | — | D17's optimization pipeline output; decorative bytes never crowd functional ones |
| **Third-party scripts** (analytics SDK — the only permitted class) | ≤ 25 KB (P) | **40 KB** (P) | — | ADR-0010's SDKs are the sole sanctioned third-party bytes (AC-4 banned ads; L1 §17 SB5 banned casual scripts); if an SDK exceeds this, we use its lightweight/custom-endpoint mode (D10 implements) |

**Byte rules.** (1) Every dependency addition shows its byte cost in review (L1 §30's checklist line) — the number comes from the CI budget report, not estimation. (2) The critical path is sacred: nothing enters it that the upload-to-magic flow doesn't need (D15 §20's zero-chrome convention). (3) Images uploaded by *users* are not budget rows (they're payload by intent); the preprocessing bound (D1 §8) governs them. **Why (P) everywhere:** exact splits depend on D7's final module graph; the *totals* are the promise — S2's hello-editor spike (ADR-0002's verification) hardens the split values, §19 records the hardening.

## 11. Load and interactivity budgets

The identity moment (D1 §16.1): first visit, cold cache, anonymous — UV4's binding path:

| Row (UV) | Target | Hard limit | Failure threshold | Why this number |
|---|---|---|---|---|
| **First contentful render** | ≤ 1.5 s (P) | **2.5 s** (P) | 4 s | The "it's alive" moment: under RN-4G's RTT + critical-path transfer + RD-phone parse, 2.5 s is achievable *only* if §10's critical path holds — the numbers interlock by construction |
| **Interactive upload surface** (can drop a photo) | ≤ 2.5 s (P) | **4 s** (P) | 6 s | *The* product number: D15 §16's bar (Photopea 1–3 s class, suites 5–15 s class) places our limit firmly in the light class on hardware where suites take triple-digit percentages longer. The upload surface is interactivity (D15 §20's convention — landing *is* the upload) |
| **Editor fully interactive** (tools live, post-lazy-load) | ≤ 4 s (P) | **6 s** (P) | 9 s | May complete during upload contemplation (D7's overlap); binds the editor module's arrival + init on the throttled CPU |
| **Return visit interactive** (warm cache) | ≤ 1.5 s (P) | **2.5 s** (P) | — | Cache policy's dividend (D7); watched not gated (UV4: first visit binds; return visit must merely never *regress* the habit loop — Brief §12's retention) |

**Load rules.** (1) The transfer floor check (§6) runs at every byte-budget change: floor = critical-path bytes ÷ RN-4G bandwidth + 2×RTT; if floor > 60% of the interactive hard limit, the byte budget tightens or the load budget's arithmetic is re-signed (§19) — budgets stay mutually possible. (2) CI gates on the emulated binding pair (D11); production RUM (D10) watches the India-p95 against the same rows — CI catches regressions, production catches reality. (3) V0's competitor measurements (D15 §16) recalibrate the *category claim* ("seconds, not tens of seconds") but not the limits themselves — our budget serves our user, not the competitor scoreboard (L1 §6; the comparison is marketing's evidence, D15 L-5). **Why these values:** they are the D15 §16 bar (Photopea–Remove.bg class *while carrying a full editor*) translated onto the binding profile, with (P) marking the S2-hardening dependency for the emulation-to-reality calibration.

## 12. Interaction and local-edit budgets

The feel theater (D1 §16.2): everything after load, everything local (D1 §8's split):

| Row (UV) | Target | Hard limit | Failure threshold | Why this number |
|---|---|---|---|---|
| **Direct manipulation** (slider drag, canvas pan, selection) | ≤ 16 ms/frame (P) | **33 ms/frame** (P) | 100 ms | Frame budgets: 60 fps target, 30 fps floor on RD-phone — below 30 fps, manipulation feels broken (jank is D15 §16's suite-class tell; our absence of it is the feel of "light") |
| **Discrete local edit** (crop apply, rotate, adjustment commit) | ≤ 100 ms (P) | **300 ms** (P) | 1 s | The perceptual instant-response threshold (UV1): under 100 ms reads as direct causation; 300 ms is the acceptable ceiling with visual acknowledgment; 1 s without feedback breaks the local-edit promise (Brief §7's "unlimited because instant and free") |
| **Undo/redo** | ≤ 50 ms (P) | **150 ms** (P) | 500 ms | Trust operation: undo must feel *safer than the edit* — hesitant undo teaches fear, killing experimentation (D7's state model owns the implementation) |
| **Tool switch** | ≤ 100 ms (P) | **250 ms** (P) | — | Includes lazy per-tool code within §10's deferred budget; switching rhythm is editing rhythm |
| **Local export composite** (12 MP, RD-phone) | ≤ 2.5 s (P) | **5 s** (P) | 10 s | D1 §8's flagged assumption, now bounded: the client-composite path must beat these numbers in D7's spike on RD-phone, else the server-fallback path activates (the designed escape). With progress feedback per UV1's narrative class |

**Interaction rules.** (1) These rows bind on RD-phone — the throttled-emulation perf tests (D16) smoke them in CI; physical-device verification at milestones (§17.4) calibrates. (2) Any operation that cannot meet its row on RD-phone is not a local operation — it moves to the cloud side of D1 §8's matrix or shrinks (the split rule's enforcement arm). (3) Frame-budget instrumentation (long-task observation) rides D10's RUM sampling, content-free. **Why:** the local-edit tier is the half of the product that must *never* wait on India's networks (D1 A2's whole point) — these budgets are what "instant" means when we say it.

## 13. The AI round-trip budget

The magic's clock (D1 §16.3): upload-confirmed → pixels rendered, allocated across D3 §12's segments per §6's accounting rules. The two regimes (§3.4) budgeted explicitly:

### 13.1 The user-visible totals

| Row (UV) | Target | Hard limit | Failure threshold | Regime | Why this number |
|---|---|---|---|---|---|
| **Upload experience** (drop → upload confirmed) | ≤ 4 s (P) | **8 s** (P) | 15 s | — | ~5 MB post-preprocessing (D1 §8) over RN-4G's 4 Mbps up ≈ 10 s raw — which is why preprocessing targets smaller outputs and the row carries determinate progress (UV1 narrative); 8 s limit assumes preprocessing does its job (D7's bound) |
| **Cutout round-trip** (confirm → pixels) | ≤ 10 s (P) | **20 s** (P) | 35 s | Steady | The wow window: D15's field (Remove.bg seconds-class) sets user expectations; 10 s with honest staged progress holds attention (UV1); 20 s is the retention edge for a first impression; past 35 s the magic is dead regardless of result quality |
| **Cutout round-trip, cold** | ≤ 25 s (P) | **45 s** (P) | 75 s | Cold | D3 §11's reality bounded: cold adds model-load (S2 measures per candidate); the cold path *must* announce itself (D3 W3's honest wait scene) — a within-budget cold trip with a lying spinner still fails UV3 |
| **Enhance / erase round-trip** | ≤ 12 s (P) | **25 s** (P) | 40 s | Steady | Same shape as cutout with model-dependent inference variance; separate row so chain tuning per operation stays visible |

### 13.2 The segment allocation (INT rows composing the steady cutout total)

| Segment (D3 §12) | Allocation of the 20 s limit | Owner's lever if breached |
|---|---|---|
| `admission` | ≤ 0.5 s | Gateway efficiency; D4 §12's atomic counter |
| `queue-wait` | ≤ 2 s | Worker count config (D1 §17); ADR-0006 poll interval |
| `input-fetch` | ≤ 1.5 s | Storage region (S2); preprocessing size |
| `provider-call` | ≤ 12 s | Chain order (D3 §10); warming (D3 §11); model choice |
| `landing` | ≤ 1.5 s | Normalization efficiency; write region |
| `delivery` (poll-observe + GET + render) | ≤ 2.5 s | Poll cadence (§14); mask-first delivery (D3 RH2); render path (D7) |

**Allocation math:** segments sum to 20 s exactly — variance slack lives *inside* each segment's p95 definition, not in an unowned buffer (no unowned time, §6). The `provider-call` line dominates by design: it is the one segment physics forces on us; every other segment is engineering we control, kept thin so the provider's share of the budget is maximal (which is also what makes chain selection — D3 §10 — the highest-leverage performance decision in the system). **Why 12 s for providers:** S1/S2's spikes admit only chain entries whose steady p95 fits it (D3 §15.2's speed dimension); the budget shapes procurement, not just monitoring (L1 §6's budget-as-contract reaching into vendor selection).

## 14. API and polling budgets

The contract-surface clocks (INT except where marked) — D6 inherits these as its performance contract:

| Row | Target | Hard limit | Failure threshold | Regime | Why this number |
|---|---|---|---|---|---|
| **API response, read routes** (status poll, quota read) | ≤ 150 ms (P) | **400 ms** (P) | 1 s | Steady | Server time at the Gateway (excludes network): polls are the round-trip's heartbeat — slow polls inflate `delivery` directly (§13.2's interlock) |
| **API response, write routes** (job submit, upload slot) | ≤ 300 ms (P) | **700 ms** (P) | 1.5 s | Steady | Includes D4 §12's atomic counter transaction + pre-sign generation; the admission segment's server share |
| **API response, cold** (first request after backend sleep) | ≤ 3 s (P) | **8 s** (P) | 15 s | Cold | ADR-0009's free-tier sleep reality (R-D2-5): S2 measures candidates; hosts that can't meet this under wake are disqualified (D2 §10's gate) — the budget shapes host selection |
| **Poll cadence** (UV-adjacent) | Adaptive: 1 s early → 2.5 s late (P) | **≥ 1 s floor** | — | — | Tight early polling serves the wow window's `delivery` line; the floor caps request burn (capacity: polls are DB reads on free tiers — CA1's duality); adaptive backoff after 10 s balances hope against load (D6/D7 implement) |
| **Pre-signed URL issuance→use validity** | 10 min | — | — | — | Long enough for RN-3G-fallback's worst upload; short enough to bound the exposure window (D9's scoping interest) — a security-performance joint constraint, set here, enforced in D9 |

**Why API budgets bind server time, not wall time:** the network's share belongs to the UV rows (§13's totals); mixing wall time into API budgets would double-count RN-4G's RTT and make server regressions invisible inside network variance (UV2's diagnosability discipline; D10 measures both, tagged separately).

## 15. Capacity budgets: quotas and burn ceilings

The consumption ledger (CA1–CA4) — every vendor quota with its three tiers. Quota magnitudes are *[K-2025]*-class until S3's dated verification (D2 §10); the *structure* binds now:

| Quota (vendor class) | Target burn (at MVP demand, D2 §4.3) | Guard limit | Failure threshold | Runway alert (D10) |
|---|---|---|---|---|
| **AI inference units** (per chain entry, ADR-0007) | Per-entry share of ~9K ops/mo + probes + weekly benchmark (D3 §14's amortization) | 80% of entry's verified monthly quota (D3 R3) | Any entry exhausted (chain absorbs — D1 F8); *all* entries exhausted = capacity incident | < 10 days runway at trend |
| **Storage GB-days** (ADR-0005) | ~10–15 GB steady (D4's clocks doing their thrift work) | 80% of verified free GB | Write refusals | < 14 days |
| **Storage operations** (R2-class op counts) | Uploads+reads+sweep sampling (D4 §13.2's sampled-scan design exists for this line) | 80% | Op refusals | < 14 days |
| **Egress** | ~60–90 GB/mo (mask-first delivery — D3 RH2 — earns its keep here) | 80% of verified allowance (structurally n/a if R2's zero-egress verifies) | Transfer refusals/billing | < 14 days |
| **DB rows/storage/connections** (ADR-0004) | MB-scale tables (D4 §9); poll+queue read load | 80% | Connection/storage refusals (fail-closed caps engage — D1 F6) | < 14 days |
| **CI minutes** (ADR-0011) | Lean pipeline × merge cadence (D11's ~10-min bar) | 80% of monthly minutes | Pipeline stalls (deploys blocked, product unaffected) | < 7 days |
| **Telemetry events/errors** (ADR-0010) | Tens of thousands events/mo (D10's minimal schema) | 80% | Sampling engages (never data loss panic — D10's designed degradation) | < 7 days |

**The escalation ladder (CA3), in order:** (1) *Rebalance* — chain reorder toward higher-headroom entries (config, hours, Claude executes + logs); (2) *Extend* — onboard the next platform adapter (days, D3 §16's gate applies, founder signs); (3) *Tighten* — cap reduction via D4 PP6's config (founder-signed, publicly honest if user-visible, D15 L-6); each rung's use is an L2 entry. **Growth reframe (CA4):** sustained >50% burn at the *chain* level with rising DAU is the paid-tier trigger memo (Brief §7), auto-drafted from the ledger's own numbers — the capacity system's happiest output. **Why 80% guards universally:** one number is learnable and auditable (L1 §5); entry-specific tuning arrives only if S3's verified quotas make 80% wrong somewhere (§19 records it).

## 16. SLO-lite: availability expectations

Honest availability on free-tier infrastructure (D1 §16's RE3; L1 §29 AP15 — we commit to what we can evidence):

| Service aspect | Target | Watched threshold | Honest posture |
|---|---|---|---|
| **Client availability** (CDN-served shell) | 99.9%-class | Prober failure ×2 consecutive | The static client is our most available layer (ADR-0009's architecture dividend) — local editing works even when everything else is down (D1 F5/F6's designed degradation) |
| **API availability** (excluding cold-wake) | 99%-class (P) | 3 failed probes in 15 min | Free container hosting's honest class; the *product* degrades gracefully around it (D1's F-table is the real availability story) |
| **AI capability availability** (≥1 chain link serving) | 98%-class (P) | All-links-down > 5 min | The chain is the availability mechanism (D3 §10); brief all-down windows park jobs honestly (D3 §9 R4) with refunds (R5) |
| **Deletion promise integrity** | 100% — not an SLO, a promise | Any D4 §13.3 discrepancy | The one line with no acceptable error budget: breaches are incidents at promise severity, full stop (D4 R-D4-1) |

**SLO-lite rules.** (1) These are *internal engineering expectations* feeding D10's watch — not published SLAs (we sell honesty, not contractual nines; the public status behavior is D1 F-table's designed messaging). (2) Measurement: external prober (Asia vantage) + error-rate series (D10); windows: rolling 30-day. (3) The availability budget's real product is the *degradation design*: every row's "down" state maps to a D1 F-table row with designed UX — availability failures are experienced as designed scenes, never mysteries (L1 §14 RE2). **Why "lite":** error-budget-driven release engineering (SRE-class) is machinery without a driver at our scale (L1 §29 AP1's spirit); these four rows are what a two-person team can honor and a free stack can deliver.

## 17. Measurement plan

How every number gets its evidence — the four measurement layers, each with its role, cadence, and cost discipline (§3.5):

### 17.1 Layer 1 — CI measurement (every merge)

**What:** byte budgets (exact bundle analysis per §10's rows); load/interactivity on the emulated binding pair (Lighthouse-class run under RD-phone × RN-4G throttle profiles); interaction smoke (D16's perf tests on key §12 rows). **Where:** GitHub Actions (ADR-0011), inside D11's ~10-minute pipeline bar — the perf stage budgeted at ≤3 minutes of it (§3.5's self-budgeting). **Output:** the budget report attached to every PR (pass/fail per row + trend vs main) — the review packet's performance section (D0 §14). **Why CI leads:** determinism — same throttle, same profile, every merge; the one environment where a regression has no place to hide (L1 §6 PF1).

### 17.2 Layer 2 — Production RUM (continuous, sampled)

**What:** §11's load rows, §12's long-task/frame signals, §13's UV totals and D3-segment spans — from real sessions via D10's content-free events (L1 §20 OB4), geography-tagged so the India-p95 series is first-class (§9's vantage rule). **Sampling:** rate set by D10 within ADR-0010's event quotas (§15's telemetry row — the measurement system inside its own capacity budget); India sessions sampled at a higher rate than rest-of-world (the binding population gets the statistical power). **Why RUM is the truth layer:** only production knows real devices on real networks at real hours; CI predicts, RUM verdicts (§7.2's enforcement-follows-measurability).

### 17.3 Layer 3 — Synthetic probes (scheduled)

**What:** S2's India-vantage protocol continued into operations: API steady/cold response (§14), storage PUT/GET latency, uptime probes (§16), cold-start behavior on schedule designed to *catch* the sleep regime (probe timing deliberately includes post-idle windows). **Cadence:** uptime minutes-class (prober's free tier); latency synthetics daily; cold-start characterization weekly. **Why synthetics despite RUM:** RUM can't measure what users aren't doing (3am cold starts, pre-launch baselines, post-deploy verification before traffic arrives) — synthetics fill the observation gaps and provide the controlled-conditions series that makes drift visible (§3.6).

### 17.4 Layer 4 — Physical-device verification (milestone cadence)

**What:** the emulation-calibration pass on a real RD-phone-class device (§9.1's rule): §11's load rows and §12's feel rows, hands-on, on real Indian 4G where possible. **Cadence:** every D12 milestone review + before beta (blocking). **Output:** calibration factor between emulated and physical results, recorded in the milestone notes; sustained divergence >20% triggers a §19 review of the emulation recipe itself. **Why physical verification survives in a budget-conscious plan:** throttled emulation approximates CPU but not thermal behavior, memory pressure reality, or touch responsiveness — the 20-minute manual pass per milestone is the cheapest insurance against a category of self-deception no automation catches (L1 §29 AP12's spirit; D15 §16's protocol kinship).

### 17.5 Evidence hardening map

The (P) values' path to hardened status (§2's provisional discipline): **S2 spike** hardens §10's split values, §11's emulation calibration, §14's cold rows, §13's `provider-call` and `input-fetch` floors; **V0 pass** (D15 §16) hardens the competitive-class calibration behind §11's bar; **first-milestone RUM** hardens §12's frame rows and §13's delivery segment; **S3 verification** hardens every §15 quota magnitude. Each hardening lands as a §19 change with dated evidence (D0 §35 tier 1) — the budget system's planned maturation, not drift.

## 18. Enforcement: CI gates and production watch

The consequence machinery (§7.1's tiers made operational):

### 18.1 CI gates (build-time rows)

The D11 pipeline blocks merge on: any §10 hard-limit breach (exact measurement — no tolerance band); any §11 hard-limit breach on the emulated binding pair (with a ±10% tolerance band acknowledging emulation variance — a *breach* is beyond band, a *warning* is within it); §12's smoke-row breaches (same band). Gate output is per-row, not pass/fail-global — a breach names its row, its measured value, and its limit in the PR report (diagnosability at the gate; L1 §19 EH3's spirit applied to our own tooling). **Gate discipline:** no `skip-perf` flags, no "temporary" gate disables — the exception path is §19, visible and signed, or the change shrinks (L1 §6 PF1; AP7's no-undocumented-shortcuts).

### 18.2 Production watch (runtime rows)

D10 alerts fire on: any UV row's India-p95 exceeding its hard limit over a 24 h window (UV breach = incident-priority per UV2); INT rows at limit for 72 h (investigation-priority); capacity runway crossing §15's alert lines (days-priority); SLO-lite watched thresholds (§16). Every alert carries its budget row's identity — the responder opens this document at the row and finds the levers (§13.2's owner's-lever column; the budget table as runbook index). **Drift watch (§7.1):** weekly automated trend summary flags rows whose 4-week trajectory intersects their hard limit within 8 weeks — the leak detector (L1 §6's twenty-small-decisions warning, instrumented).

### 18.3 The milestone budget review (D12's rhythm)

Each milestone review includes the budget health pass: all rows' current values vs tiers (CI's latest + RUM's window + §17.4's physical calibration), drift flags, capacity runway summary, and any §19 changes since last review — fifteen minutes of founder-visible budget truth per milestone. **Why a standing review:** enforcement that only speaks when breached teaches the team to fear it; a rhythm that shows green health builds the shared literacy that makes budget culture stick (D0 §38's founder-learning duty applied to performance).

## 19. Budget change management

How numbers move without eroding (§3.6) — D0 §21's change discipline specialized for budgets:

- **BC1 — Tightening is cheap; loosening is signed.** Tightening a budget (or hardening a (P) value at-or-below its provisional number): Claude proposes with evidence, logs in L2, PATCH-class change. Loosening any hard limit: founder-signed with the trade-off named (what user experience is being conceded, and why the alternative is worse — D0 §37), MINOR-class change, L2-logged. **Why the asymmetry:** loosening is where budget systems die; friction belongs exactly there (D15 L-6's never-silently-tighten has a twin: never-silently-loosen).
- **BC2 — Evidence hardening is a first-class change type.** §17.5's plan: (P) → hardened lands with its dated measurement attached; if evidence says a provisional number was wrong in the *user's favor* (achievable tighter), it tightens (BC1's cheap path); if wrong against the user, the loosening rides BC1's signed path with the evidence explaining why physics beat aspiration. **Why:** the provisional system only stays honest if hardening is an explicit, auditable event.
- **BC3 — Composition re-check on every change.** Any change to a composed row (§6's tree) re-runs the arithmetic: transfer floor vs load budget (§11's rule 1), segment sum vs round-trip total (§13.2's exact-sum rule), capacity target-burn vs demand model. A change that breaks composition doesn't merge until the tree re-balances — budgets stay mutually possible (§6's founding rule).
- **BC4 — Exception path for a blocked merge.** When a genuinely necessary change breaches a gate (rare by design): the exception is a founder-signed L2 entry naming the row, the breach size, the reason, and the *repayment plan* (which upcoming change restores the budget, by when) — tracked in L3 as debt (D0 §19's register doing its job). No repayment plan, no exception. **Why:** the escape valve exists so the gate isn't circumvented; the debt entry exists so the valve isn't free.
- **BC5 — Quarterly budget review.** Aligned with D3 §16/D4 §13.4's quarterly rhythm: full-table pass against three months of RUM truth — rows consistently beaten by wide margins get tightened (BC1), rows chronically at-limit get root-caused (fix or signed loosening), dead rows (features that changed) get retired. **Why:** budgets fossilize without a re-grounding cadence (L1 §24 DP6's decisions-expire discipline).

## 20. Failure modes and risk updates

### 20.1 Budget-system failure modes

| # | Failure | Designed behavior | Where designed |
|---|---|---|---|
| B-F1 | CI perf stage flaky (emulation variance) | Tolerance bands (§18.1); three-run median in the perf stage; persistent flake = fix-or-delete (L1 §22 TE5) | §18.1, D16 |
| B-F2 | Emulation diverges from physical reality | §17.4's calibration factor; >20% divergence triggers emulation-recipe review | §17.4, §19 |
| B-F3 | RUM sampling misses the India tail | Geography-weighted sampling rates; India-p95 as first-class series with minimum-sample floor before alerting (no noise-paging) | §17.2, D10 |
| B-F4 | Budget report ignored under delivery pressure | Gates are blocking, not advisory (§18.1); exceptions cost a signed debt entry (BC4) | §18 |
| B-F5 | Provisional values fossilize unhardened | §17.5's hardening map has named evidence events; milestone review (§18.3) flags stale (P) rows | §17.5, §18.3 |
| B-F6 | Measurement burn breaches its own capacity rows | §3.5's self-budget: perf stage ≤3 CI minutes, sampling inside telemetry quota (§15's rows watch the watchers) | §3.5, §15 |
| B-F7 | Drift accumulates below alert thresholds | §18.2's weekly trend detector (8-week intersection flag) | §18.2 |
| B-F8 | Cold-regime rows mask steady-regime regressions (or vice versa) | Regime-tagged series throughout (D10); alerts and trends computed per regime, never blended | §3.4, D10 |

### 20.2 Risk register updates (L4 intake on approval)

- **New: R-D5-1 — Provider-call floor exceeds allocation** (Technical/AI provider): S1/S2 may find no free-tier chain entry whose steady p95 fits §13.2's 12 s allocation. *Mitigation:* the allocation shapes procurement (entries failing it aren't admitted to primary positions); if the whole candidate field fails, the §13.1 totals loosen via BC1's signed path with the trade-off named to the founder (slower magic vs no magic — a product decision, not a silent slip). Probability M / Impact M / Owner: Claude (measurement), Founder (any loosening).
- **New: R-D5-2 — RN-4G profile misrepresents real Indian conditions** (Product/technical): our throttle parameters are an informed model *[K-2025-class assumption]*; real-user RUM may reveal materially different medians (better metro coverage, worse rural). *Mitigation:* first-milestone RUM comparison against the profile (§17.5); profile adjustment is a §19 BC-change with re-derived budgets. Probability M / Impact L-M / Owner: Claude.
- **R-D2-5 closure path:** §14's cold rows + §17.3's cold-start characterization are the measurement regime that retires the backend cold-start risk to Mitigating status once S2 selects a compliant host.

## 21. Decisions summary and downstream consumption

| # | Decision | Rationale anchor | Consumed by |
|---|---|---|---|
| D5-1 | Three-tier budget system (target/hard limit/failure threshold) with per-tier consequences | §3.2, §7 | D11 (gates), D10 (alerts), D12 (reviews) |
| D5-2 | UV/INT clock taxonomy; UV breaches outrank INT | §4 UV2 | D10 (alert priority), D6 (contract clocks) |
| D5-3 | RD-phone × RN-4G as the binding pair; budgets bind on the weakest reference | §9; L1 §12 PE1 | D7, D13, D16 (all measurement) |
| D5-4 | Byte budgets as CI-gated contract: 200 KB critical path, 650 KB app ceiling (P) | §10; D15 L-1 | D7 (module graph), D13 (font/icon spend), D11 |
| D5-5 | 4 s interactive hard limit on binding pair — the product number | §11; D15 §16's bar | D7, marketing evidence (L-5) |
| D5-6 | Frame-budget interaction rows; can't-meet-on-RD-phone → not a local op | §12; D1 §8 | D7 (the matrix's enforcement arm) |
| D5-7 | 20 s steady / 45 s cold cutout limits with exact-sum segment allocation; 12 s provider-call line shapes chain procurement | §13; D3 §12/§15 | D3 (chain admission), D10, D13 (wait scenes) |
| D5-8 | API budgets bind server time; adaptive poll cadence with 1 s floor | §14 | D6 (contract), D7 (poll logic) |
| D5-9 | Capacity as fourth budget class: 80% guards, runway alerts, three-rung escalation ladder | §15; L1 §16 | D10 (ledger), D8 (cap valve), founder (ladder rungs 2–3) |
| D5-10 | SLO-lite: four honest availability rows; deletion integrity at 100%-promise class | §16; L1 §29 AP15 | D10 (probes), D1 F-table (degradation UX) |
| D5-11 | Four-layer measurement (CI/RUM/synthetic/physical) with self-budgeted cost | §17; §3.5 | D16 (harnesses), D10 (RUM/synthetics), D12 (physical pass) |
| D5-12 | Asymmetric change discipline: tighten cheap, loosen signed, exceptions as debt | §19; D0 §21 | L2/L3 (records), founder (signatures) |

**Deliberately left open:** hardened values for every (P) row (§17.5's evidence events); the emulation-recipe fine print and harness implementation (D16); RUM sampling rates and alert routing (D10); the CI perf stage's exact tooling (D11); cache policy shaping the return-visit row (D7).

## 22. Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 0.1.0 | Draft — awaiting founder approval | — | 2026-07-20 | Initial complete draft; provisional values bind at stated numbers pending S2/V0/S3 evidence hardening per §17.5 |

## 23. Changelog

- **v0.1.0 (2026-07-20)** — Initial complete draft of D5, the budget constitution. Six-commitment performance philosophy (promise-derived budgets; three-tier honesty; p50/p95 binding with the tail as the product; dual-regime steady/cold budgeting; self-budgeted measurement; conditions-over-values permanence). User-visible latency philosophy (perceptual vs narrative waits; UV/INT taxonomy; honest perceived-speed boundaries; first-visit binding). Capacity philosophy (quota as latency's sibling; budgeted headroom; caps as founder-signed shock absorber; growth-serving framing). Latency accounting tree composing byte floors, D3's six segments, and poll cadence into auditable UV totals. Three-tier hierarchy with enforcement-follows-measurability class homes. Reference profiles: RD-phone/RD-laptop devices, RN-4G binding network with India vantage rule, RN-3G survival floor. Budget tables: seven byte rows (200 KB critical path, 650 KB app ceiling); four load rows (4 s interactive product number); five interaction rows (frame budgets, undo trust, export-composite bound); AI round-trip totals (20 s steady / 45 s cold cutout) with exact-sum segment allocation and the procurement-shaping 12 s provider line; API/polling rows binding server time with adaptive cadence; seven-quota capacity ledger with 80% guards, runway alerts, and the three-rung escalation ladder; four-row SLO-lite with deletion integrity at promise class. Four-layer measurement plan (CI, geography-weighted RUM, India-vantage synthetics, milestone physical verification) with evidence-hardening map for all provisional values. Enforcement: blocking CI gates with tolerance bands, production watch with drift detection, standing milestone budget review. Change management BC1–BC5: asymmetric tighten/loosen discipline, composition re-checks, exceptions-as-debt, quarterly re-grounding. Eight budget-system failure modes; two new L4 risks raised and one closure path. Twelve decisions summarized with downstream consumers. Written under D0 standards, L1 principles, and D1–D4/D15's architecture; awaiting founder review.

END OF D5

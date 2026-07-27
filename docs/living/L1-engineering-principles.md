# L1 — Engineering Principles

> **The technical constitution of EditFree.** Every architecture document (D1–D17), every ADR, and every line of code is measured against these principles. When a proposal violates one, the violation must be named and justified in writing.

| Field | Value |
|---|---|
| **Document ID** | L1 |
| **Title** | Engineering Principles |
| **Type** | Living |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 0 — Governance |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [Architecture Plan v2.0](../02-architecture-plan.md) · [D0 Documentation Standards](../architecture/D0-documentation-standards.md) |
| **Downstream** | D1–D17, all ADRs, all code |
| **Last updated** | 2026-07-19 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Relationship with D0](#3-relationship-with-d0)
4. [Core engineering principles](#4-core-engineering-principles)
5. [Simplicity first](#5-simplicity-first)
6. [Performance first](#6-performance-first)
7. [Privacy first](#7-privacy-first)
8. [Vendor lock-in avoidance](#8-vendor-lock-in-avoidance)
9. [Modular architecture](#9-modular-architecture)
10. [Replaceable components](#10-replaceable-components)
11. [API-first design](#11-api-first-design)
12. [Progressive enhancement](#12-progressive-enhancement)
13. [Accessibility](#13-accessibility)
14. [Reliability](#14-reliability)
15. [Scalability](#15-scalability)
16. [Cost awareness ($0-first strategy)](#16-cost-awareness-0-first-strategy)
17. [Security by design](#17-security-by-design)
18. [AI integration principles](#18-ai-integration-principles)
19. [Error handling philosophy](#19-error-handling-philosophy)
20. [Observability philosophy](#20-observability-philosophy)
21. [Maintainability](#21-maintainability)
22. [Testing philosophy](#22-testing-philosophy)
23. [Documentation philosophy](#23-documentation-philosophy)
24. [Decision principles](#24-decision-principles)
25. [Technology selection rules](#25-technology-selection-rules)
26. [Open standards preference](#26-open-standards-preference)
27. [Backward compatibility rules](#27-backward-compatibility-rules)
28. [Migration strategy](#28-migration-strategy)
29. [Anti-patterns (what we never do)](#29-anti-patterns-what-we-never-do)
30. [Engineering checklist](#30-engineering-checklist)
31. [Definition of Done](#31-definition-of-done)
32. [Examples](#32-examples)
33. [References to D0](#33-references-to-d0)
34. [Approval record](#34-approval-record)
35. [Changelog](#35-changelog)

---

## 1. Purpose

This document defines **how EditFree engineers think**. It is the permanent set of principles that guides every technical decision — from choosing a database to naming an error message — so that thousands of future micro-decisions are made consistently without re-debating each one.

The Product Brief defines *what* EditFree is and *why* it exists. D0 defines *how we document*. L1 defines *how we engineer*. Together, these three documents are the project's complete constitution.

L1 exists to answer one recurring question: **"Given several technically valid options, which one is the EditFree way?"** When an ADR weighs options, it cites the principles here. When a code review questions a design, the answer references this document. When the founder and Claude disagree, these principles — and their tie-breaker rules (§4) — resolve the disagreement or escalate it honestly.

> **Why this matters:** A two-person team has no engineering culture to absorb by osmosis, no senior engineers to imitate, and no institutional memory beyond what is written. This document *is* the engineering culture, in versioned text.

## 2. Scope

**In scope.** Every technical decision in the EditFree project: architecture documents D1–D17, all ADRs, all source code, infrastructure and service choices, build and deployment practices, and the technical aspects of product decisions (e.g. how a feature's cost or complexity is judged).

**Out of scope.** Product strategy and prioritization (owned by the Product Brief and the founder); documentation mechanics (owned by D0); the specific decisions themselves (owned by the documents and ADRs that make them, which *apply* these principles).

**Binding force.** L1 is binding on all downstream work. A design that violates a principle is not automatically forbidden — but the violation must be explicitly named, justified against the principle, and recorded (in the ADR or Decision Log entry for that decision). Silent violations are defects.

**Living status.** L1 is a living document (D0 §6). Principles are added, amended, or retired only with founder approval, following D0 §21 change management. Expect this document to change rarely and deliberately — a constitution, not a scratchpad.

## 3. Relationship with D0

D0 and L1 are sibling constitutions with distinct jurisdictions:

| Question | Governing document |
|---|---|
| How do we write, review, approve, and version documents? | **D0** |
| How do we make and record decisions (ADR vs Decision Log)? | **D0** (process) |
| What makes a technical option the *right* option for EditFree? | **L1** (judgment) |
| What must every design trade off, evidence, and justify? | **D0** (that it must) · **L1** (against what standard) |

Working relationship:

- **L1 principles are the criteria; D0 processes are the procedure.** An ADR follows D0's template and cites L1's principles in its Rationale section.
- **D0's core documentation principles (D0 §4) are derived from L1's philosophy** applied to documentation. Where they overlap (e.g. clarity, evidence, trade-offs), they are aligned by construction; if a future amendment creates a conflict, the conflict is resolved by amending one of the two documents before any decision relies on the conflicting rule.
- **Precedence.** For documentation mechanics, D0 wins. For engineering judgment, L1 wins. For product intent, the Product Brief outranks both (§4, tie-breaker rule).

> **Note:** Every future document lists both D0 and L1 as upstream dependencies in its header. D1–D17 cannot be approved unless they comply with both (D0 §15, checklist items C3 and C9).

## 4. Core engineering principles

These nine principles are the founder-set core, established at project founding. Sections 5–28 elaborate them into practical rules; this section is the authoritative summary and defines how conflicts between principles are resolved.

| # | Principle | One-line meaning | Elaborated in |
|---|---|---|---|
| CP1 | **Simplicity over cleverness** | The boring, obvious solution wins until proven insufficient | §5 |
| CP2 | **Performance is a feature** | Speed is EditFree's product identity, budgeted and defended like a feature | §6 |
| CP3 | **Privacy is a product feature** | Data protection is a selling point, engineered mechanically, not promised aspirationally | §7 |
| CP4 | **Measure before optimizing** | No optimization without a measurement showing the need, and none without one proving the gain | §6, §20 |
| CP5 | **Prefer modularity — EditFree is a modular platform** | The photo editor is module one of a future creative suite, never a monolith | §9 |
| CP6 | **Build replaceable systems** | Every major subsystem can be swapped without a rewrite | §8, §10 |
| CP7 | **Every feature must justify its complexity** | Complexity is a cost paid forever; each feature must earn it | §5, §24 |
| CP8 | **Optimize for maintainability** | Code is written once and read hundreds of times; favor the reader | §21 |
| CP9 | **Cost awareness is part of architecture** | Under the $0 constraint, cost is an architectural property, not an accounting afterthought | §16 |

**Process principle (lived, not numbered):** documentation before code — designs are written, reviewed, and approved before implementation (Architecture Plan; D0).

### Conflict resolution

Principles collide in practice — simplicity and modularity pull in opposite directions; performance and cost sometimes do too. When two principles conflict in a specific decision:

1. **The Product Brief's user promises win first.** EditFree's promises — fastest & lightest (Brief §4), privacy (Brief §10), free tier that works (Brief §7) — outrank any internal engineering preference. A "simpler" design that breaks the speed promise is wrong.
2. **Reversibility breaks remaining ties.** Choose the option that is easier to undo. A reversible imperfect choice beats an irreversible perfect-looking one (D0 §4, P7).
3. **Named, not silent.** The winning and losing principles are named in the decision record, so the trade-off is auditable (D0 §37).

> **Why this matters:** Without an explicit tie-breaker, principle conflicts get resolved by whoever argues longest. With one, they get resolved by what the product promised its users.

## 5. Simplicity first

**Core principle CP1: simplicity over cleverness. CP7: every feature must justify its complexity.**

### Why it exists

Complexity is the only cost that compounds forever: every clever abstraction, extra layer, and speculative feature must be understood, tested, debugged, and worked around for the life of the project. A two-person team (one part-time founder + one AI across sessions) has a hard ceiling on how much complexity it can carry. Most failed side projects die not from missing features but from accumulated complexity that made every change slow and frightening.

### Practical meaning

- **S1** Choose the boring, well-understood solution by default. Novelty must earn its place with evidence (D0 §35).
- **S2** Build for known MVP requirements, not imagined futures. The future is served by *replaceability* (§10), not by speculative features. "We might need it later" is an argument for a clean interface, never for building it now.
- **S3** Every new dependency, service, layer, or abstraction is a complexity purchase and must be justified in its ADR or Decision Log entry: what does it buy, and why is the simpler alternative insufficient?
- **S4** Prefer deleting code to adding it. The best solution to a problem is often removing the thing that causes it.
- **S5** If a design cannot be explained to the founder in plain language in two minutes, it is too complex for this project — redesign it.

### Benefits

Faster shipping; fewer bugs (less surface area); a codebase the founder can gradually learn; cheap onboarding for any future collaborator; changes stay fast and safe as the project grows.

### Trade-offs

We accept occasionally rebuilding something later that a more elaborate design would have anticipated — because replaceability (§10) makes rebuilding affordable, while speculative complexity is paid for even when the future never arrives. We accept "less impressive" architecture; EditFree's architecture should look almost disappointingly plain.

### Real examples for EditFree

- The MVP editor supports exactly the Brief §6 tools — no plugin system, no layer engine beyond what cutout/enhance/crop require. The suite future is protected by module boundaries (§9), not by building suite machinery now.
- Cap enforcement (5/20 daily edits) starts as a counter check, not a distributed rate-limiting framework.
- One database, one queue, one storage bucket — until a measurement (§20) proves one of them insufficient.

## 6. Performance first

**Core principle CP2: performance is a feature. CP4: measure before optimizing.**

### Why it exists

"Fastest & lightest" is EditFree's entire competitive differentiation (Brief §4): the product must fly on a 10-year-old laptop and a budget Android browser on Indian 4G, where Canva lags and Photoshop won't run. Performance is not a quality attribute we'd *like* to have — it is the reason a creator picks us. And performance is never lost in one decision; it leaks away through twenty small ones nobody measured. Vercel and Google treat performance budgets as enforced contracts for exactly this reason.

### Practical meaning

- **PF1** Performance budgets (defined canonically in D5) are hard constraints, enforced in CI (D11). A change that breaks the budget does not ship, regardless of how valuable its feature is — the feature gets smaller instead.
- **PF2** Every byte shipped to the client must earn its place: dependencies, fonts, icons, and images are all charged against the D5 budget (mirrored in D13's byte-cost rules).
- **PF3** Measure on reference hardware and networks (D5's profiles), never on developer machines. A fast dev-machine experience is evidence of nothing.
- **PF4** Measure before optimizing (CP4): no optimization work without a measurement showing the problem, and no optimization merged without a measurement showing the gain. Unmeasured optimization is complexity purchased blind (violates §5).
- **PF5** Perceived speed counts: progress feedback, optimistic UI, and skeleton states are performance work (D13 patterns), because the user's experience of waiting is the product metric.
- **PF6** Network round-trips are the enemy (Brief §14): operations run locally in the browser when that is cheaper than a round trip; the local-vs-cloud matrix in D7 is the canonical arbiter.

### Benefits

The differentiator survives contact with real users; performance regressions are caught at merge time, not in reviews or user complaints; the discipline forces small, focused features, which also serves simplicity (§5).

### Trade-offs

We accept saying no to features (or shrinking them) purely for byte or latency cost — including features competitors have. We accept extra engineering effort for measurement infrastructure early in the project. We accept that some cloud AI operations will feel slower than local-first competitors on high-end machines; our target user does not have a high-end machine.

### Real examples for EditFree

- A charming onboarding animation library that adds 80 KB to the bundle is rejected — the D5 budget outranks charm.
- Crop, rotate, and brightness run in-browser (no round trip, no AI quota); cutout runs in the cloud — per the D7 matrix.
- The D15 competitor study measures Canva and Photopea load times on a throttled low-end profile, so "faster than the competition" is a number, not a slogan (D0 §31).

## 7. Privacy first

**Core principle CP3: privacy is a product feature.**

### Why it exists

Creators upload unreleased content — thumbnails for unpublished videos, product shots under embargo, personal photos (Brief §10). Their trust is a competitive asset: "we delete your photos within hours, mechanically" is a claim most competitors cannot make. And a privacy failure is asymmetric: one leak destroys more trust than years of features build. Privacy promises must therefore be *mechanically true* — enforced by TTLs, lifecycle rules, and jobs — never policy documents hoping the code cooperates.

### Practical meaning

- **PR1** Data minimization by default: we collect, store, and log the minimum required for the feature to work. Every stored field is inventoried in D4 with what/where/why/how-long.
- **PR2** Deletion is mechanical: anonymous uploads expire within hours and signed-in history after 7 days via automated lifecycle rules and deletion jobs (D4), not manual cleanup. If the mechanism can't enforce a promise, we do not make the promise.
- **PR3** User content never trains AI models — ours or any provider's. Every AI provider's data-retention terms are verified against this rule before adoption (D3, D0 §33 AD1); a provider that retains or trains on inputs is disqualified regardless of quality.
- **PR4** No image data or personal content in logs, telemetry, or analytics (D10; D0 §32). Observability observes the system, not the user's photos.
- **PR5** Users can delete their content instantly at any time; deletion features are first-class, not buried.
- **PR6** Privacy posture is honest: where a guarantee is partial (e.g. provider-side caches), the limitation is documented (D4) and the public promise is worded to match reality — we never promise more than the mechanism delivers.

### Benefits

A marketable trust point aimed straight at our creator audience; drastically reduced breach blast radius (deleted data cannot leak); lower storage costs, which serves the $0 constraint (§16); a simpler compliance story under India's DPDP Act and GDPR basics.

### Trade-offs

We accept losing some product capabilities that hoarding data would enable (long-term libraries beyond 7 days, behavioral personalization, training our own models on user images). We accept engineering effort on deletion mechanics that users only notice by their absence. We accept that "process & delete" slightly fights retention — resolved deliberately via the 7-day signed-in history (Brief §10).

### Real examples for EditFree

- Storage lifecycle rules auto-expire anonymous uploads; a scheduled job sweeps signed-in projects past 7 days — both specified in D4, both testable (D16).
- The D3 provider checklist rejects any AI inference provider whose terms allow retaining user images for model improvement.
- Analytics events (D10) carry edit *counts* and latency numbers, never image content, filenames, or prompt text.

## 8. Vendor lock-in avoidance

**Core principle CP6 (applied to external services): build replaceable systems.**

### Why it exists

EditFree lives on free tiers ($0 constraint, Brief §8) — and free tiers are the least stable commercial arrangement in software: quotas shrink, terms change, services die, and "free forever" has a documented history of becoming "free until acquired." For most companies, vendor lock-in is a cost problem. For EditFree it is existential: if a provider we cannot leave changes terms, the project ends. Freedom to leave any vendor within days is therefore a survival property, designed in from the first line.

### Practical meaning

- **V1** Every external service sits behind an interface we own (§10). Product code calls our abstraction; only the adapter knows the vendor.
- **V2** Prefer open standards and de-facto standard APIs (§26) — S3-compatible storage, standard SQL, OpenAPI-described HTTP — so that alternatives exist by construction.
- **V3** Every ADR that adopts a vendor documents its **exit path**: what switching costs, what it touches, and how long it takes (D0 §17, mandatory Consequences field). An adoption without a written exit is not approvable.
- **V4** No vendor-proprietary feature is used on a critical path unless the ADR explicitly accepts the lock-in and the founder signs it. Convenience features off the critical path may use proprietary APIs when the exit is cheap.
- **V5** Data is always exportable: our own data model (D4) never depends on a vendor's proprietary format for primary storage.
- **V6** Configuration, not code, selects providers wherever feasible (supports D3's fallback chains and fast switching).

### Benefits

Free-tier hopping becomes a routine operation instead of a crisis; negotiating leverage (we can always leave); provider outages are survivable via fallback (D3); the discipline forces clean interfaces, which independently improves the architecture (§9, §10).

### Trade-offs

We accept losing some vendor-specific magic — the integrated features that make locked-in platforms genuinely convenient. We accept a thin adapter layer's extra code and its maintenance. We accept occasionally being slower to adopt a shiny vendor capability because it must first fit behind our interface. These are insurance premiums; the $0 constraint makes the insurance mandatory.

### Real examples for EditFree

- AI inference providers are config-selected behind D3's abstraction — when provider A's free quota is exhausted mid-month, provider B takes over without a deploy.
- Temporary image storage speaks the S3 API (per the worked example in D0 §44), so the storage vendor is a config value plus a data copy.
- Auth is consumed through our own thin session interface (D8), so the identity provider can be replaced without touching product code — the D1 replaceability matrix makes this checkable at design review.

## 9. Modular architecture

**Core principle CP5: prefer modularity — EditFree is a modular platform.**

### Why it exists

EditFree's three-year ambition is a full creative suite (Brief §1, §13): photos first, then designs, templates, and beyond. Products reach that future in one of two ways — by rewriting themselves painfully at each expansion, or by having drawn module boundaries early so each expansion is an *addition*. The founder has mandated the second path (Architecture Plan, refinement 15). Modularity is also how a two-person team stays sane: modules with clean boundaries can be understood, changed, and tested one at a time.

### Practical meaning

- **MA1** The system is organized as modules with explicit boundaries and narrow interfaces (defined in D1). The photo editor is module one of a platform, never the platform itself.
- **MA2** Modules communicate through defined interfaces only — no reaching into another module's internals, storage, or state. If module A needs something from module B, B's interface grows deliberately.
- **MA3** Each module owns its data. No two modules write the same tables or buckets; sharing happens through interfaces (supports both §7 data inventory and §10 replaceability).
- **MA4** Suite-readiness is expressed as boundaries, not features (S2): the editing engine, asset handling, and export pipeline are designed so templates/designs can later plug in — but no template machinery is built until the suite phase.
- **MA5** Modularity is bounded by simplicity (§5): we draw the module lines the Brief's future actually needs — not microservices, not a plugin framework (both are anti-patterns for our scale, §29).

### Benefits

The suite future costs additions, not rewrites; changes localize (a bug in export cannot corrupt auth); testing localizes (D16 tests module boundaries); future collaborators can own one module without understanding everything.

### Trade-offs

We accept more upfront design effort (interfaces must be drawn before code). We accept occasional indirection that a monolith would not need. We accept the discipline cost: respecting boundaries is slower in the moment than reaching across them — the payoff arrives later, compounding.

### Real examples for EditFree

- D1 defines the module map: client editor, API layer, AI pipeline, storage lifecycle, auth & limits — each with a one-line responsibility and interface.
- The AI cutout worker doesn't know whether a job came from an anonymous or signed-in user; the auth module resolved that before the job was queued (MA2).
- When the suite phase adds templates, they consume the same editing-engine interface the photo tools use today (MA4) — that interface is designed in D7 with this future named.

## 10. Replaceable components

**Core principle CP6: build replaceable systems.**

### Why it exists

Replaceability is modularity's sharpest payoff and the founder's explicit mandate (Architecture Plan, refinement 15): every major subsystem — AI providers, authentication, storage, database, file processing, background workers, future plugins — must be swappable without a major rewrite. §8 covers why this is existential for *vendors*; this section makes it a property of *our own* subsystems too: today's right choice (a queue, a rendering approach, a framework pattern) is tomorrow's bottleneck, and the cost of being wrong should be a component swap, not a rewrite.

### Practical meaning

- **RC1** The seven named subsystems (AI providers, auth, storage, database, file processing, background workers, future plugins) each sit behind an interface we own. D1's replaceability matrix records, for each: the interface, what a swap touches, and the estimated swap cost.
- **RC2** Interfaces are ours, shaped by our needs — not a thin echo of one vendor's API (that is lock-in wearing an abstraction costume). Design the interface from the caller's perspective, then adapt vendors to it.
- **RC3** Replaceability is verified, not assumed: the AI regression suite (D16) is what makes an AI-provider swap safe; contract tests on D6's API make backend changes safe for the client. A replaceable component without a verification net is just a hopeful one.
- **RC4** Keep abstractions thin and honest. One adapter per vendor, minimal translation, no speculative generality (§5). The goal is a clean seam, not a framework.
- **RC5** Swap cost is part of every relevant ADR's Consequences (D0 §17): "how do we leave?" is answered before we arrive.

### Benefits

Wrong choices become cheap; free-tier hopping is routine (§8); upgrades (better model, faster queue) are adoptable without fear; the D16 verification net turns risky swaps into checklisted operations.

### Trade-offs

We accept adapter-layer code and its upkeep. We accept that some vendor capabilities get flattened by our interface (RC2 means we expose what *we* need, not everything they offer). We accept designing interfaces slightly before we fully understand the domain — mitigated by keeping them thin (RC4) and versioning changes through D0's process.

### Real examples for EditFree

- Swapping cutout model providers is: add adapter, run the D3/D16 benchmark suite, compare scores, flip config. No product code changes (RC1, RC3).
- The background job queue starts as the simplest thing that works (§5); because workers consume a queue interface we own, upgrading later to a heavier system is a swap, not surgery (RC1).
- The client's canvas rendering sits behind a drawing interface, so a future move (e.g. to a higher-performance rendering technology) replaces the renderer, not the editor (D7 designs this seam).

## 11. API-first design

### Why it exists

The API is the seam between EditFree's lightweight client and its cloud (Brief §4-§5 architecture), and it is the foundation everything future stands on: mobile web, the creative suite, and any eventual public API (Brief §13). Stripe's core lesson — design the contract first, to outlive any single product surface — applies doubly to a solo-built product: with one engineer (Claude) building both sides, the contract is also how frontend and backend work stay honestly decoupled instead of dissolving into one tangle.

### Practical meaning

- **AF1** Every capability is an API contract before it is an implementation. D6 (the API spec) is written and approved before client or server code for that surface exists.
- **AF2** The client is a consumer of the same API any other client would use — no private backdoors, no server behavior that only works for "our" frontend. Today's web app is one consumer; tomorrow's mobile web and suite modules are others.
- **AF3** Contracts are explicit: OpenAPI-described endpoints, a single error format, defined async-job semantics (D6). If it isn't in the spec, it isn't in the API.
- **AF4** API conventions are public-grade even while the surface is internal-only (D6): naming, versioning, idempotency, and error design are done once, properly — retrofitting conventions onto a live API is among the most expensive migrations in software.
- **AF5** Internal module interfaces (§9) follow the same contract-first spirit: interface before implementation, defined in the owning document.

### Benefits

Client and server evolve independently; contract tests (D16) catch breakage at merge time; the future public API is an *exposure* decision, not a redesign; the discipline surfaces design flaws in review (on paper) instead of in production.

### Trade-offs

We accept spec-writing latency before coding each surface. We accept that contract changes carry process weight (D6 versioning, D0 change management) — deliberately, because API changes are the breaking kind. We accept building generality (public-grade conventions) whose full payoff is deferred.

### Real examples for EditFree

- The cutout flow is specified in D6 as submit-job → poll → result before any implementation; both the client and the worker are built against that contract.
- Cap-limit responses (D8) are a defined API error shape with remaining-quota fields — so the client renders friendly limits UI from the contract, not from scraping error strings.
- When the share-prompt feature (Brief §11) needs an endpoint, it gets a spec entry first, even though only our own client will ever call it (AF2, AF4).

## 12. Progressive enhancement

### Why it exists

EditFree's promise is "works on a 10-year-old laptop or a cheap Android browser" (Brief §4). Real low-end environments are hostile in ways dev machines never are: old browser engines, flaky 4G, aggressive battery savers, tiny memory. Progressive enhancement — a working baseline first, enhancements layered for capable environments — is the engineering strategy that makes "works everywhere" true by construction instead of by hope. Its opposite (build for the best, degrade for the rest) reliably ships products that are broken exactly where our target users live.

### Practical meaning

- **PE1** The baseline experience — upload, edit with core tools, export — must work on the D5 reference devices and browsers (the support matrix in D16). That baseline is the product; everything else is a bonus.
- **PE2** Enhancements are additive and feature-detected: capable devices may get richer previews, smoother animations, or local processing (per D7's local-vs-cloud matrix), but their absence never breaks the flow.
- **PE3** Feature detection over browser assumptions: we test for the capability, not the user-agent.
- **PE4** Network resilience is part of the baseline: slow and intermittent connections get progress feedback, resumable behavior where feasible, and graceful failure with retry (§19) — a creator on Indian 4G is a first-class user, not an edge case.
- **PE5** Enhancement layers must pay their way: an enhancement that complicates the baseline code violates both this section and §5.

### Benefits

The market-defining promise holds mechanically; testing has a clear floor (the baseline on reference devices); capable-device users still get delight without low-end users paying for it; resilience work concentrates where our India-first users feel it most.

### Trade-offs

We accept building and testing two tiers of experience (baseline + enhancements) instead of one. We accept that our ceiling experience on flagship hardware may trail competitors who target only flagships — our differentiation lives at the floor, not the ceiling. We accept feature-detection code as permanent plumbing.

### Real examples for EditFree

- Export works even when fancy canvas preview features are unavailable — the baseline path renders server-side or via the simplest client path (PE1).
- On a capable device, brightness adjustments preview live locally; on a constrained one, the same control applies on commit — same flow, enhanced feel (PE2, per D7's matrix).
- Upload shows determinate progress and survives a dropped connection with a retry that does not lose the user's edit state (PE4).

## 13. Accessibility

### Why it exists

Accessibility is baseline product quality, not a compliance chore: keyboard paths, visible focus, sufficient contrast, and honest touch targets make EditFree usable by more creators — including users on cheap hardware with imprecise trackpads and small screens, which is exactly our audience. It is also drastically cheaper built-in than retrofitted: a11y debt hides in every component and screen, and paying it later means touching all of them. For a product aiming to become a suite, the components we build now (D13) multiply — so their accessibility multiplies too, in whichever direction we choose now.

### Practical meaning

- **AC1** The accessibility basics defined in D13 — contrast ratios, focus visibility, keyboard operability of core flows, touch-target sizes, alt text for meaningful images — are requirements for every component and screen, not enhancements.
- **AC2** The core creator journey (upload → edit → export) must be completable by keyboard alone. Pointer-only interactions get keyboard equivalents as they are designed, not later.
- **AC3** Accessibility is checked at review: D13's a11y checklist is part of D16's test checklist, and UI work is not Done (§31) without passing it.
- **AC4** Honest MVP scope: we commit to the D13 basics now, not full WCAG certification — the gap is named in L3 (technical debt) rather than silently ignored, per the honesty rules (D0 §36).
- **AC5** Accessibility never loses to aesthetics silently: where a design choice trades a11y for looks, the trade-off is documented and decided, not defaulted (D0 §37).

### Benefits

A larger addressable audience; better usability for *everyone* (keyboard shortcuts serve power users; contrast serves sunlight; targets serve trackpads); a component library (D13) that scales accessibility into the suite future for free; drastically cheaper than retrofit.

### Trade-offs

We accept design constraints (palette choices bounded by contrast; layouts bounded by target sizes). We accept extra work per component (keyboard handling, focus management). We accept that a canvas editor has genuinely hard a11y problems we cannot fully solve at MVP — named honestly (AC4) rather than claimed away.

### Real examples for EditFree

- The D13 color tokens are chosen with contrast checked at definition time — accessible contrast is a property of the palette, so screens inherit it (AC1).
- Export and tool selection are keyboard-reachable in the MVP; fine-grained canvas manipulation by keyboard is an acknowledged L3 gap (AC2, AC4).
- Every dialog (D13) traps and restores focus correctly once, in the shared component — one implementation, every future dialog inherits it (AC3).

## 14. Reliability

### Why it exists

A creator mid-thumbnail at 11pm before a video launch is trusting us with time they cannot get back. Reliability for EditFree is not "five nines" — free-tier infrastructure cannot honestly promise that, and pretending otherwise violates our evidence rules (D0 §31, §35). Reliability here means something more precise: **the user's work is never lost, failures are honest, and recovery is graceful.** A product that fails rarely but catastrophically is worse than one that fails occasionally and recovers beautifully.

### Practical meaning

- **RE1** User work is sacred: edit state survives failures — a failed AI job, a dropped connection, or a crashed tab must not destroy the user's session work. Recovery paths are designed in D7 (client state) and D3 (job retry).
- **RE2** Failures are expected and designed: every external dependency (AI provider, storage, auth) has a defined failure behavior in D1's failure-mode table — what the user sees, what the system does, how it recovers. "It shouldn't fail" is not a design.
- **RE3** Honest availability targets: D5's SLO-lite states what we actually commit to on free-tier infrastructure, and the status behavior when we're degraded. We never claim reliability we cannot evidence.
- **RE4** Graceful degradation follows the Brief's rule (§7): when resources run short, caps tighten and queues form — quality and existing work are never sacrificed.
- **RE5** Retries are bounded and idempotent (D6's idempotency rules), so recovery attempts never duplicate work or charges against a user's quota.
- **RE6** Reliability work is measured (§20): error rates and job-failure rates are first-class metrics in D10, so "is it reliable?" has a number.

### Benefits

Trust — the retention metric (Brief §12) is downstream of "it didn't lose my work"; failures become designed experiences instead of support disasters; free-tier flakiness (which *will* happen) is absorbed instead of amplified.

### Trade-offs

We accept engineering effort on failure paths that most sessions never exercise. We accept modest availability targets stated honestly instead of impressive ones stated falsely. We accept complexity in exactly one privileged place — state recovery — where §5's simplicity preference is deliberately overruled because user work is sacred (conflict resolved per §4: the user promise wins).

### Real examples for EditFree

- If the cutout job fails after upload, the user's image and edit state remain intact client-side; retry reuses the upload without re-consuming quota (RE1, RE5).
- Provider timeout → the D3 fallback chain tries the next provider; the user sees continued progress, not an error, unless all fallbacks exhaust (RE2).
- D1's failure-mode table has a row for "storage unavailable": exports queue client-side with honest messaging, rather than failing silently (RE2, RE3).

## 15. Scalability

### Why it exists

Scalability for EditFree is a *survival-of-success* concern with a sharp twist: our scaling wall is not server load — it is **free-tier quota exhaustion** (Brief §14). A modest viral moment that would flatter most products' dashboards would exhaust our AI inference quota in an afternoon. At the same time, premature scale engineering is the classic side-project killer (§5, §29): building for a million users we don't have, with complexity we can't carry. The principle threads this needle: scale *awareness* now, scale *machinery* only when measurement demands it.

### Practical meaning

- **SC1** Design for roughly 100× current usage in *shape* (no architecture that fundamentally breaks), build for roughly 10× in *capacity* (no machinery for load we don't have). Between those bounds, measurement (§20) tells us when to act.
- **SC2** Know the walls: every free-tier quota (inference, storage, egress, database rows, CI minutes) is documented in D2 with its burn math against the 5/20 caps, monitored in D10 with alerts *before* exhaustion. Our capacity ceiling is always a known number, never a surprise.
- **SC3** The caps are the shock absorber: daily edit caps (Brief §7) bound worst-case burn, and their runtime tunability (D8) is our emergency valve under load spikes — tighten caps, never quality (Brief §7).
- **SC4** Stateless where it counts: API and workers hold no local session state that prevents horizontal duplication (D1) — so *when* scaling machinery is justified, the architecture accepts it without redesign.
- **SC5** No premature scale engineering: no sharding, no multi-region, no microservices, no caching layers without a measurement showing the need (§29 anti-patterns; §5). Scaling work is triggered by D10 telemetry, not anxiety.
- **SC6** The paid tier is part of the scaling plan: revenue converts quota walls into billing decisions (Brief §7) — architecture keeps the free→paid path friction-low so success funds its own capacity.

### Benefits

Success doesn't kill us (walls are known, alerts fire early, caps absorb spikes); failure doesn't either (no complexity carried for users who never came); scaling decisions become calm, evidenced, and incremental instead of 3am rewrites.

### Trade-offs

We accept that a sudden viral spike may force temporarily tighter caps or queues for free users — the designed behavior, not a failure (Brief §7 lever). We accept re-visiting scaling decisions repeatedly as usage grows instead of "solving scale once." We accept modest inefficiencies (unoptimized queries, simple queues) while numbers stay small, because fixing them now is premature (CP4).

### Real examples for EditFree

- D2's burn math: if the chosen inference free tier covers ~N edits/day, at 5/20 caps that's a known ceiling of daily active free users — D10 alerts at 70% burn so the response (tighten caps, add provider, discuss spend) happens days early (SC2, SC3).
- Workers pull from the queue statelessly (SC4): if we ever need three workers instead of one, the change is a config count, not a redesign.
- We do not add a caching layer for edit results at MVP — measurements first (SC5); the D7 local-vs-cloud matrix already avoids the most expensive repeat round-trips by design.

## 16. Cost awareness ($0-first strategy)

**Core principle CP9: cost awareness is part of architecture.**

### Why it exists

EditFree operates under a hard constraint most products never face: **$0/month until revenue** (Brief §8) — not as preference but as reality. This transforms cost from an accounting concern into an architectural property: every design decision either fits inside free tiers or the product cannot ship. Costs that most teams round to zero (per-request compute, storage-days, egress bytes, inference seconds) are our primary architectural inputs. The companion truth: $0 must not mean unsustainable — the architecture must have a sane paid path when revenue arrives, or the $0 design becomes a trap.

### Practical meaning

- **CO1** Every architectural decision documents its cost model: what consumes quota, at what rate, against which free-tier limit (D2's tables, D3's per-edit cost model). "Free tier available" is not analysis; *burn math against our caps* is.
- **CO2** Per-edit cost is a first-class metric (D10's canonical calculation): we always know what one AI edit costs us across providers, because that number is the business model's foundation.
- **CO3** Cost telemetry from day one (D10): quota burn per provider, alerts well before exhaustion. On $0, quota exhaustion is our outage class (§15 SC2).
- **CO4** The cheapest operation is the one that doesn't happen: local-first operations (D7 matrix) save quota, not just latency; caps (Brief §7) bound burn; deletion (§7) bounds storage. Cost-avoidance is designed in, not bolted on.
- **CO5** Free-tier terms are verified, not assumed: commercial use permitted, limits documented with dates, exit path ready (§8 V3; D0 §34-§35). A free tier we're violating the terms of is a time bomb, not a resource.
- **CO6** The paid path is sane by design: when revenue arrives, our services must scale into paid tiers at rational prices — a free tier whose paid step is 100× cost is a trap we refuse in D2's ADRs.
- **CO7** Founder spend is a decision, never a surprise: nothing in the architecture can silently create a bill. Anything that could cost money requires explicit founder sign-off in its ADR (supports D0 §38's cost ownership).

### Benefits

The product can actually launch under its real constraint; cost consciousness compounds into performance consciousness (CO4 aligns with §6 — the cheap operation is usually the fast one); the business model rests on known unit economics (CO2); scaling decisions arrive with price tags attached (§15).

### Trade-offs

We accept meaningful engineering time spent on quota math, telemetry, and multi-provider plumbing that funded startups skip. We accept capability ceilings (model quality, storage generosity, compute headroom) that money would remove. We accept operational vigilance — free tiers demand monitoring that paid reliability would make unnecessary. These are the honest costs of the $0 constraint, and we pay them knowingly.

### Real examples for EditFree

- D3's per-edit cost model prices one cutout across each candidate provider (inference seconds, storage-days, egress) — so provider selection (D2) and the 5/20 caps rest on arithmetic, not vibes (CO1, CO2).
- D10 fires an alert at 70% monthly inference burn — giving days to tighten caps (D8's runtime config), add a fallback provider, or make a spend decision calmly (CO3, CO7).
- Basic edits (crop, brightness) run client-side, costing zero quota (CO4) — which is why they're unlimited in the freemium ladder (Brief §7) while AI edits are capped.

## 17. Security by design

### Why it exists

EditFree is a public image-upload service — a category that attracts abuse from its first day online: malicious files, scripted quota drains, and content-safety problems (D9's domain). Security failures are asymmetric for a tiny company: one leaked API key can create real bills on a "$0" architecture; one content-safety failure can be legally and reputationally existential (Brief-era risk, held in L4). Security bolted on after design is a patchwork of exceptions; security *in* the design is mostly free — the same clean interfaces that serve modularity (§9) are where validation and authorization naturally live.

### Practical meaning

- **SB1** Untrusted by default: every input from outside a trust boundary — uploads, API parameters, auth tokens, webhook calls — is validated at the boundary (D9's upload validation spec; D6's parameter contracts). Interior code assumes boundaries did their job; boundaries assume nothing.
- **SB2** Least privilege everywhere: components get the narrowest access that works — workers read only their job's objects, API keys are scoped per service, and nothing runs with admin rights routinely (D9 secrets rules).
- **SB3** Secrets are never in code, documents, or logs (D0 §32 SD1) — environment-injected per D11's config matrix, with the solo-founder hygiene checklist from D9.
- **SB4** Threats are modeled, not imagined: D9's STRIDE-lite pass enumerates what we defend against and — honestly — what we don't; residual risks go to L4 (D0 §32 SD2). Right-sized for our scale: baseline now, enterprise later list documented.
- **SB5** Dependencies are part of the attack surface: additions are deliberate (§5 S3), sourced from maintained projects, and scanned per D9's hygiene rules.
- **SB6** Abuse is a security domain: cap evasion, bot traffic, and account farming (D8) are designed against, because on $0 an abuse wave is a denial-of-service against our quota (§16 CO3).

### Benefits

Attack surface stays small and known; the worst self-inflicted wounds (leaked keys, unvalidated uploads) are structurally prevented; honest threat modeling focuses scarce effort where it matters; trust — the same asset privacy (§7) protects — is defended from a second direction.

### Trade-offs

We accept validation and scoping effort at every boundary. We accept that some conveniences (broad keys, permissive CORS, "just accept any file") are permanently off the table. We accept an honest gap: MVP security is a *baseline*, not enterprise-grade — the difference is documented in D9 rather than pretended away.

### Real examples for EditFree

- Uploads pass file-type, size, and content validation at the API boundary before touching storage or workers (SB1) — a malformed file is rejected in milliseconds, not discovered in a worker crash.
- The AI provider adapter's key can only call inference endpoints; the storage key can only touch our bucket (SB2) — a leak of either is contained by scope.
- Per-identity rate limits (D8) mean a scripted client hammering the API hits a wall long before it dents the inference quota (SB6).

## 18. AI integration principles

### Why it exists

AI is EditFree's hero (cutout, enhance — Brief §3, §6) and simultaneously its least controllable dependency: model quality varies by input in ways vendors don't document, providers change models silently, latency swings with their load, and free quotas vanish without notice. Treating AI like a deterministic library is how products ship magic demos and broken realities. EditFree's stance: **AI is a probabilistic external dependency to be measured, bounded, and swappable** — engineering discipline applied to enchantment.

### Practical meaning

- **AI1** Every AI capability sits behind our provider abstraction (D3; §10 RC1) — product code requests "remove background," never "call provider X's endpoint." Providers are config, not code (§8 V6).
- **AI2** Quality is measured, never assumed: the benchmark suite (D3/D16) — representative of Indian creator content (skin tones, hair detail, jewelry, low-light phone shots) — scores every model we consider and re-scores every swap (D0 §33 AD3). "The demo looked great" is not evidence (D0 §35).
- **AI3** AI failure is normal operation: jobs time out, models return garbage, quotas exhaust mid-day. The fallback chain (D3), bounded retries (§14 RE5), and honest user messaging (§19) treat these as designed paths, not exceptions.
- **AI4** Privacy gates every provider (§7 PR3): retention and training terms are verified before adoption; violating providers are disqualified regardless of quality.
- **AI5** Cost per AI operation is always known (§16 CO2) and bounded by caps (Brief §7) — AI is our dominant marginal cost, so its economics are first-class engineering data.
- **AI6** AI as build tool follows D14: reusable prompts are versioned engineering assets with stated limitations; AI-generated code and designs get the same review and testing as human work (D0 §33 AD2, AD4). Nothing ships on "the AI wrote it and it looked fine."

### Benefits

The hero feature survives provider churn (AI1 + AI2 make swaps safe and comparable); quality claims are defensible with numbers; the magic feels reliable because failure was designed for; costs stay inside the business model instead of surprising it.

### Trade-offs

We accept abstraction and benchmarking effort before the first cutout ships. We accept that our interface exposes a subset of any provider's cleverest features (§10 RC2). We accept benchmark maintenance as permanent overhead — the suite must grow as real user content teaches us where models fail.

### Real examples for EditFree

- The cutout benchmark set includes low-light phone selfies and detailed jewelry shots *because* our India-first creators shoot them (AI2) — a model that aces stock photos but fails these fails us.
- When provider A silently upgrades its model, the weekly benchmark run catches the quality shift — improvement or regression — before user complaints do (AI2, AI3).
- D14's UI-generation prompt cards note "output must be checked against D13 tokens and D5 byte budget" — AI-generated UI enters through the same gates as any code (AI6).

## 19. Error handling philosophy

### Why it exists

Errors are where products reveal their character. For EditFree they carry triple stakes: our users are non-technical creators on unreliable networks (errors *will* happen and must not read like stack traces); our infrastructure is free-tier (§14 — failure is a normal operating mode, not an event); and our first impression *is* our product (Brief §3 — a cryptic failure during someone's first cutout is a lost user, permanently). Error handling is therefore designed UX plus designed engineering, never an afterthought's afterthought.

### Practical meaning

- **EH1** Every error a user can see is written for a creator, not a developer: what happened, what it means for their work, and what to do next — in D13's error-state patterns, in plain language, never raw codes or provider messages.
- **EH2** Errors preserve work (§14 RE1): no error path may destroy the user's edit state. "Something failed, your work is safe, retry?" is the EditFree error shape.
- **EH3** One error contract: the API returns a single structured error format (D6's catalog) with stable codes — clients render from the contract, and every error is aggregatable in telemetry (D10).
- **EH4** Errors are honest (D0's honesty thread): quota exhausted says so ("daily limit reached — resets at midnight"), degradation says so; we never disguise a limit as a mystery failure. Honest errors are also our freemium UX — the cap message is a conversion surface (Brief §7).
- **EH5** Fail fast at boundaries, recover gracefully in flows: invalid input is rejected immediately at the API (SB1); mid-flow failures (a job dies at step 3 of 4) recover to the last good state, not to zero (D3's job design).
- **EH6** Every error path is a designed path: D1's failure-mode table enumerates them; unhandled-error bugs are treated as design gaps, not just code bugs.
- **EH7** Errors feed observability (§20): every error carries enough context (job ID, error code, provider — never image content, §7 PR4) to be diagnosable from telemetry alone, because users won't file detailed bug reports.

### Benefits

Failures build trust instead of destroying it ("it failed politely and kept my work" is a retention story); support burden stays near zero — the error message *is* the support; debugging is telemetry-driven instead of reproduction-driven; the cap-limit error doubles as the upgrade funnel.

### Trade-offs

We accept that good error UX is real work — each user-visible error is written, designed, and tested (D16 exercises failure paths, not just happy paths). We accept structured-error discipline server-side even where a quick string would do. We accept the D1 failure-table maintenance as features add new ways to fail.

### Real examples for EditFree

- Cutout provider timeout after fallback exhaustion → "The AI service is busy right now. Your image and edits are saved — try again in a moment." One retry button. No error code soup (EH1, EH2).
- Anonymous user hits edit 6 of 5 → the D6 cap error includes remaining-quota and reset-time fields; the client renders the friendly limit card with the sign-up option (EH3, EH4).
- A worker crash mid-pipeline leaves the job resumable at its last completed stage; the retry consumes no additional quota (EH5; §14 RE5).

## 20. Observability philosophy

### Why it exists

A solo founder + AI cannot watch dashboards all day, cannot SSH into feelings, and cannot ask users what went wrong — most creators will never report a bug; they'll just leave. Observability is how a two-person team operates a real service: the system explains itself, or nobody will. For EditFree specifically, observability carries the survival duty of §16: on $0, *quota exhaustion is our outage class*, and only telemetry sees it coming. And per CP4 — measure before optimizing — observability is also what makes every performance and scaling decision evidence-based instead of anxiety-based.

### Practical meaning

- **OB1** Observe outcomes, not noise: a deliberately small, high-value metric set (D10's catalog — each metric names why it exists) over log firehoses. Free observability tiers are shallow (D10 risk); selectivity is forced and healthy.
- **OB2** The four questions telemetry must always answer: Is the system healthy (error rates, job failures)? Is it fast (latency percentiles vs D5 budgets)? What does it cost (per-edit cost, quota burn per provider)? Is the product working (activation, share-prompt conversion, retention — Brief §12)?
- **OB3** Alerts precede outages: quota alerts fire at thresholds that leave *days* of runway (§16 CO3); error-rate alerts fire on trends, not single failures. An alert that arrives after users noticed is logging, not alerting.
- **OB4** Privacy bounds observability absolutely (§7 PR4): no image data, no personal content, no prompt text in any log, metric, or trace — enforced by review against D4, not by hoping.
- **OB5** Measurement is trustworthy: metrics are defined once, canonically (D10 — e.g. the one true "cost per edit" formula), so numbers mean the same thing in every conversation. Two dashboards disagreeing is worse than no dashboard.
- **OB6** Product telemetry serves the success metric: retention (Brief §12) is instrumented from the first beta user — unmeasured metrics don't improve, and retention is the one we optimize for when priorities conflict.

### Benefits

Problems announce themselves before users feel them; the founder sees product truth (retention, conversion, cost) without technical archaeology; every optimization and scaling debate starts from shared numbers (CP4, §15 SC5); operating the service stays inside two people's attention budget.

### Trade-offs

We accept instrumentation work in every feature (emitting events is part of building, not extra). We accept the discipline of *not* logging things that would be convenient but violate OB4. We accept shallow retention windows on free observability tiers — mitigated by alerting on what matters rather than archiving everything (OB1).

### Real examples for EditFree

- The per-edit cost metric (OB5) joins inference seconds, storage-days, and egress into one number per provider — the D2 provider comparison and the future paid-tier pricing both read from it.
- Latency percentiles are tagged by operation and route so "cutout p95 on the India profile" is a dashboard cell, checked against D5's budget in CI (D11) and in production (OB2).
- Share-prompt conversion (Brief §11's honest bet) is an event pair — prompt shown, share tapped — feeding the growth experiment loop from day one (OB6).

## 21. Maintainability

**Core principle CP8: optimize for maintainability.**

### Why it exists

Code is written once and read hundreds of times — by future-Claude in a fresh session with zero memory of today, and eventually by the founder learning to read it and by collaborators who don't exist yet. For EditFree, maintainability has an unusual sharp edge: *the primary maintainer is an AI whose context resets every session.* Code that depends on unwritten context — clever tricks, implicit conventions, tribal knowledge — literally loses its meaning between sessions. Maintainable code here isn't politeness; it's how the project keeps functioning at all.

### Practical meaning

- **MT1** Optimize for the reader (CP8): clear names, obvious structure, one way to do each thing. If cleverness saves ten lines but costs the next reader ten minutes, it fails review (§5 S1).
- **MT2** Self-explaining over commented: structure and naming carry the meaning; comments state only what code cannot — constraints, invariants, and "why," never "what" (matching the session's code-comment rules).
- **MT3** Consistency beats local perfection: the same problem is solved the same way everywhere — one error pattern, one state pattern, one folder convention (D7's structure). A mediocre convention applied uniformly is more maintainable than five brilliant exceptions.
- **MT4** The docs and the code point at each other: modules reference their governing design docs; design docs stay current through D0 §21 change management. A reader can always climb from code to intent.
- **MT5** Dependencies age: every dependency is a maintenance commitment (§5 S3, §17 SB5) — chosen from maintained projects, updated deliberately, few in number.
- **MT6** Refactoring is routine hygiene, not a project: small continuous cleanups ride along with feature work; large refactors need a measurement or a named pain justifying them (CP4 applies to code quality too).

### Benefits

Every future session starts productive instead of archaeological; the founder's learning curve descends into a readable codebase; onboarding a future collaborator costs days, not months; change stays cheap as the project ages — which is the whole game for a long-lived platform (Brief §13).

### Trade-offs

We accept writing "boring" code when exciting code would be shorter. We accept convention-following even where a local deviation would be slightly better (MT3). We accept continuous small refactoring cost as permanent overhead — paid in minutes now instead of weeks later.

### Real examples for EditFree

- Every module's folder carries the same internal shape (D7's structure), so "where does the API call live?" has the same answer in every module (MT3).
- The worker that enforces the 7-day deletion promise links D4's lifecycle spec in its header comment — the code's "why" is one click away (MT4).
- A clever state-management trick that saves boilerplate but requires understanding closure timing is rejected for the explicit version (MT1) — future-Claude reads it cold.

## 22. Testing philosophy

### Why it exists

A solo builder has no QA team — automation *is* the QA team (D16's premise). Tests are what make every other principle enforceable rather than aspirational: replaceability without regression tests is gambling (§10 RC3), performance budgets without CI gates are wishes (§6 PF1), reliability without failure-path tests is hope (§14). And for a codebase maintained by an AI across memoryless sessions, tests carry a second duty: they are *executable specifications* — the safety net that makes every future session's changes safe and the living documentation of what the system actually promises.

### Practical meaning

- **TE1** Tests earn their place (D16's pyramid): unit tests where logic is real (cap counting, cost math, state transitions), integration tests at module boundaries and API contracts (D6), a *tiny* stable e2e set for the critical creator journeys. Coverage worship is anti-pattern (§29) — a test that can't fail meaningfully is maintenance debt.
- **TE2** The critical paths are sacred: upload → cutout → export, cap enforcement, deletion promises, and payment-adjacent flows (later) are always covered — these are where user trust and legal promises live (§7, §14).
- **TE3** Failure paths are tested like features (§19 EH6): provider timeouts, quota exhaustion, malformed uploads, dropped connections — D16 exercises the failure-mode table, not just the happy path.
- **TE4** Contracts are tested, not assumed: API contract tests pin D6's spec; the AI benchmark suite pins cutout quality (§18 AI2); performance tests pin D5's budgets in CI (D11). Every "replaceable" seam (§10) has a net that makes swaps safe.
- **TE5** Tests are fast and deterministic: flaky tests are fixed or deleted immediately — a suite the team doesn't trust is worse than no suite (D16 risk). External services are faked at our adapter seams (§10 conveniently provides them).
- **TE6** What we don't test is named: D16's honesty list states current gaps, feeding L3 where they're debt (D0 §36's honesty rules applied to QA).

### Benefits

Changes stay fearless across memoryless sessions (the suite remembers what Claude can't); provider swaps, refactors, and upgrades become checklisted operations; the specs can't rot silently — a drifted behavior fails a test; founder trust in "it works" rests on green runs, not assurances.

### Trade-offs

We accept test-writing time inside every feature's cost (§31 makes it part of Done). We accept adapter/fake maintenance at external seams. We accept named gaps at MVP (TE6) — full coverage of a canvas editor is genuinely hard, and pretending otherwise would violate our honesty rules.

### Real examples for EditFree

- Cap enforcement has unit tests for the counting logic *and* an integration test proving edit 6 of 5 returns the D6 cap error with correct reset time — the business model's mechanics, pinned (TE2).
- The deletion sweep has a test that creates content, advances clock state, runs the sweep, and asserts the content is gone — the privacy promise as an executable assertion (TE2; §7 PR2).
- CI runs the bundle-size check on every merge; a dependency that pushes the client over D5's budget fails the build before it ships (TE4; §6 PF1).

## 23. Documentation philosophy

### Why it exists

D0 owns documentation *mechanics* — lifecycle, templates, review, standards. This section states documentation's place in the *engineering value system*: for a team whose institutional memory is entirely written (no hallway conversations, no shared recollection — one partner literally resets between sessions), documentation is not a description of the work; it is *part of* the work. The Architecture Plan's founding rule — documents before code — is not bureaucracy; it is how this team thinks together.

### Practical meaning

- **DC1** Documentation before code (the lived process principle, §4): designs are written, reviewed, and approved before implementation. The document is where flaws die cheaply.
- **DC2** The written record is the only record: a decision, constraint, or shortcut that isn't in a document, ADR, or register (L2/L3/L4) effectively didn't happen (D0 §1's decision-amnesia thesis). Capture at the moment of decision, not in cleanup passes (D0 R18.1, R19.1).
- **DC3** Documentation is maintained like code (D0 §21): stale documentation is worse than none — it confidently lies. Changing behavior means changing its document in the same unit of work (§21 MT4).
- **DC4** Teaching is a documentation duty: the founder learns through our documents (Brief §9's ship-first-learn-along); plain-language definitions and "why" explanations (D0 §23 W4) are requirements, not decoration.
- **DC5** Clarity over length everywhere (D0 P1; founder refinement 2): the shortest document that makes the decision unambiguous. This philosophy never justifies bloat.

### Benefits

Thinking improves before code exists (DC1); the project survives its own memory model (DC2); the founder compounds understanding with every document read (DC4); future collaborators inherit a complete, honest written history instead of folklore.

### Trade-offs

We accept documentation latency before code (DC1) — the plan's gates make this explicit. We accept same-unit-of-work documentation updates as permanent overhead (DC3). We accept that writing well for a non-technical reader takes longer than writing for engineers (DC4) — it is the cost of a founder who actually understands their own product.

### Real examples for EditFree

- This very sequence — Brief → Plan → D0 → L1 → D1… — is DC1 lived: not one line of product code exists yet, by design.
- When a build-phase shortcut hardcodes a cap value, the L3 entry is written in the same session (DC2; D0's worked example TD-002 models exactly this).
- Every ADR's Rationale section doubles as a mini-lesson: "why S3-compatible beats a proprietary API" teaches vendor strategy while recording the decision (DC4).

## 24. Decision principles

**Core principle CP7 applied to choosing: every feature must justify its complexity.**

### Why it exists

Architecture is decisions. D0 governs how decisions are *recorded* (ADR vs Decision Log, templates, immutability); this section governs how they are *made well* — because a perfectly documented bad decision is still a bad decision. A two-person team's velocity depends on making most decisions fast and safely, reserving deep deliberation for the few that deserve it. The distinction that drives everything: **reversibility** (D0 P7).

### Practical meaning

- **DP1** Classify before deliberating: reversible decisions (most of them) are made quickly, logged in L2, and revisited if wrong — speed is worth more than marginal optimality. Hard-to-reverse decisions (vendor adoptions, data models, API contracts, module boundaries) get the full ADR treatment with options, evidence, and founder sign-off (D0 §16).
- **DP2** Decisions need owners and deadlines: every open decision has a named decider (founder for product intent, per D0 §38; recommendation-duty on Claude, per D0 §39) — analysis without a decision date is procrastination with a bibliography.
- **DP3** Evidence proportional to stakes (D0 §35): a reversible choice may rest on a labeled assumption; an irreversible one demands measurement or a spike first (D0 E3). We buy information (a half-day spike) when its price is below the cost of deciding wrong.
- **DP4** Every decision names its trade-off (D0 §37, P4) and cites the principles it leans on — including which principle *lost* when principles conflicted (§4's named-not-silent rule).
- **DP5** Default no to complexity (CP7): the burden of proof is on the option that adds a service, a dependency, a layer, or a concept. "Why not the simpler one?" is the first review question (§5 S3).
- **DP6** Decisions expire gracefully: a decision made under assumption X is revisited when X changes (D0 §36 A4) — L2's status field is the tripwire. Loyalty to past decisions is loyalty to their *reasons*, not their conclusions.
- **DP7** Disagreement resolves by the hierarchy (§4): Brief promises, then reversibility, then named trade-offs. If genuine ambiguity remains, the founder decides product-shaped calls and Claude's recommendation carries engineering-shaped ones — with the disagreement recorded honestly (D0 R14.3).

### Benefits

Velocity where it's safe, rigor where it's not (DP1 is the whole engine); no zombie deliberations (DP2); spikes convert arguments into evidence (DP3); the decision record teaches — every ADR is a worked example of this section applied.

### Trade-offs

We accept that fast reversible decisions will sometimes be wrong — by design; reversal is the budgeted cost (cheaper than deliberating everything). We accept process weight on irreversible decisions even when the answer feels obvious — obvious-feeling irreversible decisions are precisely where expensive mistakes hide. We accept the discipline of writing down losing options and trade-offs when we'd rather just move.

### Real examples for EditFree

- Choosing the share-prompt's wording: reversible, L2 line, decided in minutes, A/B-adjustable later (DP1).
- Choosing the primary database: hard to reverse (data gravity) — full ADR, free-tier burn math, exit path, founder sign-off (DP1, DP3).
- The watermark decision (L2's DL-003 example in D0): the founder chose brand-respect over viral reach, trade-off named, revisit-trigger documented ("if growth stalls") — DP4 and DP6 in one real decision.

## 25. Technology selection rules

### Why it exists

Technology choices are where every principle above gets tested against the market's noise: hype cycles, resume-driven development, and "everyone uses X" pressure. A wrong technology choice under our constraints isn't an inconvenience — a service with no real free tier, a framework that bloats the bundle, or an abandoned library can each sink the project. These rules turn D2's selection work (and every future adoption) into a repeatable evaluation instead of a taste contest.

### Practical meaning

Every candidate technology or service is evaluated against these criteria, in this order of severity — the first four are gates (fail → disqualified), the rest are weighed:

- **TS1 — Gate: fits the $0 constraint.** A usable free tier, commercial use permitted by its terms, and burn math that survives our caps (§16 CO1, CO5). Verified against official sources, dated (D0 §35).
- **TS2 — Gate: fits the performance budget.** Client-side technology is charged against D5's byte budget; server-side against latency targets. A framework that spends half the bundle budget before we write a line is disqualified (§6 PF2).
- **TS3 — Gate: exit path exists.** We can leave within days-to-weeks, not months (§8 V3; §10 RC5). Proprietary lock-in on a critical path requires explicit founder sign-off, else disqualified.
- **TS4 — Gate: privacy-compatible.** For anything touching user content: retention/training terms compatible with §7 PR3, or disqualified regardless of quality.
- **TS5 — Boring wins ties (§5 S1):** mature, documented, widely-deployed technology beats newer alternatives unless the newer one wins on a gate criterion. "Boring" means well-understood failure modes — a feature, not an insult.
- **TS6 — Maintained and mainstream enough:** active maintenance, real documentation, a large enough community that answers exist (§21 MT5). We do not adopt technologies whose bus factor is one enthusiast.
- **TS7 — AI-legible:** well-represented in training data and documentation, so Claude works in it reliably across sessions — a genuine productivity criterion for this team, weighed openly.
- **TS8 — India-performance-compatible:** for anything network-facing, acceptable latency from India (D2's required criterion; measured by spike where material, D0 §35).
- **TS9 — Recorded:** significant adoptions get ADRs with options and losing candidates documented (§24 DP1); minor libraries get L2 lines. Every adoption names its complexity cost (§5 S3).

### Benefits

Selection debates end quickly (run the gates, weigh the rest); hype is structurally resisted (TS5); the stack stays coherent, cheap, fast, and leavable; every choice is auditable years later through its ADR.

### Trade-offs

We accept missing genuinely better new technology while it matures (TS5's cost — revisited via §24 DP6 when evidence accumulates). We accept that TS7 biases toward mainstream stacks over niche-but-elegant ones. We accept evaluation overhead per adoption — priced deliberately: minutes for a small library, a spike for a foundation.

### Real examples for EditFree

- A trendy new frontend framework with a 40 KB smaller runtime but a two-year-old ecosystem loses to a mature one at similar size: TS2 ties, TS5/TS6/TS7 decide (recorded in D2's frontend ADR).
- An AI provider with spectacular cutout quality but terms allowing training on user images fails TS4 — disqualified before quality is even scored (§18 AI4).
- A database whose free tier caps at rows we'd exhaust in month two fails TS1's burn math even though "it has a free tier" — the math, not the marketing, decides (§16 CO1).

## 26. Open standards preference

### Why it exists

Open standards — HTTP, SQL, OpenAPI, the S3 API, standard image formats, web platform APIs — are the infrastructure of replaceability. Where a standard exists, alternatives exist by construction: multiple vendors implement it, tools understand it, knowledge about it survives any one company. Every proprietary interface we adopt is a private language we must translate away from someday; every standard one is a seam that swaps freely (§8, §10). For a $0 project whose survival strategy is provider mobility, standards preference isn't ideology — it's the load-bearing wall.

### Practical meaning

- **OS1** Where an open or de-facto standard covers our need, we use it: HTTP+JSON APIs described by OpenAPI (D6), SQL for data (D2), S3-compatible storage (D0 §44's worked example), standard web platform capabilities in the client, standard image formats end-to-end.
- **OS2** Deviation from a standard requires ADR justification: the proprietary option must win on a gate criterion (§25), and the ADR names the added exit cost (§8 V4).
- **OS3** Standards apply to our own interfaces too: our API follows web conventions rather than inventing private idioms (D6; §11 AF4) — so future integrators, tools, and the suite inherit familiarity.
- **OS4** Data lives in standard, exportable formats (§8 V5): a user's export is a standard image file; our own stored data is dumpable to standard formats — no future migration ever blocks on decoding ourselves.
- **OS5** Prefer platform capabilities over dependency reimplementations: the browser's native capability beats a library that wraps it (§5 S3, §6 PF2) — the web platform is the one dependency that never bloats the bundle.

### Benefits

Vendor mobility by construction (the standard is the exit path); tooling ecosystems work for free (OpenAPI generators, SQL tools, S3 clients); knowledge transfers — anything future collaborators know about the standards, they know about our stack; longevity — standards outlive companies.

### Trade-offs

We accept that standards evolve slowly — some vendor-proprietary capabilities are genuinely years ahead, and we forgo them or gate them carefully (OS2). We accept lowest-common-denominator effects at standardized seams (§10 RC2's flattening). We accept that "de-facto standard" requires judgment calls — made in ADRs, not silently.

### Real examples for EditFree

- The storage decision (D0 §44) is this principle in action: the S3 API's ubiquity — not any single vendor's generosity — is what makes storage swappable.
- Exports are standard PNG/JPEG/WebP chosen per platform preset (Brief §6) — a creator's file works everywhere, no proprietary project format ransom.
- The client prefers native browser image decoding and canvas APIs over a rendering library, until a measured need says otherwise (OS5; §6 PF4).

## 27. Backward compatibility rules

### Why it exists

Every interface we publish — API endpoints, stored data shapes, config formats, URLs — becomes a promise someone builds on: our own client, a user's bookmarked link, a stored project's data. Breaking promises silently is how products corrupt user data and burn trust invisibly. But a pre-launch MVP that treats every internal interface as frozen forever cannot iterate at all. These rules define *which promises bind, when, and how they may be broken honestly* — discipline proportional to who depends on the promise.

### Practical meaning

- **BC1** Compatibility scope is explicit: before launch, only *user-data promises* bind (a stored project must survive our schema changes); internal interfaces may break freely with same-session fixes. From public beta onward, the API contract (D6), URLs, and stored data all bind.
- **BC2** Additive changes are the default evolution style: new fields, new endpoints, new optional parameters — never repurposing existing meaning (D6's conventions). Additive changes need no ceremony; breaking ones need the full process.
- **BC3** Breaking changes follow D11's policy exactly: SemVer-signaled, changelog-documented, with a deprecation path — the old behavior works during a stated window while consumers migrate (D11's breaking-change policy; D6's API versioning).
- **BC4** User data outlives every schema: migrations carry existing data forward losslessly (§28); no release may orphan or corrupt stored projects — this promise binds from the first real user, pre-launch or not (§14 RE1's spirit applied over time).
- **BC5** Compatibility is tested (§22 TE4): contract tests pin the API's promises; migration tests prove old data survives (D16). A promise without a test is an intention.

### Benefits

Iteration speed where nothing depends on us yet (BC1's pre-launch freedom); trust where things do (no user ever loses a project to our refactor); breaking changes become rare, deliberate, and announced — the Stripe discipline, sized for us.

### Trade-offs

We accept additive-evolution awkwardness — APIs and schemas accumulate optional fields rather than staying pristine (periodic major-version cleanups, properly signaled, are the pressure valve). We accept deprecation-window maintenance (running old and new behavior simultaneously). We accept that BC4 makes some refactors slower forever — user data is the one thing we never break by fiat.

### Real examples for EditFree

- Adding `expires_at` to the job-status response: additive, ships freely (BC2). Renaming `status` values: breaking — waits for a signaled version bump with a deprecation window (BC3).
- A signed-in user's 7-day project from before a schema change still opens after it — the migration test proves it (BC4, BC5).
- Pre-beta, the internal queue message format changes freely as D3 iterates (BC1) — it becomes a bound promise only if an external consumer ever appears.

## 28. Migration strategy

### Why it exists

Every principle about replaceability (§8, §10), scaling (§15), and compatibility (§27) eventually cashes out in a migration: a provider swap, a schema evolution, a framework upgrade. Migrations are where projects break things — because they're treated as heroic one-shot events instead of engineered processes. EditFree's stance: **migrations are routine, reversible, and boring.** A migration that requires bravery is a migration designed wrong.

### Practical meaning

- **MG1** Migrations are planned in writing before execution: what moves, what can go wrong, how we verify success, and — mandatory — how we roll back (D0's evidence and trade-off rules apply). For subsystem swaps, the D1 replaceability matrix is the starting checklist.
- **MG2** Reversible by default: every migration has a tested path back until the new state is verified. The pattern is expand → migrate → verify → contract: add the new alongside the old, move traffic/data, verify with real checks, only then remove the old. Big-bang cutovers require explicit justification (§24 DP3's stakes rule).
- **MG3** Data migrations are lossless and rehearsed: run against a copy first, verified by counts and checks, never destructive in their first pass (§27 BC4). Deletion of old data happens only after the new state is proven, and per §7's promises.
- **MG4** Verification is the migration's definition of done: the D16 nets (contract tests, AI benchmark suite, migration tests) decide success — not "it seems to work" (§22 TE4; §10 RC3).
- **MG5** Migrations ride the observability rails (§20): before/after metrics (error rates, latency, cost per edit) bracket every migration, so regressions surface in numbers within hours, not in user complaints within weeks.
- **MG6** Post-MVP paydown migrations come from L3: the technical-debt register's planned-resolution entries are the migration backlog, prioritized at milestones (D0 §19) — migration work is scheduled, not spontaneous.

### Benefits

The replaceability promise (§10) becomes real — swaps happen calmly with checklists and rollbacks; free-tier mobility (§8) is exercised, not just designed; schema evolution never threatens user data; each migration leaves a written record that makes the next one easier.

### Trade-offs

We accept expand-and-contract's temporary duplication — two providers, two schema versions, two code paths coexisting during windows (§27 BC3's cost, generalized). We accept rehearsal and verification time that a YOLO cutover would skip. We accept that MG2's reversibility occasionally costs extra design work for changes that turn out fine — insurance again, priced consciously.

### Real examples for EditFree

- An AI provider swap (the routine case): add adapter → run benchmark suite against both → route 10% of jobs → compare D10 metrics → route 100% → retire old adapter after a quiet week (MG2, MG4, MG5).
- The schema change adding project history: expand (new tables), migrate (backfill), verify (migration test + counts), contract (remove old columns) across two releases — no user's project blinks (MG3; §27 BC4).
- When L3's "hardcoded caps" debt (D0's TD-002 example) is paid down, the move to runtime config is a planned migration with a rollback env var — not a hotfix adventure (MG6, MG2).

## 29. Anti-patterns (what we never do)

### Why it exists

Principles say what we do; anti-patterns say what we refuse — the failure modes that kill projects like ours, named in advance so they're recognized when they arrive wearing good intentions. Each entry states the refusal and the principle it protects. Violating one knowingly requires the same written justification as any principle violation (§2).

| # | Anti-pattern | The refusal, and why |
|---|---|---|
| AP1 | **Microservices / Kubernetes at our scale** | We never split into network-separated services for a two-person MVP. Modularity (§9) gives the boundaries; process separation would add distributed-systems failure modes with zero users to justify them. (Protects §5, §15 SC5.) |
| AP2 | **Premature optimization** | We never optimize without a measurement showing the need (CP4). Unmeasured optimization is complexity purchased blind. (Protects §5, §6 PF4.) |
| AP3 | **Speculative generality** | We never build for imagined futures — plugin frameworks, template engines, multi-tenant machinery — before the Brief's roadmap demands them. Replaceability (§10), not speculation, carries the future. (Protects §5 S2.) |
| AP4 | **Resume-driven / hype-driven technology** | We never adopt technology because it's exciting, new, or impressive. §25's gates and TS5 decide; excitement is not a criterion. (Protects §25.) |
| AP5 | **Vendor lock-in on critical paths** | We never let a proprietary API onto a critical path without a signed ADR accepting the exit cost. (Protects §8 V4.) |
| AP6 | **Silent breaking changes** | We never break a bound promise — API, URL, stored data — without SemVer signal, changelog, and deprecation path. (Protects §27 BC3.) |
| AP7 | **Undocumented shortcuts** | We never take a "temporary" shortcut without an L3 entry in the same session. Unrecorded debt is the kind that becomes permanent. (Protects §23 DC2; D0 §19.) |
| AP8 | **Secrets in code, docs, or logs** | Never. No exceptions, no "just locally." (Protects §17 SB3; D0 §32.) |
| AP9 | **User content in telemetry** | We never log, trace, or export user images, filenames, or personal content — convenience is not a reason. (Protects §7 PR4, §20 OB4.) |
| AP10 | **Coverage worship** | We never write tests to inflate a percentage. Tests exist to catch real regressions on paths that matter (§22 TE1). (Protects §22.) |
| AP11 | **Quality degradation as a cost lever** | We never quietly serve worse AI results to save quota. The Brief's rule: caps tighten, quality never degrades. (Protects Brief §7; §16.) |
| AP12 | **Dev-machine performance claims** | We never accept "fast on my machine" as evidence. Reference devices and throttled networks or it didn't happen. (Protects §6 PF3; D0 §31.) |
| AP13 | **Big-bang rewrites** | We never rewrite whole subsystems in one unreviewable leap when expand-and-contract can stage it. (Protects §28 MG2.) |
| AP14 | **Unowned risks and decisions** | We never leave a risk without an owner or a decision without a decider — unowned items are invisible until they detonate. (Protects §24 DP2; D0 §20 R20.2.) |
| AP15 | **Pretending certainty** | We never present assumptions as facts, estimates as measurements, or partial mitigations as full ones — to the founder, in docs, or to users. (Protects D0 §35–36; §19 EH4.) |

## 30. Engineering checklist

### Why it exists

Principles that live only in prose get skipped under deadline pressure. This checklist compresses L1 into the questions asked at every design review and every significant piece of implementation work — the working interface to this document. It complements D0 §15 (which reviews *documents*); this list reviews *engineering work*.

**Before designing or building anything significant, verify:**

- [ ] **Traceable:** Does this serve a Brief need or an approved design? If neither, why does it exist? (P6; §5 S2)
- [ ] **Simple enough:** Is this the simplest design that works? What did the simpler alternative fail at? (§5; §24 DP5)
- [ ] **Performance-budgeted:** What does this cost in bytes/latency against D5? Measured where, on what profile? (§6)
- [ ] **Privacy-clean:** What data does this touch, where does it flow, when is it deleted, does telemetry stay clean? (§7; §20 OB4)
- [ ] **Cost-known:** What quota does this burn? Is the burn math done? Can it silently create a bill? (§16 CO1, CO7)
- [ ] **Replaceable:** If this involves a vendor or subsystem seam, is the interface ours and the exit path written? (§8, §10)
- [ ] **Contract-first:** If this crosses the API or a module boundary, does the contract exist before the implementation? (§11)
- [ ] **Failure-designed:** What happens when this fails? Is the user's work safe? Is the error honest and helpful? (§14, §19)
- [ ] **Secure at the boundary:** Is input validated, access least-privilege, and nothing secret in code or logs? (§17)
- [ ] **Observable:** How will we know this works in production — which metric, which alert? (§20)
- [ ] **Tested where it counts:** Which net catches this regressing — unit, contract, benchmark, or e2e? What's honestly untested? (§22)
- [ ] **Recorded:** ADR, L2 line, L3 entry, or L4 risk — is the paper trail written in this session? (§23 DC2; §24)
- [ ] **Accessible:** If it has UI — keyboard path, contrast, focus, states? (§13)
- [ ] **Anti-pattern-free:** Does this smell like anything in §29?

> **Note:** Not every box bites on every task — a pure refactor has no privacy angle; a worker change has no a11y angle. The discipline is *asking* each question, not manufacturing answers where none apply. "N/A because…" is a valid answer; silence is not.

## 31. Definition of Done

### Why it exists

"Done" is the most dangerous word in software — it hides unfinished work, untested paths, and unrecorded decisions. D0 §41 defines Done for *documents*; this section defines Done for *engineering work* (designs, features, fixes, migrations). During the build phase, D12's milestone process will apply this definition; it binds from the first line of production code.

**Engineering work is Done when:**

1. **It works** — the acceptance criteria from its design/spec are demonstrably met, on the reference profiles where user-facing (§6 PF3), not just on a dev machine.
2. **It's tested** — the nets that would catch its regression exist and pass (§22); failure paths included where they're part of the work (TE3).
3. **It's within budget** — performance budgets pass in CI (§6 PF1); no unapproved quota or cost impact (§16 CO7).
4. **It's clean** — boundary validation, least privilege, no secrets, telemetry privacy-clean (§17, §20 OB4).
5. **It's observable** — the metrics/events that tell us it works in production are emitting (§20 OB2).
6. **It's recorded** — decisions in L2/ADRs, shortcuts in L3, new risks in L4, all in the same unit of work (§23 DC2; §29 AP7).
7. **It's documented** — governing documents updated where behavior changed (§23 DC3); code readable per §21.
8. **It's reviewed** — the §30 checklist was actually run, and anything user-facing passed D13's relevant checks (§13 AC3).

> **Warning:** Partial completions are named, not blurred. "Done except the failure-path tests" is *not Done* — it is in-progress work with a known gap, and the gap is written down (§22 TE6, L3). This mirrors D0's no-partial-approval rule: honesty about state is the foundation everything else stands on.

## 32. Examples

### Why it exists

Principles prove themselves in collisions — when two of them point in opposite directions and a real decision must pick. These three worked examples show the L1 machinery (especially §4's tie-breakers and §24's decision principles) resolving realistic EditFree conflicts. They are illustrative models of *reasoning style*, exactly as D0 §44–48's examples model document style.

### Example 1 — Simplicity vs. replaceability: the AI provider abstraction

**The collision.** §5 says build the simplest thing: call the cutout provider's API directly. §10 says every provider sits behind an interface we own. The abstraction is extra code for a product with zero users — is it speculative generality (AP3)?

**The resolution.** §4's hierarchy: the Brief's promises win first. The $0 constraint (Brief §8) makes provider mobility *existential*, not speculative — free tiers change and die (§8), and the fallback chain is how the hero feature survives (§14 RE2). AP3 prohibits building for *imagined* futures; provider churn is a *documented, expected* one (L4's R-001). The abstraction stays — but §5 still governs its *size*: a thin adapter interface (RC4), not a plugin framework.

**The lesson.** Simplicity lost the "whether," but won the "how much." Both principles shaped the outcome; the record names the winner and why (DP4).

### Example 2 — Performance vs. features: the template gallery temptation

**The collision.** Competitor research (D15) will show every rival offers template galleries. Templates would add creator value and serve the suite vision (Brief §13). But a gallery — thumbnails, fonts, layout data — would cost real bundle bytes and load time against D5's budget (§6 PF2), and real build weeks against the MVP scope (Brief §6 excludes templates).

**The resolution.** Three independent gates all say no: the Brief's MVP scope excludes it (P6 — traceability fails); the D5 budget can't absorb it (§6 PF1 — budgets outrank features); and AP3 warns against building suite machinery early (§9 MA4 — the suite is served by *boundaries*, not early features). The decision: no templates in MVP; D7's module boundaries keep the editing engine template-ready (MA4), so the suite phase adds them as a module, not a rewrite.

**The lesson.** "Competitors have it" is not a criterion (D15's anti-copy list exists for exactly this). The Brief's scope plus the performance budget make the call mechanical — that's what having a constitution is *for*.

### Example 3 — Privacy vs. product value: the retention feature that wanted more data

**The collision.** Retention is the success metric (Brief §12). A tempting retention feature: "your edits this month" recaps, personalized re-engagement, style memory — all requiring us to keep user content and behavioral detail far beyond the 7-day window. §7 (privacy is a product feature) collides head-on with the metric we optimize for.

**The resolution.** §4's hierarchy again: *both* colliding values are Brief promises — but privacy is a *promise to users* (Brief §10: process-and-delete, 7-day history), while retention is a *goal for us*. Promises outrank goals. The privacy-compatible alternative: retention features built on what the 7-day window and content-free telemetry legitimately support (streak counts, edit-count stats, "3 projects expiring soon" nudges — §20 OB6's events, no content retained). If evidence someday shows content-based retention features are decisive, the path is a *founder-approved Brief amendment* with explicit user consent design — never a quiet architecture drift (DP6, D0 §21).

**The lesson.** The hierarchy prevents the slow erosion where "just this one feature" quietly dissolves a founding promise. Changing a promise is allowed — silently outgrowing it is not.

## 33. References to D0

L1 leans on D0 constantly; this section maps the load-bearing connections so every citation above resolves.

| L1 usage | D0 authority |
|---|---|
| Principle violations must be named and justified in writing (§2) | D0 §37 trade-off rules; §16-§18 decision records |
| Reversibility drives decision weight (§4, §24 DP1) | D0 §4 P7; §16 ADR rules; §18 threshold test |
| Evidence standards for all claims (§6, §18, §25) | D0 §31 performance rules; §35 evidence tiers; §36 assumptions |
| Exit paths mandatory in vendor ADRs (§8 V3, §25 TS3) | D0 §17 ADR template (Consequences: exit path) |
| Trade-offs mandatory everywhere (every section's Trade-offs block) | D0 §37; §15 checklist C4 |
| Shortcuts recorded in the moment (§23 DC2, §29 AP7) | D0 §19 R19.1–R19.2 |
| Risks owned and promoted to L4 (§29 AP14) | D0 §20 R20.2, R20.4 |
| Secrets and telemetry hygiene (§17 SB3, §20 OB4) | D0 §32 SD1; §33 AD-rules |
| Documentation lifecycle for this document itself | D0 §5–6, §11–12, §21 |
| Done means no placeholders, no partial states (§31) | D0 §40–41 |

**Precedence reminder (§3):** documentation mechanics → D0 wins; engineering judgment → L1 wins; product intent → the Product Brief outranks both.

## 34. Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 0.1.0 | Draft — awaiting founder approval | — | 2026-07-19 | Initial complete draft of L1 submitted for founder review (Gate 0, alongside D0) |

## 35. Changelog

- **v0.1.0 (2026-07-19)** — Initial complete draft of L1, the engineering constitution of EditFree. Establishes the nine founder-set core principles with conflict-resolution hierarchy; elaborates each into practical rules across simplicity, performance, privacy, vendor independence, modularity, replaceability, API-first design, progressive enhancement, accessibility, reliability, scalability, cost awareness, security, AI integration, error handling, observability, maintainability, testing, documentation, and decision-making; defines technology selection gates, open-standards preference, backward-compatibility and migration strategy; names fifteen anti-patterns; provides the engineering checklist, Definition of Done, three worked conflict-resolution examples, and the D0 reference map. Written under D0's standards; awaiting founder approval to complete Gate 0.

## Maintenance

L1 is a living document (D0 §6). Principles are added, amended, or retired only with founder approval via D0 §21 change management; every ADR and design review cites the principles it leans on, which keeps L1 in active use rather than wall art. Reviewed for relevance at every gate and every build milestone.

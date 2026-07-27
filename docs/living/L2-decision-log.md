# L2 — Decision Log

> The permanent historical record of the architectural decisions that define EditFree. L2 records what was decided, why it was decided, what alternatives were rejected, what trade-offs were accepted, and which constitutional documents own the decision.

| Field | Value |
|---|---|
| **Document ID** | L2 |
| **Title** | Decision Log |
| **Type** | Living |
| **Status** | Approved |
| **Version** | 1.0.0 |
| **Phase** | 0 — Governance |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [01 Product Brief](../01-product-brief.md) · [02 Architecture Plan](../02-architecture-plan.md) · [D0 Documentation Standards](../architecture/D0-documentation-standards.md) · [L1 Engineering Principles](L1-engineering-principles.md) |
| **Downstream** | D1-D17, ADR set, L3, L4 |
| **Last updated** | 2026-07-27 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Decision Philosophy](#2-decision-philosophy)
3. [Decision Lifecycle](#3-decision-lifecycle)
4. [Decision Classification](#4-decision-classification)
5. [Decision Status Model](#5-decision-status-model)
6. [Decision Record Template](#6-decision-record-template)
7. [Decision Categories](#7-decision-categories)
8. [Master Decision Register](#8-master-decision-register)
9. [Architectural Decisions](#9-architectural-decisions)
10. [AI Decisions](#10-ai-decisions)
11. [UI Decisions](#11-ui-decisions)
12. [Performance Decisions](#12-performance-decisions)
13. [Privacy Decisions](#13-privacy-decisions)
14. [State Decisions](#14-state-decisions)
15. [DevOps Decisions](#15-devops-decisions)
16. [Asset Decisions](#16-asset-decisions)
17. [Governance Decisions](#17-governance-decisions)
18. [Decision Relationships](#18-decision-relationships)
19. [Decision Review Process](#19-decision-review-process)
20. [Decision Deprecation](#20-decision-deprecation)
21. [Decision History](#21-decision-history)
22. [Future Decision Rules](#22-future-decision-rules)
23. [Document Control](#23-document-control)

## 1. Purpose

L2 is EditFree's chronological memory for decisions. It exists so that the team never has to reconstruct why a choice was made from scattered chat logs, half-remembered meetings, or code archaeology. Every meaningful decision is recorded here, and hard-to-reverse decisions also appear as an ADR pointer.

L2 does not replace D0-D17. It records them. The constitutional documents define the rules; the Decision Log records how those rules were applied in real decisions.

**L2 answers four questions for every important decision:**

- What was decided?
- Why was it decided?
- What alternatives were rejected?
- Which constitutional document owns it?

> **Why this matters:** A project can survive missing code comments. It cannot survive missing reasons.

## 2. Decision Philosophy

L2 follows a small set of decision principles so the record stays useful instead of becoming a diary.

| ID | Principle | Meaning | Why it matters |
|---|---|---|---|
| DP-01 | Record decisions, not narration | Log the actual choice and its rationale, not the surrounding story | Keeps the log short and searchable |
| DP-02 | Record at the moment of choice | Capture the decision when it is made, not after memory has drifted | Prevents retroactive rationalization |
| DP-03 | Preserve rejected alternatives | Always keep the options that lost | Makes future review honest |
| DP-04 | Preserve the trade-off | Say what was accepted or given up | Stops the log from becoming propaganda |
| DP-05 | Tie every decision to its owner | Each entry names the constitutional document that governs it | Keeps authority clear |
| DP-06 | Prefer one canonical record | ADRs for hard decisions, L2 entries for the rest | Avoids duplicate truth |
| DP-07 | Make reversibility visible | The record should show whether a decision is cheap or expensive to undo | Guides future change control |
| DP-08 | Use the log as history, not policy | L2 records decisions but does not create new engineering rules | Prevents scope creep |

## 3. Decision Lifecycle

Every decision passes through a simple lifecycle. The goal is not bureaucracy; the goal is to keep the record aligned with reality.

```mermaid
stateDiagram-v2
    [*] --> Proposed: question or need appears
    Proposed --> Evaluating: options are gathered
    Evaluating --> Recorded: decision is made and logged
    Recorded --> Active: decision is in effect
    Active --> Superseded: later decision replaces it
    Active --> Deprecated: decision is no longer used but remains historical
    Superseded --> Archived: old record retained for history
    Deprecated --> Archived: old record retained for history
    Archived --> [*]
```

| ID | Lifecycle step | What happens | Owner | Output |
|---|---|---|---|---|
| DL-01 | Proposed | A decision need is identified | Claude or Founder | Decision candidate |
| DL-02 | Evaluating | Options, constraints, and trade-offs are gathered | Claude | Decision note or ADR draft |
| DL-03 | Recorded | The decision is written into L2 | Claude | L2 entry |
| DL-04 | Active | The decision governs downstream work | Founder-approved architecture | Canonical instruction |
| DL-05 | Superseded | A newer decision replaces the old one | Founder-approved update | New entry plus pointer |
| DL-06 | Deprecated | The decision is no longer used, but history is preserved | Founder-approved update | Historical entry |
| DL-07 | Archived | The record remains for reference only | L2 maintenance | Stable history |

## 4. Decision Classification

L2 classifies decisions so the team can choose the right record type and the right review depth.

| ID | Classification | Meaning | Typical record type | Owns which document? |
|---|---|---|---|---|
| DC-01 | Architectural | Cross-cutting system shape decisions | ADR + L2 pointer | D1, D2, D3, D4, D6, D7, D8, D9, D10, D11, D13, D16, D17 |
| DC-02 | AI | Model, provider, prompt, or job-semantics decisions | ADR + L2 pointer | D3, D14, D16 |
| DC-03 | UI | Interaction, layout, and rendering decisions | L2 entry or ADR | D7, D8, D13 |
| DC-04 | Performance | Budgets, thresholds, and measurement rules | ADR or L2 entry | D5, D7, D10, D11, D16 |
| DC-05 | Privacy | Storage, deletion, retention, and logging limits | ADR + L2 pointer | D4, D10, D16, D17 |
| DC-06 | State | Ownership, persistence, and recovery decisions | ADR or L2 entry | D7, D9 |
| DC-07 | DevOps | Build, release, environment, and versioning decisions | ADR or L2 entry | D11, D16 |
| DC-08 | Asset | Storage, versioning, caching, and provenance decisions | ADR or L2 entry | D17, D4, D5, D10 |
| DC-09 | Governance | Approval, review, and lifecycle control decisions | L2 policy entry | D0, L1, L2, L3, L4 |

## 5. Decision Status Model

Decision status in L2 tracks whether the decision still governs current work.

| ID | Status | Meaning | Can downstream work rely on it? |
|---|---|---|---|
| DS-01 | Active | The decision currently governs the system | Yes |
| DS-02 | Superseded | A newer decision replaced it | Only for historical context |
| DS-03 | Reversed | The decision was explicitly undone | No, except as history |
| DS-04 | Deprecated | The decision is no longer recommended, but not formally replaced | No, except as history |
| DS-05 | Rejected | An option considered and formally declined | No |
| DS-06 | Proposed | A decision candidate, not yet adopted | No |

**Status rules.**

- A decision starts as Proposed or Recorded only if it is already made.
- Once Active, a decision remains Active until a new decision changes it.
- A decision can be Superseded only by another decision that clearly names the replacement.
- Reversed and Deprecated entries stay in the log forever.

## 6. Decision Record Template

Every L2 entry uses the same shape. Hard decisions also point to an ADR.

| Field | Required content |
|---|---|
| Decision ID | DP-, DC-, DS-, DR-, CAT-, or ADR- prefixed identifier |
| Date | ISO 8601 date |
| Decision | One sentence stating what was decided |
| Category | One of the CAT-* categories |
| Status | One of the DS-* statuses |
| Owning constitutional document | The document that owns the decision |
| Reason | Why this choice won |
| Alternatives considered | What lost and why |
| Trade-offs accepted | What was given up |
| Consequences | What gets easier and what gets harder |
| Evidence | Measurement, analysis, or explicit assumption |
| Related records | ADR link, L3/L4 link, or related L2 entries |

### Canonical entry shape

| Date | Decision ID | Decision | Owning constitutional document | Reason | Alternatives considered | Trade-offs accepted | Status |
|---|---|---|---|---|---|---|---|
| 2026-07-27 | ADR-0001 | Web app first | D1 System Architecture | Lowest-friction access for creators and the best fit for lightweight delivery | Desktop app first; native app first | Browser constraints; network dependence | Active |

## 7. Decision Categories

L2 uses categories so similar decisions stay grouped across time.

| ID | Category | Scope | Typical owning documents |
|---|---|---|---|
| CAT-01 | Architecture | System shape, module boundaries, seams, and vendor abstraction | D1, D2, D6, D7, D8, D9 |
| CAT-02 | AI | Model selection, pipeline behavior, prompts, and AI job semantics | D3, D14, D16 |
| CAT-03 | UI | Layout, interaction, rendering, and client experience | D7, D8, D13 |
| CAT-04 | Performance | Budgets, thresholds, measurement, and optimization policy | D5, D7, D10, D11, D16 |
| CAT-05 | Privacy | Retention, deletion, logging limits, and user-content handling | D4, D10, D17 |
| CAT-06 | State | Persistence, recovery, ownership, and sync boundaries | D7, D9 |
| CAT-07 | DevOps | Release flow, versioning, environments, and gating | D11, D16 |
| CAT-08 | Asset | Storage, versioning, naming, caching, optimization, and provenance | D17, D4, D5 |
| CAT-09 | Governance | Approval, review, deprecation, and document control | D0, L1, L2, L3, L4 |

## 8. Master Decision Register

This register is the index of the project's major decisions. Smaller local decisions are still logged in L2, but these are the canonical architectural ones that define EditFree.

| ADR / ID | Decision | CAT | Status | Owning constitutional document | Alternatives rejected | Trade-offs accepted |
|---|---|---|---|---|---|---|
| ADR-0001 | Web app first | CAT-01 | Active | D1 System Architecture | Desktop app first; mobile app first | Browser limits; network dependence |
| ADR-0002 | Fastest and lightest is the product identity | CAT-04 | Active | Product Brief and D5 Performance Budget | Feature-heavy positioning; professional-suite positioning | Narrower feature set; stricter byte budgets |
| ADR-0003 | AI cutout and object removal is the hero use case | CAT-02 | Active | Product Brief and D3 AI Pipeline | Text-first editing; template-first editing | Heavy AI focus; compute cost |
| ADR-0004 | Modular monolith with replaceable subsystems | CAT-01 | Active | D1 System Architecture and L1 Engineering Principles | Microservices from day one; single tangled app | Internal module discipline and adapter cost |
| ADR-0005 | Thin client, cloud muscle | CAT-01 | Active | D1 System Architecture and D7 Client Architecture | Full client-side AI; full server-rendered editing | Network dependence; client complexity kept low |
| ADR-0006 | Async jobs for slow operations | CAT-01 | Active | D3 AI Pipeline and D6 API Design | Blocking request/response inference | Job states, retries, and queue machinery |
| ADR-0007 | Every external dependency sits behind a seam | CAT-01 | Active | D1 System Architecture and D2 Tech Stack | Direct vendor SDK calls in product code | Adapter maintenance cost |
| ADR-0008 | Boundaries enforce promises | CAT-01 | Active | D1, D4, D6, D8, D9 | Scattered validation and policy checks | Stronger boundary code; more discipline |
| ADR-0009 | TypeScript end-to-end | CAT-01 | Active | D2 Tech Stack | Mixed-language stack | TypeScript-only discipline |
| ADR-0010 | Preact + Vite for the client | CAT-03 | Active | D2 Tech Stack and D7 Client Architecture | Heavier client frameworks | Smaller ecosystem surface |
| ADR-0011 | Node.js + Hono for the backend | CAT-01 | Active | D2 Tech Stack and D6 API Design | Larger framework stack | Some framework ergonomics given up |
| ADR-0012 | PostgreSQL is the primary relational store | CAT-01 | Active | D2 Tech Stack and D4 Data Privacy | Document DB; separate specialty DBs | Relational rigidity; operational simplicity |
| ADR-0013 | S3-compatible object storage for asset bytes | CAT-08 | Active | D2 Tech Stack and D17 Asset Strategy | Store bytes in the database; custom blob store | External object-store dependence |
| ADR-0014 | Postgres-backed queue for async work | CAT-01 | Active | D2 Tech Stack and D3 AI Pipeline | Dedicated queue product from day one | Simpler operations; less throughput headroom |
| ADR-0015 | AI provider abstraction is mandatory | CAT-02 | Active | D3 AI Pipeline and D2 Tech Stack | Hard-wiring one provider | Adapter maintenance; easier provider swap |
| ADR-0016 | User content is never used to train models | CAT-05 | Active | Product Brief, D3, and D4 | Opt-in training; provider-side reuse | Lower model leverage; stronger trust |
| ADR-0017 | Provider-side retention that violates privacy is disqualifying | CAT-05 | Active | D3 AI Pipeline and D4 Data Privacy | Trusting provider defaults | Smaller provider pool |
| ADR-0018 | Basic edits run locally in the browser | CAT-03 | Active | Product Brief, D7, and D13 | Server-only editing | Client complexity; lower latency |
| ADR-0019 | Export stays local for MVP with server fallback | CAT-03 | Active | D1 System Architecture and D7 Client Architecture | Always server-render export | More client responsibility |
| ADR-0020 | Share prompt replaces watermark | CAT-03 | Active | Product Brief, D13 Design System, D17 Asset Strategy | Watermark-first growth loop | Weaker viral loop; preserve creator trust |
| ADR-0021 | D5 performance budgets are hard gates | CAT-04 | Active | D5 Performance Budgets and D11 DevOps | Soft guidance only | Slower shipping when budgets fail |
| ADR-0022 | Measure before optimizing | CAT-04 | Active | L1 Engineering Principles and D5 | Opinion-driven optimization | Extra measurement work |
| ADR-0023 | India low-end reference profiles are the baseline | CAT-04 | Active | Product Brief and D5 | Developer-machine profiling | More realistic but harder measurements |
| ADR-0024 | Process and delete with a signed-in 7-day history exception | CAT-05 | Active | Product Brief and D4 Data Privacy | Permanent library; delete-only model | Bounded retention; less convenience |
| ADR-0025 | Anonymous uploads expire within hours | CAT-05 | Active | Product Brief and D4 Data Privacy | Longer anonymous retention | More lifecycle work |
| ADR-0026 | No image data in logs or telemetry | CAT-05 | Active | D4 Data Privacy and D10 Observability | Rich content logging for debugging | Harder debugging; stronger privacy |
| ADR-0027 | Client owns session state and recovery | CAT-06 | Active | D7 Client Architecture and D9 State Data Flow | Server-owned draft state | More local state management |
| ADR-0028 | State ownership is single-writer by design | CAT-06 | Active | D9 State Data Flow | Shared mutable state across modules | Strict ownership boundaries |
| ADR-0029 | AI cap enforcement is server-side and configurable | CAT-06 | Active | Product Brief, D8 Auth and Limits, D11 DevOps | Client-side caps; hard-coded caps | More server control; config discipline |
| ADR-0030 | CI/CD gates on docs, tests, and budgets | CAT-07 | Active | D11 DevOps and D16 Verification | Manual release discipline | More pipeline work |
| ADR-0031 | Document versioning is separate from product release versioning | CAT-07 | Active | D0 Documentation Standards and D11 | One shared version scheme | Slightly more bookkeeping |
| ADR-0032 | Cost telemetry begins on day one | CAT-07 | Active | D10 Observability and D11 DevOps | Add cost telemetry later | Earlier instrumentation work |
| ADR-0033 | Asset classes are separated by lifecycle and purpose | CAT-08 | Active | D17 Asset Management Strategy | One generic asset bucket | More asset taxonomy discipline |
| ADR-0034 | Asset versions are explicit and non-reused | CAT-08 | Active | D17 Asset Management Strategy and D4 | Mutating assets in place | More version metadata |
| ADR-0035 | Cache is subordinate to canonical truth | CAT-08 | Active | D17 Asset Management Strategy and D7 | Cache as alternate truth | Strong invalidation discipline |
| ADR-0036 | Provenance travels with the asset | CAT-08 | Active | D17 Asset Management Strategy and D15 Competitor Research | Untracked asset reuse | More metadata overhead |
| ADR-0037 | D0 governs document mechanics and D0 wins on documentation conflicts | CAT-09 | Active | D0 Documentation Standards | Ad hoc doc conventions | More structured writing |
| ADR-0038 | L1 is the technical constitution | CAT-09 | Active | L1 Engineering Principles | Local team conventions only | Principle-driven review overhead |
| ADR-0039 | One canonical record per decision | CAT-09 | Active | D0 Documentation Standards and L2 | Duplicate records across docs | Cleaner source of truth |
| ADR-0040 | ADRs are used for hard-to-reverse decisions; L2 records the rest | CAT-09 | Active | D0 Documentation Standards and L2 | ADRs for everything | Lower process load for simple choices |
| ADR-0041 | Living documents are reviewed at every gate and build milestone | CAT-09 | Active | D0 Documentation Standards, L3, and L4 | Periodic annual reviews only | More review cadence |
| ADR-0042 | India-first launch remains the market entry assumption | CAT-01 | Active | Product Brief and D15 Competitor Research | Global-first launch | Narrower launch focus |
| ADR-0043 | No watermark, ever | CAT-03 | Active | Product Brief and D13 Design System | Watermark as growth lever | Weaker direct virality |

## 9. Architectural Decisions

This section records the broad architecture choices that define the system shape. Each decision names its owning constitutional document and the trade-offs accepted.

| ADR ID | Decision | Owning constitutional document | Why | Rejected alternatives | Trade-offs accepted |
|---|---|---|---|---|---|
| ADR-0001 | Web app first | D1 System Architecture | Fastest access, lowest install friction, best fit for lightweight delivery | Desktop app first; native app first | Browser limits and network dependence |
| ADR-0004 | Modular monolith with replaceable subsystems | D1 System Architecture, L1 Engineering Principles | Keeps modularity without distributed-system overhead | Microservices from day one | Adapter discipline and a single deployable |
| ADR-0005 | Thin client, cloud muscle | D1 System Architecture, D7 Client Architecture | Moves AI-class work to the cloud while keeping the shell light | Full local AI; server-only rendering | More network dependence |
| ADR-0006 | Async jobs for slow operations | D3 AI Pipeline, D6 API Design | Prevents slow inference from freezing the UI or request thread | Blocking inference calls | Job state machinery and retries |
| ADR-0007 | Every external dependency sits behind a seam | D2 Tech Stack, D1 System Architecture | Enables provider swapping and protects the core from vendor churn | Direct vendor SDK calls in product code | Adapter maintenance |
| ADR-0008 | Boundaries enforce promises | D4 Data Privacy, D6 API Design, D8 Auth and Limits, D9 State Data Flow | Validation, auth, limits, and privacy rules are only trustworthy at seams | Scattered checks in interiors | Stronger boundary code |
| ADR-0012 | PostgreSQL is the primary relational store | D2 Tech Stack, D4 Data Privacy | One reliable relational source for metadata, state, and governance | Document DB; multiple databases | Less schema freedom |
| ADR-0013 | S3-compatible object storage for asset bytes | D2 Tech Stack, D17 Asset Management Strategy | Best fit for large binary assets and lifecycle-driven storage | Store bytes in SQL | External object-store dependency |
| ADR-0014 | Postgres-backed queue for async work | D2 Tech Stack, D3 AI Pipeline | Free-tier-friendly queueing with fewer moving parts | Dedicated queue service | Less scale headroom early |

## 10. AI Decisions

AI decisions are owned by the AI pipeline and its governance docs. They determine how EditFree generates results, handles provider diversity, and preserves privacy.

| ADR ID | Decision | Owning constitutional document | Why | Rejected alternatives | Trade-offs accepted |
|---|---|---|---|---|---|
| ADR-0003 | AI cutout and object removal is the hero use case | Product Brief and D3 AI Pipeline | It is the strongest launch promise for creators | Text-first or template-first launch | Heavy AI dependency |
| ADR-0015 | AI provider abstraction is mandatory | D3 AI Pipeline and D2 Tech Stack | Keeps free-tier economics survivable and vendors swappable | One hard-wired provider | Adapter maintenance |
| ADR-0016 | User content is never used to train models | Product Brief, D3 AI Pipeline, D4 Data Privacy | Privacy promise must be mechanically true | Training on opt-in or default reuse | Less model leverage |
| ADR-0017 | Provider-side retention that violates privacy is disqualifying | D3 AI Pipeline and D4 Data Privacy | Keeps the privacy promise consistent across vendors | Trusting provider defaults | Smaller provider pool |
| ADR-0014 | AI jobs are asynchronous and observable | D3 AI Pipeline and D6 API Design | Slow inference must not block the editor | Synchronous requests | More state handling |
| ADR-0043 | No image content appears in AI telemetry | D4 Data Privacy and D10 Observability | Observability must stay content-free | Logging prompts or image bytes | Harder debugging |

## 11. UI Decisions

UI decisions are owned by the client architecture, the design system, and the product brief. They shape the editor's feel and the user's first impression.

| ADR ID | Decision | Owning constitutional document | Why | Rejected alternatives | Trade-offs accepted |
|---|---|---|---|---|---|
| ADR-0018 | Basic edits run locally in the browser | Product Brief, D7 Client Architecture, D13 Design System | Crop, rotate, and adjustments should feel instant and cost nothing | Server-only basic editing | More client-side logic |
| ADR-0019 | Export stays local for MVP with server fallback | D1 System Architecture and D7 Client Architecture | Avoids an extra round-trip on slow links | Always server-rendered exports | Client rendering responsibility |
| ADR-0020 | Share prompt replaces watermark | Product Brief, D13 Design System, D17 Asset Management Strategy | Protects creator trust and the no-watermark promise | Watermark as growth loop | Weaker built-in virality |
| ADR-0010 | Preact + Vite for the client | D2 Tech Stack and D7 Client Architecture | Small, fast client bundle and lean build chain | Heavier client frameworks | Smaller ecosystem surface |
| ADR-0042 | India-first launch remains the market entry assumption | Product Brief and D15 Competitor Research | Keeps UI decisions grounded in low-end device reality | Global-first launch | Narrower initial audience |

## 12. Performance Decisions

Performance decisions are owned by the budget, client, and observability documents. They define what can ship and how the team knows when the product remains fast.

| ADR ID | Decision | Owning constitutional document | Why | Rejected alternatives | Trade-offs accepted |
|---|---|---|---|---|---|
| ADR-0021 | D5 performance budgets are hard gates | D5 Performance Budgets and D11 DevOps Platform | Performance identity needs enforcement, not aspiration | Soft guidance only | Slower merges when budgets fail |
| ADR-0022 | Measure before optimizing | L1 Engineering Principles and D5 Performance Budgets | Avoids speculative optimization | Opinion-driven tuning | Extra measurement work |
| ADR-0023 | India low-end reference profiles are the baseline | Product Brief and D5 Performance Budgets | Matches the actual launch market | Developer-machine profiling | Harder measurements |
| ADR-0033 | Fonts, images, and dependencies are byte-budgeted | D5 Performance Budgets, D13 Design System, D17 Asset Management Strategy | Every byte competes with the product payload | Untaxed assets | Stronger bundle discipline |
| ADR-0032 | Cost telemetry starts on day one | D10 Observability and D11 DevOps Platform | Performance and cost must be visible early | Add cost tracking later | More instrumentation work |

## 13. Privacy Decisions

Privacy decisions are owned by the data and observability documents, with product policy from the brief. They define what EditFree can retain and what it must discard.

| ADR ID | Decision | Owning constitutional document | Why | Rejected alternatives | Trade-offs accepted |
|---|---|---|---|---|---|
| ADR-0024 | Process and delete with a signed-in 7-day history exception | Product Brief, D4 Data Privacy, D17 Asset Management Strategy | Bounded retention supports trust and re-use without building a warehouse | Permanent cloud library | Less convenience |
| ADR-0025 | Anonymous uploads expire within hours | Product Brief and D4 Data Privacy | Makes the privacy promise mechanical | Longer anonymous retention | More lifecycle work |
| ADR-0026 | No image data in logs or telemetry | D4 Data Privacy and D10 Observability | Observability must not expose content | Logging image bytes or filenames | Harder debugging |
| ADR-0016 | User content never trains AI models | Product Brief, D3 AI Pipeline, D4 Data Privacy | Trust promise and vendor policy must align | Training on user photos | Less model leverage |
| ADR-0036 | Provenance travels with the asset | D17 Asset Management Strategy and D4 Data Privacy | Lets retention, deletion, and rights stay attached | Untracked asset reuse | More metadata overhead |

## 14. State Decisions

State decisions are owned by the client and state documents. They define where truth lives during editing, recovery, and account upgrades.

| ADR ID | Decision | Owning constitutional document | Why | Rejected alternatives | Trade-offs accepted |
|---|---|---|---|---|---|
| ADR-0027 | Client owns session state and recovery | D7 Client Architecture and D9 State Data Flow | Makes editing feel instant and resilient | Server-owned drafts | More local state logic |
| ADR-0028 | State ownership is single-writer by design | D9 State Data Flow | Prevents hidden coupling and racing updates | Shared mutable state across modules | Stricter ownership rules |
| ADR-0029 | AI cap enforcement is server-side and configurable | Product Brief, D8 Auth and Limits, D11 DevOps Platform | Caps are part of the business model and must be trustworthy | Client-side caps | More server control |
| ADR-0008 | Boundaries enforce promises | D4, D6, D8, D9 | State rules belong at seams, not in random callers | Ad hoc checks inside features | Stronger validation discipline |

## 15. DevOps Decisions

DevOps decisions are owned by release, observability, and verification docs. They define how the team ships without losing control of quality or cost.

| ADR ID | Decision | Owning constitutional document | Why | Rejected alternatives | Trade-offs accepted |
|---|---|---|---|---|---|
| ADR-0030 | CI/CD gates on docs, tests, and budgets | D11 DevOps Platform and D16 Verification | Ship controls must be automatic and repeatable | Manual release discipline | More pipeline complexity |
| ADR-0031 | Document versioning is separate from product release versioning | D0 Documentation Standards and D11 DevOps Platform | Keeps docs and shipped software from sharing the same lifecycle | One shared version scheme | More bookkeeping |
| ADR-0032 | Cost telemetry starts on day one | D10 Observability and D11 DevOps Platform | Free-tier economics require early visibility | Post-launch cost instrumentation | More setup work |
| ADR-0041 | Living documents are reviewed at every gate and build milestone | D0 Documentation Standards, L3, and L4 | Keeps living records current as the project moves | Annual or ad hoc review only | More review cadence |

## 16. Asset Decisions

Asset decisions are owned by the asset strategy and data/privacy docs. They determine how non-code assets are stored, named, versioned, cached, optimized, and retired.

| ADR ID | Decision | Owning constitutional document | Why | Rejected alternatives | Trade-offs accepted |
|---|---|---|---|---|---|
| ADR-0033 | Asset classes are separated by lifecycle and purpose | D17 Asset Management Strategy | Prevents one generic bucket from hiding policy differences | One universal asset store | More taxonomy discipline |
| ADR-0034 | Asset versions are explicit and non-reused | D17 Asset Management Strategy and D4 Data Privacy | Keeps identity stable across changes | Mutating assets in place | More version metadata |
| ADR-0035 | Cache is subordinate to canonical truth | D17 Asset Management Strategy and D7 Client Architecture | Cached bytes must never become alternate truth | Cache as primary reference | Strict invalidation logic |
| ADR-0036 | Provenance travels with the asset | D17 Asset Management Strategy and D15 Competitor Research | Rights and origin are part of the asset contract | Untracked asset reuse | More metadata overhead |
| ADR-0013 | S3-compatible object storage for asset bytes | D2 Tech Stack and D17 Asset Management Strategy | Best fit for binary assets and lifecycle control | Storing blobs in SQL | External object-store dependence |

## 17. Governance Decisions

Governance decisions are owned by the documentation constitution and the engineering constitution. They govern how the project records, reviews, and amends its own decisions.

| ADR ID | Decision | Owning constitutional document | Why | Rejected alternatives | Trade-offs accepted |
|---|---|---|---|---|---|
| ADR-0037 | D0 governs document mechanics and wins documentation conflicts | D0 Documentation Standards | The documentation system needs a single authority | Ad hoc document rules | More formal structure |
| ADR-0038 | L1 is the technical constitution | L1 Engineering Principles | Engineering judgment needs a stable source of truth | Unwritten team norms | Principle-driven review overhead |
| ADR-0039 | One canonical record per decision | D0 Documentation Standards and L2 | Duplicate truth leads to confusion | Multiple parallel records | More discipline |
| ADR-0040 | ADRs for hard-to-reverse decisions, L2 for the rest | D0 Documentation Standards and L2 | Keeps process right-sized for a two-person team | ADRs for everything | More process on complex choices |
| DP-01 | Decision history is append-only | L2 Decision Log | History should not be rewritten silently | Editing old decisions in place | Permanence over convenience |

## 18. Decision Relationships

Decisions are not isolated. Some depend on others, some constrain them, and some supersede them.

| Relation ID | Relation type | Meaning | Example |
|---|---|---|---|
| DR-01 | Dependency | One decision requires another to be true first | D5 budgets depend on D1 system shape |
| DR-02 | Constraint | One decision limits the shape of another | D4 deletion rules constrain D17 asset retention |
| DR-03 | Inheritance | A later decision inherits the assumptions of an earlier one | D7 client behavior inherits D1 thin-client shape |
| DR-04 | Supersession | A newer decision replaces an older one | D11 versioning rules supersede earlier release habits |
| DR-05 | Cross-cutting | A decision touches multiple constitutional docs | Privacy rules span D3, D4, D10, and D17 |
| DR-06 | Exception | A narrow exception is explicitly allowed | Signed-in 7-day history is an exception to process-and-delete |

```mermaid
graph LR
    PB[Product Brief] --> D1[D1 System Architecture]
    PB --> D4[D4 Data Privacy]
    PB --> D5[D5 Performance Budgets]
    PB --> D17[D17 Asset Strategy]
    D0[D0 Documentation Standards] --> L2[L2 Decision Log]
    L1[L1 Engineering Principles] --> D1
    D1 --> D7[D7 Client Architecture]
    D1 --> D3[D3 AI Pipeline]
    D4 --> D17
    D5 --> D17
    D7 --> D17
    D10[D10 Observability] --> D11[D11 DevOps Platform]
```

## 19. Decision Review Process

L2 is updated during decision making, not after the fact. The review process keeps the log honest and usable.

| ID | Step | What happens | Owner | Output |
|---|---|---|---|---|
| DR-01 | Identify | A decision need is recognized | Claude or Founder | Candidate decision |
| DR-02 | Frame | The alternatives, constraints, and risks are written down | Claude | Review packet |
| DR-03 | Decide | A choice is made | Founder | Final decision |
| DR-04 | Record | The decision is written into L2 with its owning document | Claude | L2 entry |
| DR-05 | Link | ADRs and related docs are cross-referenced | Claude | Traceable record |
| DR-06 | Review | The entry is checked during the next gate or milestone | Founder | Status remains accurate |

**Review rules.**

- Every meaningful decision gets recorded at the moment it is made.
- Hard-to-reverse decisions get an ADR and a log pointer.
- If a decision cannot be linked to a constitutional document, it is not ready.
- Review is about clarity and traceability, not volume.

## 20. Decision Deprecation

Deprecation is how L2 keeps history without pretending old decisions still govern the system.

| State change | When it is used | What must be written |
|---|---|---|
| Active -> Superseded | A new decision replaces an older one | Replacement decision ID and reason |
| Active -> Reversed | The decision is explicitly undone | Why it was wrong or no longer needed |
| Active -> Deprecated | The decision is no longer recommended but not formally replaced | Why it should not be reused |
| Superseded -> Archived | Historical record is retained only | Replacement pointer remains |
| Deprecated -> Archived | Historical record is retained only | Deprecation reason remains |

**Deprecation rules.**

- The old decision remains visible forever.
- A replaced decision never loses its owning constitutional document.
- A deprecation entry must explain the consequence of keeping the old decision in history.
- No silent retirement: if a decision no longer governs, L2 must say so.

## 21. Decision History

The history below is the founding decision trail that shaped EditFree's architecture.

| Date | Decision wave | Key decisions | Owning constitutional documents |
|---|---|---|---|
| 2026-07-18 | Product founding | AI-first, cloud-based, web-first, fastest and lightest, India-first | Product Brief |
| 2026-07-19 | Documentation constitution | D0 lifecycle, review workflow, and canonical document rules | D0 |
| 2026-07-19 | Engineering constitution | Replaceable subsystems, performance first, privacy first, modular platform | L1 |
| 2026-07-19 | System shape | Modular monolith, thin client, async job backbone, boundary enforcement | D1 |
| 2026-07-19 to 2026-07-27 | Execution architecture | D3-D17: AI pipeline, privacy, budgets, API contracts, client architecture, observability, DevOps, testing, asset strategy | D3-D17 |

## 22. Future Decision Rules

Future decisions must continue the same constitutional discipline.

| Rule ID | Rule | Meaning |
|---|---|---|
| FR-01 | Every meaningful decision gets a log entry | If someone might ask why in six months, record it |
| FR-02 | Hard-to-reverse decisions get ADRs | Use ADRs when the decision changes the architecture or is expensive to undo |
| FR-03 | Every entry names its owning constitutional document | No ownerless decisions |
| FR-04 | Reversible local decisions stay lightweight | Do not over-process trivial choices |
| FR-05 | New categories require explicit revision | If a new class of decision appears, L2 is amended deliberately |
| FR-06 | History is append-only | Never rewrite the past to make it look cleaner |
| FR-07 | Document conflicts resolve through constitutional order | D0 controls documentation mechanics; L1 controls engineering judgment |

## 23. Document Control

L2 is a living document. Its own lifecycle must be explicit.

### Metadata and maintenance

| Field | Value |
|---|---|
| **Current status** | Approved |
| **Current version** | 1.0.0 |
| **Maintenance note** | Reviewed at every gate and every build milestone |
| **Revision rule** | PATCH for clarifications, MINOR for added history or categories, MAJOR for reversals in decision philosophy |
| **Approval rule** | The Founder approves changes; Claude drafts and records them |

### Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 1.0.0 | Approved | Founder | 2026-07-27 | Initial production version of L2 Decision Log |

### Changelog

- **v1.0.0 (2026-07-27)** - Initial production version. Established the decision philosophy, lifecycle, classification model, status model, record template, category map, master register, decision relationships, review process, deprecation rules, history frame, future decision rules, and document control for EditFree.

END OF L2
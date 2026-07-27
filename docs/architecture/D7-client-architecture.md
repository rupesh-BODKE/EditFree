# D7 — Web Client Architecture & State Management

> **Where "lightest" is won or lost.** This document turns D1's Web Client subsystem (S1), D6's contracts, and D5's budgets into the frontend's architecture: layers, module boundaries, the edit-engine seam, state management, the local-vs-cloud matrix's client half, session recovery, and the loading discipline that keeps the bundle inside its byte budget for years.

| Field | Value |
|---|---|
| **Document ID** | D7 |
| **Title** | Web Client Architecture & State Management |
| **Type** | Contract (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 2 — Contracts |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [D0 Documentation Standards](D0-documentation-standards.md) · [L1 Engineering Principles](../living/L1-engineering-principles.md) · [D1 System Architecture](D1-system-overview.md) · [D2 Tech Stack & ADRs](D2-tech-stack.md) · [D3 AI Pipeline](D3-ai-pipeline.md) · [D4 Data & Privacy](D4-data-privacy.md) · [D5 Performance Budgets](D5-performance-budgets.md) · [D6 API Contracts](D6-api-contracts.md) · [D15 Competitor Research](D15-competitor-research.md) |
| **Downstream** | D13 (components live in this structure) · D16 (client test seams defined here) · D12 (build sequencing of these layers) · D14 (prompt cards target these conventions) · future suite modules (consume the engine seam) |
| **Last updated** | 2026-07-20 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Frontend architecture philosophy](#3-frontend-architecture-philosophy)
4. [Layered client architecture](#4-layered-client-architecture)
5. [Folder structure](#5-folder-structure)
6. [Module boundaries](#6-module-boundaries)
7. [State management principles](#7-state-management-principles)
8. [Terminology](#8-terminology)
9. [The edit engine (document model and operations)](#9-the-edit-engine-document-model-and-operations)
10. [Undo/redo architecture](#10-undoredo-architecture)
11. [The local-vs-cloud matrix (client half)](#11-the-local-vs-cloud-matrix-client-half)
12. [API integration layer](#12-api-integration-layer)
13. [Session persistence and recovery](#13-session-persistence-and-recovery)
14. [Loading and code-splitting strategy](#14-loading-and-code-splitting-strategy)
15. [Rendering and canvas strategy](#15-rendering-and-canvas-strategy)
16. [Error and failure handling in the client](#16-error-and-failure-handling-in-the-client)
17. [Client testing seams](#17-client-testing-seams)
18. [Failure modes and risk updates](#18-failure-modes-and-risk-updates)
19. [Decisions summary and downstream consumption](#19-decisions-summary-and-downstream-consumption)
20. [Approval record](#20-approval-record)
21. [Changelog](#21-changelog)

---

## 1. Purpose

The client is EditFree's hardest single piece of code (Architecture Plan's named #1 technical risk) and the place where the product identity is physically decided: D5's 4-second interactive limit, the instant-feel local edits (D1 §8), the honest waits (D3 W3), and the crash-safe work (D1 F4) all live or die in this architecture. This document decides:

- **The layers and their one-way dependencies** (§4) — how UI, engine, state, and services stack so changes localize.
- **The folder structure and module boundaries** (§5–§6) — D1 B-rules applied inside the client, so the codebase reads the same in every session (L1 §21's memoryless-maintainer premise).
- **The edit engine's seam** (§9) — the document model that today's photo tools and tomorrow's suite modules both consume (D1 §21's expansion seam, made concrete).
- **State management** (§7, §10) — one mental model for all client state, including the undo/redo design the editor's trustworthiness rests on.
- **The integration contracts** (§12–§13) — how D6's API, the byte path, and session recovery are consumed exactly once, correctly.
- **The performance mechanics** (§14–§15) — the code-splitting and rendering strategies that keep D5's budgets holdable for years, not just at launch.

> **Why this matters:** Frontend codebases rot faster than any other kind — state sprawls, dependencies accrete, and the bundle grows a kilobyte per commit until the identity is gone (D15 §5's weight spiral, client edition). This document is the anti-rot constitution: boundaries that make sprawl visible, budgets that make growth accountable, and one state model that makes every future session's code predictable.

## 2. Scope

**In scope.** The Web Client's (S1) internal architecture: layer model, folder/module structure, the edit engine's document model and operation interface, state management architecture (stores, derivation, persistence), undo/redo, the client half of D1 §8's local-vs-cloud matrix, API/byte-path integration (consuming D6's contracts and conformance duties), session persistence and crash recovery, code-splitting and loading strategy against D5 §10's rows, canvas/rendering strategy, client-side error handling (rendering D6 §16's catalog), and the testing seams D16 builds against.

**Out of scope.** Visual design, component specs, tokens, and all human-facing copy (D13 owns; this document defines where components *live* and what state they *read*, never how they look); implementation code (contracts and structure only — the Architecture Plan's documents-before-code holds); the API's shapes (D6 owns; §12 consumes); test *implementation* (D16 owns; §17 defines the seams); PWA/offline-app packaging (post-MVP candidate — the recovery design (§13) is offline-*tolerant*, not offline-*first*; the distinction is deliberate scope discipline, L1 §5 S2).

**Change discipline.** This document implements D1's client decisions (A2, §8, §21's engine seam) and consumes D2 ADR-0002 (Preact+Vite under the React model), D5's budgets, and D6's contracts without amendment. Structural changes post-approval ride D0 §21; the folder structure (§5) binds build-phase code organization — deviations are review-blocking (D1 B-rule enforcement style).

## 3. Frontend architecture philosophy

Six commitments, extending L1 into client-specific law:

1. **The engine is the product; the framework is scaffolding.** The edit engine (§9) — document model, operations, history — is framework-free TypeScript with zero Preact imports. UI components are thin framework bindings over engine state. **Why:** the engine is EditFree's long-lived asset (the suite consumes it, D1 §21; a framework migration must not touch it, ADR-0002's exit); framework-coupled business logic is the single most expensive frontend rot pattern. This is D1 A10's seam, enforced at the import level (§6).
2. **One direction of data flow, no exceptions.** State flows down (stores → UI), intents flow up (UI → actions → stores), effects happen at the edge (services). No component writes state it doesn't own through a declared action; no two-way binding; no effect-in-render. **Why:** unidirectional flow is what makes a debugging session tractable cold ("what changed this state?" has one answer-shape: which action fired) — the L1 §21 MT1 readability rule applied to runtime behavior.
3. **The bundle is a budget, and every import is spending.** No dependency, polyfill, or asset enters without its byte cost weighed against D5 §10's rows (L1 §6 PF2); the module graph is structured so the splitter *can* split (§14 — architecture enables budgets; good intentions don't). **Why:** D5's 200 KB critical path is not achievable by optimization-later; it is achievable only by architecture that never spends it (D15 L-1's choice, held daily).
4. **Local truth, server facts.** The client owns interaction truth (canvas state, tool state, undo stack — instant, offline-tolerant); the server owns account facts (quota, session, projects — D6 §3.4's split). The client *renders* server facts and never derives them (no client-computed quota math, no client-computed expiry — C-rule discipline from D6 consumed structurally). **Why:** the two truth domains have different failure modes; mixing them is how UIs lie (stale quota, wrong clocks — exactly the ambush-UX we refuse, D15 O-3).
5. **Every wait is a designed scene, every failure a designed state.** No spinner without a state behind it (D3 §9's machine + D6 §12.3's hints select scenes); no error without a catalog code path (D6 §16 → §16's handler → D13's scene). Loading, empty, error, and offline states are *architecture* (state-machine outputs), not component afterthoughts. **Why:** D15 §20's field gap — failure-with-dignity is unclaimed ground, and it is won structurally or not at all (L1 §19 EH6).
6. **Boring, explicit, and the same everywhere.** One way to define a store, one way to call the API, one way to handle an error, one folder shape per module (L1 §21 MT3). Cleverness budget is spent in exactly two places — the engine's document model and the renderer's performance — because that is where the product lives (L1 §5's S1, with its named exceptions). **Why:** the maintainer resets every session; convention is the only continuity (L1 §21's premise).

## 4. Layered client architecture

Five layers, one-way dependencies, no skipping:

```mermaid
graph TB
    subgraph L5["Layer 5 — Shell (app boot, routing, layout)"]
        SHELL["App shell · route views · layout frames"]
    end
    subgraph L4["Layer 4 — UI (D13's components)"]
        UI["Editor UI · tool panels · scenes (wait/error/limit/empty) · dialogs"]
    end
    subgraph L3["Layer 3 — State (stores + actions)"]
        ST["Session store · Quota store · Job store · Editor store (engine binding) · UI store"]
    end
    subgraph L2["Layer 2 — Domain (framework-free)"]
        ENG["Edit Engine (document, operations, history — §9/§10)"]
        PROC["Processing (preprocess, composite, export — §11)"]
    end
    subgraph L1L["Layer 1 — Services (the outside world)"]
        API["API client (D6 consumer — §12)"]
        BYTES["Byte path (PUT/GET + retry — §12.4)"]
        PERSIST["Persistence (recovery snapshots — §13)"]
        TEL["Telemetry emitter (D10's events)"]
    end

    SHELL --> UI
    UI --> ST
    ST --> ENG
    ST --> PROC
    ST --> API
    ST --> BYTES
    ST --> PERSIST
    ST --> TEL
```

*Caption: the dependency law. Arrows are the only permitted import directions; everything below Layer 3 is framework-free; everything above it is framework-thin. Services never import state; the engine never imports anything above Layer 2.*

**Layer rules.** (1) **Downward imports only** — a Layer-4 component may import stores (L3) but never services (L1) directly; effects route through actions (§7). **Why:** the moment UI calls services directly, retry logic, error mapping, and telemetry fragment into component-local copies — the exact drift §3.6 bans. (2) **Layer 2 is pure** — engine and processing are deterministic TypeScript: no fetch, no DOM globals beyond canvas primitives injected at construction, no framework. **Why:** purity is what makes them unit-testable at speed (D16's fastest tier) and portable across the framework exit (ADR-0002). (3) **Layer 1 services are singletons with interfaces** — each service is one instance behind a TypeScript interface; stores consume the interface. **Why:** the interface is the test seam (§17 — fakes implement it; D3 §6's adapter philosophy applied client-side) and the conformance home (D6 CT2's duties live in one place each).

## 5. Folder structure

The tree binds build-phase organization (D0 R7-style discipline applied to source):

```text
src/
├── app/                    # Layer 5: boot, routes, shell layout
│   ├── boot.ts             # entry: session bootstrap → recovery check → render
│   └── routes/             # editor · history · settings (route-level splits, §14)
├── ui/                     # Layer 4: D13's components, grouped by surface
│   ├── editor/             # canvas frame, toolbars, tool panels
│   ├── scenes/             # wait / error / limit / empty / recovery scenes
│   ├── history/            # project list, expiry cards
│   └── shared/             # D13's primitives (buttons, dialogs, forms)
├── state/                  # Layer 3: one folder per store
│   ├── session/            # store.ts · actions.ts · selectors.ts
│   ├── quota/
│   ├── jobs/
│   ├── editor/             # the engine binding store
│   └── ui/                 # ephemeral UI state (panels, dialogs)
├── engine/                 # Layer 2a: THE SEAM — framework-free
│   ├── document/           # document model, node types (§9)
│   ├── operations/         # operation definitions + application (§9.3)
│   ├── history/            # undo/redo stacks (§10)
│   └── index.ts            # the engine's public interface (suite consumers import THIS)
├── processing/             # Layer 2b: pixels — framework-free
│   ├── preprocess/         # downscale, format normalization (§11)
│   ├── composite/          # mask application, layer flatten (§11)
│   └── export/             # platform presets, encode (§11)
├── services/               # Layer 1: the outside world
│   ├── api/                # D6 consumer: client, retry engine, error mapping (§12)
│   ├── bytes/              # PUT/GET with resume (§12.4)
│   ├── persist/            # snapshot store (§13)
│   └── telemetry/          # D10 emitter (content-free by construction)
└── lib/                    # cross-cutting utilities (tiny, justified per L1 §5 S3)
```

**Structure rules.** (1) Every `state/*` folder carries the same three files (store/actions/selectors) — same question, same answer-location, every module (L1 §21 MT3; D1 §7's B-rule pattern). (2) `engine/` and `processing/` contain zero framework imports — enforced by lint rule + D16 architecture test (§6). (3) `ui/scenes/` exists as a first-class folder because §3.5 makes scenes architecture — the wait/error/limit states are not scattered per-feature but consolidated where D13 designs and D16 verifies them. (4) No `utils/` dumping ground — `lib/` entries need a justification comment naming their consumers (the L1 §5 S3 complexity gate at the smallest scale). **Why a binding tree at all:** folder drift is how "where does X live?" becomes archaeology; the tree is the map every future session opens with (L1 §21 MT4).

## 6. Module boundaries

D1's B-rules, translated to the client and enforced mechanically:

- **CB1 — The engine's interface is the only engine.** Consumers import `engine/index.ts`, never `engine/document/…` internals. The interface exports: document construction, operation application, history control, and subscription — nothing else. **Why:** this *is* the suite seam (D1 §21) — templates and future modules consume exactly this surface; internal churn stays invisible (L1 §9 MA2). *Enforced:* lint boundary rule + D16 architecture test failing on deep imports.
- **CB2 — Stores own their state; cross-store reads go through selectors.** No store writes another's state; cross-domain logic lives in actions that orchestrate multiple stores explicitly. **Why:** D1 B2's one-writer rule, client edition — "who changed quota state?" must have one answer (the quota store's actions, fed by D6's echoes; §7). *Enforced:* store instances are module-private; only actions/selectors export.
- **CB3 — Services are interface-consumed and effect-isolated.** Only actions invoke services; services never touch stores (they return; actions commit). **Why:** effects-at-the-edge is what makes state changes replayable and testable — a service that writes state is an untestable side-channel (§4's rule 3; L1 §22 TE5's determinism). *Enforced:* services export interfaces + instances; store folders lint-ban service-instance imports outside `actions.ts`.
- **CB4 — The framework stops at Layer 3's floor.** Preact types/imports may appear in `app/`, `ui/`, and store *bindings* only; `engine/`, `processing/`, `services/` are framework-free. **Why:** ADR-0002's exit class (framework migration touches the thin layers only) and Layer 2's purity (§4). *Enforced:* lint rule per folder + the D16 test.
- **CB5 — Content stays out of persistence and telemetry by construction.** The persistence service snapshots *references and document state* (D4 PP5's no-pixels ban extends to client storage — §13's design); the telemetry service's event types structurally lack content fields (D1 §15's schema-as-enforcement, client side). **Why:** the privacy promises bind the client too — a crash snapshot full of image bytes would be an unclocked content copy outside every D4 mechanism (L1 §7 PR1). *Enforced:* type-level (no content-typed fields in snapshot/event types) + D16 assertions.

## 7. State management principles

The one mental model (§3.6) — plain stores, explicit actions, derived selectors, no magic:

### 7.1 The architecture

**Small store modules** (session, quota, jobs, editor, ui — §5's folders), each: a plain reactive container (signal/store primitive from the Preact ecosystem's standard — the specific primitive is an implementation selection inside this contract; the *shape* below is the contract), **actions** as the only write path (named, intention-revealing functions: `submitEditJob()`, `applyLocalOperation()`, `refreshQuota()`), and **selectors** as the only cross-module read path (derived, memoized where measured-necessary per L1 CP4 — not by default).

**Why plain stores over a state framework** (Redux-class, MobX-class): our state surface is five small domains with clear owners — a state framework's ceremony (action constants, middleware chains, devtools protocols) is machinery without a driver at this scale (L1 §5 S3; AP2's spirit), and every framework layer is bundle spend (§3.3). The *discipline* frameworks enforce (unidirectional flow, explicit writes) is kept as convention + lint + review (§3.2, CB2–CB3) — we adopt the philosophy, skip the payload. **Trade-off accepted:** no time-travel devtools out of the box; mitigated by the action-log debug hook (§7.3) at a fraction of the bytes.

### 7.2 State classification (what lives where — the client's D4 §4)

| Class | Examples | Store | Persistence (§13) | Truth owner |
|---|---|---|---|---|
| **Server facts** | Session identity, quota, project list, job states | session/quota/jobs | Never persisted (re-fetched: D6 §10.3/§15.2 bootstraps) | Server (client renders only — §3.4) |
| **Work state** | Engine document, history stacks, uploaded-object refs | editor (binding the engine) | Snapshot-persisted (crash recovery — §13) | Client (the user's unsaved work) |
| **Interaction state** | Active tool, panel visibility, dialog stack, in-flight flags | ui | Never persisted (a fresh view on reload is correct) | Client, ephemeral |
| **Preferences** | Last export preset, dismissed-hint flags | ui (pref slice) | Persisted (small, content-free) | Client, durable |

**Why the classification is architecture:** each class has a different staleness model, persistence rule, and failure behavior — a state design that mixes them (persisting server facts, losing work state) produces exactly the stale-quota and lost-work bugs the classes exist to prevent (D6 C-F4; D1 F4).

### 7.3 State rules

- **SM1 — Server facts update only from responses.** Quota state commits from D6's echoes and `GET /v1/quota`; job state from submissions and polls; session from bootstrap/upgrade responses. No optimistic mutation of server facts — *ever* (optimism is for work state, where the client is the truth owner). **Why:** optimistic server-fact updates are the lie factory (a quota decremented client-side that the server refused is a broken limit card — D15 O-3's honesty inverted).
- **SM2 — Work state is optimistic and instant.** Local operations (§11's local column) apply synchronously to the engine document; the canvas answers in frame time (D5 §12's rows). Cloud operations mark the document with pending-operation state (the canvas shows the honest wait scene, never blocks). **Why:** the instant-feel identity lives here (D1 §8's split, rendered).
- **SM3 — Every action is loggable.** Actions funnel through a dev-mode ring buffer (name + timestamp + store deltas, content-free) — the "what happened?" answer for debugging and the D16 integration-test probe. **Why:** §7.1's traded-away devtools, recovered at near-zero bytes (L1 §20's observability philosophy, client-scale).
- **SM4 — Derived state is computed, never stored.** Anything computable from stores (can-undo, remaining-quota display, export-readiness) is a selector — one truth, no sync bugs (D4 §12.1's computed-not-stored rule, client edition). **Why:** stored derivations drift; drifted UI lies (L1 §21 MT3's consistency serving §3.4's honesty).

## 8. Terminology

Extends D1 §22, D3 §8, D4 §8, D6 §8 glossaries (D0 §30 TM1) with client vocabulary:

| Term | Definition |
|---|---|
| **Layer** | §4's five-tier dependency law; "Layer 2" = the framework-free domain tier |
| **Engine** | The framework-free edit domain: document model + operations + history (§9–§10) — the suite seam |
| **Document** | The engine's in-memory representation of the user's work-in-progress (§9.1) |
| **Engine operation** | A document transformation (local or cloud-result application) — §9.3's vocabulary; distinct from D3's *pipeline* operations, which are its cloud-side suppliers |
| **Store** | A Layer-3 state module: container + actions + selectors (§7.1) |
| **Action** | The only write path into a store; named intention (§7.1, CB3) |
| **Selector** | The only cross-module read path; derived state (§7.1, SM4) |
| **Scene** | A designed full-surface state (wait/error/limit/empty/recovery) — §3.5's architecture-not-afterthought |
| **Server fact** | §7.2's class: state the server owns and the client only renders (SM1) |
| **Work state** | §7.2's class: the user's unsaved work — client-owned, optimistic, snapshot-protected |
| **Snapshot** | §13's persisted recovery unit: document state + references, never pixels (CB5) |
| **Split point** | A §14 code boundary the bundler can separate (route-level or feature-level) |
| **Service** | A Layer-1 singleton behind an interface: API, bytes, persist, telemetry (§4 rule 3) |
| **Binding** | The thin framework-aware wrapper connecting a store to components (CB4's permitted surface) |

**Document conventions.** Architecture rules carry IDs (CB-, SM-, and §9+'s forthcoming EN-/LS-/RC- families) for citation in reviews and D16 test names; **Why** rationale accompanies every rule per the founder's requirement; implementation-level choices (which signal primitive, which lint plugin) are deliberately unnamed — they are build-phase selections *inside* these contracts, recorded in L2 when made (D0 §18's threshold discipline).

## 9. The edit engine (document model and operations)

The framework-free heart (§3.1) — the seam D1 §21 mandated, now specified:

### 9.1 The document model

A **Document** is an ordered scene of typed **nodes** over a bounded **canvas**:

```text
Document {
  canvas:   { width, height, background }        // the composition's frame
  nodes:    Node[]                                // ordered: index = z-order (bottom-first)
  refs:     { [refId]: ObjectRef }                // uploaded/result object references (keys, D6-opaque)
  pending:  { [opToken]: PendingCloudOp }         // in-flight cloud operations (§9.4)
}

Node =
  | ImageNode   { refId, transform, adjustments }   // a placed image (original or cutout-composited)
  | MaskedNode  { refId, maskRefId, transform, adjustments }  // image + its cutout mask (D3 RH2's pair)
```

Node vocabulary at MVP: exactly these two. `adjustments` is the bounded local-edit record (brightness/contrast/saturation values — §11's local column); `transform` is position/scale/rotation/crop. **Why two node types, not a layer system:** Brief §6's MVP is one photo made great, not multi-layer composition — the *ordered-nodes* shape means a future `TextNode`, `ShapeNode`, or template import is an additive node type (D1 §21's suite additivity: the suite extends the vocabulary, never the model), while today's editor stays exactly as complex as its job (L1 §5 S2). **Why `refs` indirection** (nodes point at refIds, not keys): object URLs are ephemeral (D6 §9.1's re-fetch rule) and keys re-map at upgrade (D4 §11.2's re-key) — one indirection table absorbs both without touching nodes (the upgrade rewrites `refs`, the document's meaning is untouched).

- **EN1 — The document is serializable, content-free, and bounded.** `Document` serializes to the composition-state JSON that D6 §13.1 saves and §13's snapshots persist — refs and values only, never pixels (CB5; D4 PP5's tested ban). Bounded: node count and adjustment ranges have hard ceilings (config values) so no document can grow past serialization/render budgets. **Why:** one serialization = three consumers (project save, crash snapshot, future template export) with one tested shape (L1 §5's one-shape economy).
- **EN2 — The engine is deterministic: same document + same operation = same result.** No clocks, no randomness, no I/O inside the engine; pixel work happens in `processing/` (Layer 2b) on the engine's *instructions*. **Why:** determinism is what makes undo (§10) trustworthy, tests fast (D16's unit tier), and the future collaborative/suite scenarios *possible* (deterministic replay is the foundation everything real-time is built on — a door kept open at zero cost).

### 9.2 The engine interface (CB1's exported surface)

`createDocument(image)` · `applyOperation(doc, op) → doc'` · `history` controls (§10) · `subscribe(listener)` · `serialize()/deserialize()`. The document is immutable-in-practice: `applyOperation` returns a new document (structural sharing keeps it cheap at our node counts). **Why immutability at the interface:** undo becomes pointer-swapping (§10), subscriptions become reference-equality checks (cheap re-render decisions for the binding), and no consumer can corrupt engine state by mutation — the whole class of shared-mutable-state bugs is deleted at the seam (L1 §14's work-is-sacred, enforced structurally).

### 9.3 Engine operations (the transformation vocabulary)

Closed set at MVP, three families:

| Family | Operations | Execution |
|---|---|---|
| **Geometry** | `setTransform` (move/scale/rotate), `crop`, `resizeCanvas` | Local, instant (§11) |
| **Adjustment** | `setAdjustments` (brightness/contrast/saturation deltas) | Local, instant |
| **Cloud-result application** | `applyCutout` (ImageNode → MaskedNode with result refId), `applyErase` (swap refId to result), `applyEnhance` (swap refId to result) | Local *application* of a cloud-produced ref (§9.4's completion) |

Every operation is a plain data object (`{type, nodeId, params}`) — not a method call. **Why data-objects:** operations *are* the history entries (§10), the replay units, and the serialization-stable vocabulary — behavior-as-data is the pattern that makes undo, recovery, and testing one mechanism instead of three (L1 §5 S4's deletion instinct: three problems, one shape).

### 9.4 Cloud operations' engine contract (the pending protocol)

Cloud work enters the engine as a two-phase protocol: `beginCloudOp(doc, opToken, intent) → doc'` (registers `pending[opToken]`, the canvas renders the wait scene over the affected node — §3.5) and `completeCloudOp(doc, opToken, resultRefId) → doc'` (applies the §9.3 cloud-result operation, clears pending) or `failCloudOp(doc, opToken) → doc'` (clears pending, document unchanged — the work was never destroyed, D1 F2's promise at the model level). The engine never knows *how* the cloud work happens (jobs, polling, providers — that is the job store's world, §12); it knows only pending-ness. **Why the engine stays job-ignorant:** the seam's purity (§4 rule 2) — D3's entire pipeline could be replaced and the engine wouldn't notice; suite modules get the same pending protocol for *their* future cloud ops (D1 §21's additivity extending to async).

## 10. Undo/redo architecture

The editor's trust mechanism (D5 §12's undo row: instant, always) — designed once, correctly:

### 10.1 The model: operation-stack over immutable documents

History is two stacks of *operations* (not document copies): `undoStack: Operation[]` and `redoStack: Operation[]`, plus the current document. Undo = pop the undo stack, replay all remaining operations from the session's base document (or the nearest **checkpoint** — §10.2); redo = re-apply the popped operation. New operation while redo stack is non-empty → redo stack clears (the universal branch-discard convention — D15 §20's trained expectations). **Why operation-replay over document-snapshots:** documents hold refs cheaply but adjustment/transform state richly — storing N full documents costs N× that state, while operations are tiny data objects (§9.3); replay from checkpoints makes cost proportional to operations-since-checkpoint, not history length. **Why not command-objects-with-inverse** (the classic undo pattern): inverse operations double the vocabulary's surface (every op needs a correct un-op — a whole class of inverse-drift bugs); replay needs only the *forward* vocabulary already tested (L1 §5: half the surface, same capability).

### 10.2 Checkpoints (replay's cost bound)

Every K operations (config, tuned by measurement per L1 CP4 — the *mechanism* is contract, the K is not), the engine caches the materialized document as a checkpoint; replay starts from the nearest checkpoint ≤ target. Checkpoints are in-memory only (never serialized — recovery replays from the snapshot's document + pending protocol, §13). **Why:** bounded replay keeps undo inside D5 §12's frame budget even after hundreds of operations — the mechanism that makes "undo is always instant" an architecture property instead of a hope.

### 10.3 History rules

- **UR1 — Cloud completions are history entries; cloud *waits* are not.** `applyCutout` (the completion) lands on the undo stack — undoing it restores the pre-cutout node (the result ref stays in `refs`, so *redo* is instant re-application, no re-upload, no quota; D3 R3's retry-vs-new-job distinction honored client-side). `beginCloudOp` is not undoable (you cancel a wait via the job UI — D6 §12.4 — not via undo; two mental models kept cleanly apart). **Why:** undo must never silently cost quota or destroy paid-for results — the meter-honesty principle (L1 §19 EH4) applied to the history stack.
- **UR2 — History is session-scoped and snapshot-persisted.** The stacks ride §13's snapshots (operations are tiny data — EN1's serializability pays again), so crash recovery restores work *with its history* — the recovery that feels like nothing happened (D1 F4's bar, exceeded deliberately: competitors restore documents; restoring *undo state* is the trust detail nobody ships). Project save (D6 §13.1) persists the document only — history is workbench state, not artifact state (D4 §14.2's workbench posture).
- **UR3 — One history, engine-owned.** No UI-level undo (panel states, tool selections are not history — §7.2's interaction class); the undo button binds to the engine's stacks, period. **Why:** mixed-domain undo ("undo un-did my panel?") is the confusion that makes users stop trusting the button — one domain, one meaning (L1 §21 MT3 as UX law).

## 11. The local-vs-cloud matrix (client half)

D1 §8's split, now at operation granularity with its enforcement mechanics (D5 D5-6's rule: can't-meet-frame-budget-on-RD-phone → not local):

| Client capability | Execution | Mechanics | Budget bind (D5) |
|---|---|---|---|
| Transform/crop/canvas ops | **Local, engine-only** | Pure document math; renderer redraws | §12 frame rows |
| Brightness/contrast/saturation | **Local, live-preview tiered** | Preview: renderer-level filter application (GPU-accelerated canvas path); commit: `setAdjustments` into the document. On RD-phone measurement failure → PE2 fallback: preview-on-release instead of preview-live (L1 §12's enhancement tiering — same flow, degraded smoothness, never broken) | §12 adjustment row |
| Upload preprocessing | **Local, processing/** | Downscale to bounded max dimension + format normalization before PUT (D1 §8; the biggest latency lever, D3 §12) | §13's input-fetch floor served |
| Cutout compositing | **Local, processing/** | Mask (D3 RH2's small delivery) + original → composited MaskedNode render | §12 composite row |
| Export rendering | **Local-first, processing/** | Full-resolution composite + platform-preset sizing + encode, from originals the client holds | §12 export row (D1 §8's spike-gated assumption — the fallback below) |
| Export fallback | **Cloud, if spike fails** | D1 §8 names the server path if RD-phone can't composite 12 MP inside budget; the *architecture* cost is one more job type through §9.4's pending protocol — no new machinery | D5 BC-change if activated |
| AI operations | **Cloud, always** | §12's job flow; engine sees only the pending protocol | §13's round-trip rows |
| Quota/identity/persistence | **Cloud, always** | Server facts (§7.2); never computed locally | §14's API rows |

**Matrix rules.** (1) **The matrix is closed** — a new operation declares its column *at design time* with its RD-phone measurement (L1 CP4); "we'll decide in code" is not a column. (2) **Local ops never touch the network; cloud ops never block the canvas** — the two invariants that *are* the product feel (D1 §8's instant-local + honest-async, testable as stated invariants in D16). (3) **The preview-tier mechanism (adjustments row) is the pattern** for any future local op that strains RD-phone: degrade smoothness, never capability (L1 §12 PE2; Brief §7's never-degrade-quality applied to interaction). **Why the matrix lives here half-and-half with D1:** D1 owns the *split's principle*; this table owns the *client mechanics per row* — one decision, two zoom levels, no contradiction (D0 P5's link-don't-copy).

## 12. API integration layer

The D6 consumer, built once (§3.6) — `services/api/` and friends:

### 12.1 The API client (one door out)

A thin typed client: one function per D6 endpoint, sharing — request assembly (bearer carriage per D6 §7), response envelope parsing (C2's geography), error mapping (D6 §16's catalog → typed results), and the retry engine (§12.2). Endpoint functions return **discriminated results** (`{ok, data} | {err, code, retryable, retryAfterMs, details}`) — never throw across the service boundary. **Why result-types over exceptions:** every caller is forced by the type system to handle the error arm (the unhandled-rejection class of bugs deleted at compile time — TypeScript's whole value, ADR-0001, cashed at the seam); exceptions are for programmer errors, not for `QUOTA_EXCEEDED` (which is a *scene*, §3.5).

### 12.2 The retry engine (D6 §17.3's obligations, implemented once)

One engine, consumed by all endpoint functions: reads `retryable`/`retryAfterMs` from the envelope (never invents policy — D6's catalog *is* the policy), jittered exponential backoff, bounded attempts (the conformance bound), and idempotency-key reuse on job submission retries (D6 §17.2 — the key is generated once per user intention in the jobs action, threaded through retries automatically). **Why one engine:** D6 C-F1/C-F3's protections only hold if *every* call path honors them — thirteen hand-rolled retry loops is thirteen chances to double-submit (L1 §21 MT3's consistency as correctness).

### 12.3 The job flow binding (D3's machine, client-side)

The jobs store runs the poll loop per active job: submission (via §12.1, keyed) → poll at `minPollIntervalMs` (server-fed floor, D6 §12.1 — the store *reads* cadence, never hardcodes) with visibility-aware pausing (hidden tab → suspended polling; visible → immediate poll then cadence) → terminal handling (SUCCEEDED → fetch result via bytes service → `completeCloudOp`; FAILED → `failCloudOp` + scene selection from `error.code` + quota re-render from the echo). **Why visibility-aware polling:** a backgrounded tab polling at full cadence burns the user's data and our API budget for nobody (L1 §16 CO4 both directions); the immediate-poll-on-return keeps the magic moment prompt (D5's delivery segment respected).

### 12.4 The bytes service (the other door)

PUT (upload): streams the preprocessed blob to the slot's `putUrl` with progress events (the determinate bar, D1 F3), resume-by-retry against the same slot within `putExpiresAt`, slot re-request on expiry (one designed recovery, D6 C-F8's pattern). GET (results): fetch via `resultUrl`/`getUrl` with the ephemerality rule (stale URL → re-fetch the resource for a fresh one, never cache URLs — D6 §9.1's conformance duty, implemented in exactly one place). **Why a separate service from the API client:** the two doors have different failure modes, retry semantics, and budgets (D5's byte path vs API rows) — merging them invites applying API retry policy to byte transfers (wrong bounds, wrong backoff) and vice versa (D1 A6's separation, held in the client's structure).

## 13. Session persistence and recovery

D1 F4's promise ("reopen → work restored, one click") as architecture — the persist service and its protocol:

### 13.1 What persists (the snapshot)

A **snapshot** is: the serialized document (EN1 — refs and values, never pixels, CB5), the history stacks (UR2's operations), the session's object-ref table (which uploads/results exist server-side and their expiry knowledge), and a schema version. Storage: the browser's durable store (IndexedDB-class — the implementation selection inside this contract; the *contract* is the snapshot shape + the rules below). Size class: kilobytes (documents are references — the design's payoff compounding again). **What never persists:** server facts (§7.2's rule — refetched at boot), interaction state, image bytes (CB5's ban — recovery re-fetches pixels via refs where still live).

### 13.2 The persistence protocol

- **PS1 — Snapshot on meaningful change, debounced.** Every engine commit schedules a debounced snapshot write (hundreds of milliseconds class — config); export/save/upgrade events snapshot immediately. **Why debounced, not per-operation:** durable-store writes on every slider tick would jank the interaction budget (D5 §12) for negligible safety gain — the debounce window is the accepted maximum work-loss (seconds-class, honest and tiny).
- **PS2 — Recovery is offered, never imposed.** Boot sequence (§5's `boot.ts`): session bootstrap (D6 §10.3) → snapshot check → if a snapshot with unsaved work exists: the recovery scene ("pick up where you left off?" — one click restores document + history; decline discards). **Why offer-not-auto:** auto-restoring surprises the user who *wanted* a fresh start (and hides crashes — the offer is also honest telemetry: recovery-scene shows = crash/close happened, D10's signal); the one-click restore is D1 F4's designed bar.
- **PS3 — Snapshots expire with their refs.** A snapshot whose object refs are all TTL-dead (anonymous hours passed — D4's clocks, which the client *knows* from upload-time expiry hints) offers degraded recovery honestly: document structure restores, dead refs render as re-upload placeholders (the work's *shape* survives even when the promise deleted the pixels — the recovery scene says exactly this). **Why:** the privacy clocks outrank recovery convenience (L1 §4's hierarchy — D4's promise wins), but the design squeezes every honest drop of continuity from what remains.
- **PS4 — One snapshot per identity, versioned, forward-migrated.** Schema version rides the snapshot; boot migrates old-version snapshots forward (small, tested migrations — L1 §27 BC4's user-data rule applied to the client's own store); unmigratable → honest discard with the recovery scene explaining. **Why:** the client's durable store is user data too — a deploy must never silently eat yesterday's crash snapshot.

## 14. Loading and code-splitting strategy

D5 §10's byte rows, achieved by structure (§3.3's architecture-enables-budgets):

### 14.1 The split map

| Chunk | Contents | Loads when | D5 row served |
|---|---|---|---|
| **Critical path** | Shell boot, session bootstrap, upload surface, minimal layout | First paint (the landing *is* the upload surface — D15 §20's convention) | 200 KB critical row |
| **Editor core** | Engine, editor store, canvas frame, geometry/adjustment tools, scenes | On first document (upload started or recovery accepted) — prefetched on idle after critical paint | App ceiling row |
| **Processing** | Preprocess (needed at upload), composite (needed at first mask), export (needed at export intent) | Preprocess rides editor core; composite/export lazy on first use, prefetched behind likely intents | App ceiling row |
| **History & settings** | Project list, settings, deletion ceremonies | Route entry (§5's route splits) | App ceiling row |
| **Share/auth surfaces** | Share prompt, sign-up/upgrade forms | On intent (export completed / upgrade tapped) | App ceiling row |

**Why this map:** the split follows *user intent boundaries*, not module boundaries — each chunk is "what the user's next act needs," so prefetching hides latency behind human pauses (upload time covers editor-core prefetch; editing time covers export prefetch). The critical path is ruthlessly small because D5's 4-second row binds *it alone* — everything else rides idle prefetch on RN-4G's spare capacity.

### 14.2 Loading rules

- **LS1 — The graph must stay splittable.** No import from the critical path into editor/processing chunks (lint-enforced boundary, §6's pattern); shared code either lives in the critical path *by budget decision* or duplicates (bytes are arbitrated by D5, not by DRY reflex — a rare, named exception to L1 §21 MT3, because bundle physics outranks code aesthetics at the split seams).
- **LS2 — Prefetch is polite.** Idle-time prefetch (browser idle callbacks + connection-awareness: no prefetch on data-saver signals or RN-3G-class connections — L1 §12 PE4's respect for the user's plan). **Why:** prefetch that fights the user's foreground traffic on a congested link inverts its own purpose (D5 §13's segments would pay).
- **LS3 — Every chunk has a loading scene.** Lazy boundaries render designed intermediate states (D13's scenes — never a blank panel; §3.5). Chunk-load failure (flaky network) → the standard retry scene with the bytes-class recovery (one pattern, §16). **Why:** code-splitting's failure mode is invisible in dev (fast disk) and constant on RN-4G — designing the seam's UX is not optional (L1 §29 AP12's spirit).
- **LS4 — The budget report reads per-chunk.** CI's bundle analysis (D5 §17.1) reports against §14.1's map — a regression names its chunk, its cause (the import diff), and its row. **Why:** "the bundle grew" is undiagnosable; "editor core grew 18 KB via dependency X" is a decision (L1 §6's accountability made granular).

## 15. Rendering and canvas strategy

The second permitted cleverness zone (§3.6) — where frame budgets are won:

### 15.1 The rendering model

**Canvas-2D compositing over DOM chrome.** The document renders to a single canvas element (the composition surface); UI chrome (toolbars, panels, overlays, handles) is DOM/Preact above it. The renderer is a Layer-2b concern (`processing/` adjacency): it consumes the engine document + viewport state and paints — framework-free, injected canvas context (§4's purity rule). **Why Canvas-2D, not WebGL, at MVP:** our render load is modest (≤ a handful of nodes, one composition — not Figma's thousands-of-objects problem); Canvas-2D's GPU-accelerated paths (transforms, filters, drawImage) cover §11's matrix inside D5 §12's budgets on RD-phone *[the S2-adjacent measurement verifies; the fallback below if wrong]*, at zero library bytes and maximal boring (L1 §25 TS5, §26 OS5). WebGL buys headroom we don't need at the cost of context-loss handling, shader surface, and complexity budget (L1 §5 S3). **The upgrade seam:** the renderer sits behind a drawing interface (D1 §20's file-processing row) — a future WebGL renderer is an adapter swap when *measurement* demands it (L1 CP4; the seam is the insurance, not the speculative implementation — AP3).

### 15.2 Rendering rules

- **RC1 — Render on commit + preview channel for live gestures.** Committed document changes render from engine subscriptions (§9.2's reference-equality cheapness); live gestures (drag, slider-preview) paint through a preview channel (transform/filter applied at draw time over the last committed frame) that never touches the document until release (§11's adjustment row). **Why:** document-per-frame during gestures would flood history and snapshots (§10, §13's debounce) — the preview channel is how 60fps gestures and clean history coexist.
- **RC2 — Viewport rendering at display resolution, export rendering at full resolution.** The canvas paints at viewport × devicePixelRatio (capped — config — on high-DPR budget phones: painting 3× DPR on a weak GPU is budget suicide for invisible gain); export composites at full source resolution in the export path (§11's row, off the interaction thread where the platform allows — the implementation may use a worker; the *contract* is: export never janks the canvas, D5 §12's export row). **Why the DPR cap:** L1 §12 PE1 — the baseline device's frame budget outranks retina vanity; the cap is imperceptible on the screens it applies to.
- **RC3 — Dirty-region discipline over full repaints where measurement says so.** Start with full-canvas repaint per commit (simplest correct thing — L1 §5 S1); adopt dirty-region tracking *when* a D5 §12 row measurement demands it (the classic CP4 sequencing: correct → measured → optimized). **Why stated in advance:** naming the optimization path prevents both premature complexity now and panic redesign later (L1 §24 DP6's pre-made decision).
- **RC4 — The wait scene renders *over* the affected node, not over the canvas.** Pending cloud ops (§9.4) dim/badge the target node while the rest of the document stays interactive (the user crops while the cutout computes — real multitasking, not a modal lockout). **Why:** D1 §9's async-never-blocks-canvas invariant (§11 rule 2), rendered literally; the competitive field modals through waits (D15 §20's gap — ours is a felt difference).

## 16. Error and failure handling in the client

D6 §16's catalog, rendered — the one error pathway (§3.6):

### 16.1 The pathway

Every failure — API result-error (§12.1), bytes failure (§12.4), chunk-load failure (LS3), engine-boundary violation (a programmer-error class caught at the binding) — flows through one **failure router** (a Layer-3 concern in the ui store's actions): input = typed failure (source + code + retryability + context); output = a **scene selection** + optional **toast selection** + telemetry emission (D10's content-free event). D13 owns every scene's look and copy; this router owns *which* scene when. **Why one router:** scene-selection logic scattered across components produces the inconsistent error UX the field exhibits (D15 §20's failure-with-dignity gap) — one router, one mapping table, testable in isolation (D16).

### 16.2 The mapping (the router's table — D6 codes to client behavior)

| Failure class | Client behavior | Scene/surface |
|---|---|---|
| `AUTH_REQUIRED`/`AUTH_INVALID` | Silent re-bootstrap (§12.1 auto-runs the mint/renewal per D6's intent); only surfaces if re-auth itself fails | None → degraded-session scene |
| `QUOTA_EXCEEDED` | Quota store re-renders from `details.quota`; the limit card scene | The friendly limit card (D6's most-designed moment) |
| `RATE_LIMITED` | Retry engine backs off silently (§12.2); persistent → gentle pacing toast | Toast, only on persistence |
| `SERVICE_BUSY` | The honest-pause scene; local editing explicitly continues (the scene *says* so — D1 F6's UX) | Pause scene over cloud-action surfaces only |
| `VALIDATION_FAILED`/`UPLOAD_TOO_LARGE` | Field/preprocess correction UX from `details` | Inline correction, no modal |
| `UPLOAD_NOT_FOUND` | Re-upload invitation; the bytes service re-runs the slot flow | Inline on the affected node |
| Job `FAILED` (terminal, refunded) | `failCloudOp` (§9.4) + retry invitation; quota echo shows the refund (the "this didn't cost you an edit" line is D13's — the *data* for it is here) | The safe-failure scene (D1 F2's shape) |
| Bytes/chunk network failure | Bounded auto-retry (§12.2/§12.4); then the retry scene with work-is-safe framing | Retry scene |
| Unknown code / `INTERNAL` | D6 §16's fallback rule: safe generic scene + `requestId` surfaced for report | Generic failure scene |
| Programmer errors (engine boundary, type violations) | Fail loudly in dev (throw); in production: boundary-caught → generic scene + Sentry event (never a white screen) | Top-level error boundary |

### 16.3 Failure rules

- **EH-C1 — Work survives every row.** No path in §16.2 discards document state (the engine's immutability + `failCloudOp`'s no-op-on-document guarantee make this structural, not aspirational); the snapshot service keeps running through error states. **Why:** L1 §14 RE1 is the client's first law — every scene can say "your work is safe" *because the architecture makes it true*.
- **EH-C2 — Errors are never modal unless the user's next act requires the answer.** Scenes render in-context (over the affected node, inline at the field, in the cloud-action surface); full-screen takeover is reserved for boot failure and recovery offer. **Why:** modal error theater interrupts the 80% of the product (local editing) that still works — D1's failure domains (F5/F6's local-editing-continues) rendered honestly.
- **EH-C3 — Every router outcome emits its event.** Scene shown, code, source, retry outcome — content-free (CB5) — to D10. **Why:** the error UX's *effectiveness* is measurable (scene → recovery rate; scene → abandonment) — error handling gets the same evidence discipline as everything else (L1 CP4; D5's UV breach priorities feed from these events).

## 17. Client testing seams

The surfaces D16 builds against — architecture's gift to testability (L1 §22's premise; every seam below exists *because* a test needs it):

### 17.1 The seam inventory

| Seam | What it enables | D16 tier |
|---|---|---|
| **Engine interface (CB1)** | Pure unit tests: document + operation → expected document; property tests (apply/undo/redo round-trips, EN2's determinism); history invariants (§10) | Unit (fastest, widest) |
| **Service interfaces (§4 rule 3)** | Fakes for API/bytes/persist/telemetry — store and action tests run against in-memory doubles with scripted responses (including every D6 §16 code) | Unit/integration |
| **The action layer (CB3)** | Integration tests: fire action → assert store deltas + service calls (via fakes) + router outcomes — the SM3 ring buffer doubles as the assertion probe | Integration |
| **The failure router (§16.1)** | Table-driven tests: every §16.2 row = one test case (code in → scene selection out) — the error UX's completeness is a checklist, mechanically verified | Unit |
| **The poll loop (§12.3)** | Deterministic clock injection: poll cadence, visibility pausing, floor honoring (D6 CT2's conformance duties) tested without real timers | Integration |
| **Processing functions (Layer 2b)** | Golden-image tests: input image + operation → pixel-compared output (D1 §20's file-processing net; tolerance-banded for platform codec variance) | Integration |
| **The split map (§14.1)** | CI bundle analysis per chunk (LS4) + architecture tests (boundary imports fail) | Build-time |
| **Full flows** | The tiny e2e set (D16's pyramid tip): hero journey, recovery flow, limit card, upgrade — against a real backend in the test environment | E2E |

### 17.2 Conformance rules (the architecture's self-checks, CI-enforced)

- **CT-C1 — Boundary conformance:** the §6 lint rules (CB1 deep-import ban, CB4 framework-free folders, LS1 split-graph integrity) run in CI as errors, not warnings. A boundary violation is a build failure — the architecture defends itself (D1 B-rule enforcement, mechanized).
- **CT-C2 — D6 consumer conformance:** the CT2 duties (unknown-field tolerance, unknown-code fallback, retry bounds, URL ephemerality, token persistence) are explicit test cases against the service fakes — the client proves its side of the contract every merge (D6 §18's two-sided mirror).
- **CT-C3 — Privacy conformance:** type-level assertions + runtime tests that snapshots and telemetry events contain no content-typed fields (CB5); the D4 PP5 no-pixels ban tested at the client's own storage seam (D16's assertion, client edition).
- **CT-C4 — Invariant conformance:** §11 rule 2's two invariants (local ops: zero network calls — asserted via fake-service call counts; cloud ops: canvas interactivity — asserted via the pending protocol's non-blocking contract) are named tests, not assumptions.
- **CT-C5 — Budget conformance:** the D5 §17.1 CI stage reads §14.1's chunk map (LS4) — this document's split structure *is* the budget report's schema. **Why conformance rules live here:** D16 implements tests; *what must always be true* is architecture — the rules are this document's clauses made executable (L1 §22 TE4's contracts-are-tested, applied to our own structure).

## 18. Failure modes and risk updates

### 18.1 Client-architecture failure modes

| # | Failure | Designed behavior | Where designed |
|---|---|---|---|
| CL-F1 | Tab crash / accidental close mid-edit | Snapshot survives (PS1's debounce bound = max loss); reopen → recovery offer with history (PS2, UR2) | §13; D1 F4 |
| CL-F2 | Snapshot refs TTL-dead at recovery | Degraded recovery: structure restores, dead refs as re-upload placeholders, honest scene | §13 PS3 |
| CL-F3 | Chunk load fails on flaky network | Loading scene → bounded retry → retry scene; critical path unaffected (already loaded) | §14 LS3, §16 |
| CL-F4 | Live gesture floods state/history | Preview channel isolates gestures from document commits (RC1); history stays clean | §15 RC1, §10 |
| CL-F5 | Undo after cloud completion re-costs quota | UR1: result refs persist in `refs`; redo re-applies free — quota never touched by history | §10 UR1 |
| CL-F6 | Poll loop leaks on backgrounded tabs | Visibility-aware suspension (§12.3); resume-poll on return | §12.3 |
| CL-F7 | Two tabs, one identity, divergent work | Snapshots are per-identity, last-writer-wins with generation counters; the recovery scene surfaces divergence honestly ("found newer work from another tab") rather than silent overwrite | §13 PS4's versioning, extended |
| CL-F8 | Framework upgrade/migration breaks UI layer | Layers 1–2 untouched by construction (CB4); migration cost confined to bindings + components (ADR-0002's exit class held) | §4, §6 |
| CL-F9 | Bundle growth by dependency creep | LS4's per-chunk CI report + D5's gates; every import is a visible spend (§3.3) | §14, D5 §18 |
| CL-F10 | Engine boundary violated by convenience code | CT-C1's lint/CI failure — the violation cannot merge | §17.2 |

### 18.2 Risk register updates (L4 intake on approval)

- **New: R-D7-1 — Editor complexity exceeds estimates** (Technical — the Architecture Plan's named #1 risk, now owned here): the engine + renderer + recovery triad is the MVP's deepest build. *Mitigation:* the layer architecture confines the hard parts to Layer 2 (testable in isolation, D16's fastest tier); §9's two-node model bounds MVP scope structurally; D12 buffers this work explicitly (the Plan's mandate); the §17 seams make incremental correctness checkable from the first week. Probability M / Impact H / Owner: Claude (build), Founder (scope decisions if buffers strain).
- **New: R-D7-2 — Canvas-2D misses frame budgets on RD-phone** (Technical/performance): §15.1's rendering bet awaits its measurement. *Mitigation:* the drawing-interface seam makes a WebGL adapter the designed escape (not a redesign); RC2's DPR cap and RC1's preview channel are the first levers; the D5 §17.4 physical pass verifies early (first milestone with a canvas). Probability L-M / Impact M / Owner: Claude.
- **R-D5-2 linkage:** the adjustment row's preview-tier fallback (§11) is the designed response if RUM shows RN-4G/RD-phone reality harsher than profiled — capability holds, smoothness tiers (L1 §12 PE2's shape, pre-decided).

## 19. Decisions summary and downstream consumption

| # | Decision | Rationale anchor | Consumed by |
|---|---|---|---|
| D7-1 | Five-layer architecture with one-way imports; framework stops at Layer 3's floor | §4; L1 §9, ADR-0002's exit | D13 (L4 residents), D16 (CT-C1), D12 |
| D7-2 | Binding folder structure with per-store file convention; scenes as first-class folder | §5; L1 §21 MT3 | Build phase, D14 (prompt targets) |
| D7-3 | Framework-free engine behind one interface — the suite seam | §3.1, §9, CB1; D1 §21 | Future suite modules, D16 |
| D7-4 | Two-node document model with refs indirection; deterministic, serializable, bounded | §9.1 EN1–EN2; L1 §5 S2 | D6 §13.1's composition, §13's snapshots |
| D7-5 | Operations as data; pending protocol for cloud work; engine job-ignorance | §9.3–9.4; L1 §5 S4 | D3's client half, D13 (wait scenes) |
| D7-6 | Operation-replay undo with checkpoints; cloud completions in history, waits not; snapshot-persisted history | §10; L1 §19 EH4 | D13 (undo UI), D16 (property tests) |
| D7-7 | Closed local-vs-cloud matrix with preview-tier degradation pattern | §11; D1 §8, D5 D5-6 | D16 (CT-C4), D5's rows |
| D7-8 | One API client with result-types; one retry engine; visibility-aware polling; separate bytes service | §12; D6 §17, L1 §21 MT3 | D16 (CT-C2), D10 (events) |
| D7-9 | Reference-only snapshots; offered recovery; TTL-honest degradation; versioned migration | §13; L1 §14 RE1, §7 | D13 (recovery scene), D16 |
| D7-10 | Intent-boundary split map; polite prefetch; per-chunk budget reporting | §14; D5 §10 | D5 §17.1, D11 (CI) |
| D7-11 | Canvas-2D with preview channel, DPR cap, and the renderer seam as WebGL escape | §15; L1 §25 TS5, CP4 | D16 (golden images), R-D7-2 |
| D7-12 | One failure router with the complete D6-code mapping; work-survives-every-row | §16; L1 §14, §19 | D13 (every scene), D16 (table tests) |
| D7-13 | Eight testing seams + five conformance rule families | §17; L1 §22 | D16 (the suite's structure) |

**Deliberately left open:** every visual/copy decision (D13); signal primitive, lint tooling, worker usage in export, IndexedDB wrapper (build-phase selections inside these contracts, L2-logged); checkpoint interval K, debounce windows, DPR cap value (config, measurement-tuned per L1 CP4); PWA/offline packaging (post-MVP, §2).

## 20. Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 0.1.0 | Draft — awaiting founder approval | — | 2026-07-20 | Initial complete draft; owns the Architecture Plan's #1 technical risk (R-D7-1) |

## 21. Changelog

- **v0.1.0 (2026-07-20)** — Initial complete draft of D7, the client architecture. Six-commitment philosophy (engine-over-framework; unidirectional flow; bundle-as-budget; local truth/server facts; scenes-as-architecture; boring-everywhere with two named cleverness zones). Five-layer architecture with one-way imports and framework-free Layers 1–2. Binding folder structure with per-store conventions and first-class scenes. Five client boundary rules (CB1–CB5) with mechanical enforcement including the content-free persistence/telemetry ban. State management: plain stores with actions/selectors over a state framework (bytes + ceremony refused), four-class state classification driving persistence rules, SM1–SM4 including no-optimistic-server-facts. The edit engine: two-node document model with refs indirection, deterministic and serializable (EN1–EN2), operations-as-data in three families, and the pending protocol keeping the engine job-ignorant — the suite seam delivered. Undo/redo: operation-replay with checkpoints, UR1–UR3 including quota-safe history and snapshot-persisted stacks. The local-vs-cloud matrix's client half with the closed-matrix rule and preview-tier degradation pattern. API integration: one typed client with result-types, one retry engine honoring D6's catalog-as-policy, visibility-aware job polling, and the separate bytes service with resume and URL-ephemerality handling. Session persistence: reference-only debounced snapshots, offered recovery with history, TTL-honest degraded recovery, versioned forward-migration. Loading: five-chunk intent-boundary split map with polite prefetch and per-chunk CI reporting. Rendering: Canvas-2D with the preview channel, DPR cap, full-repaint-first discipline, and the renderer seam as the measured WebGL escape. Error handling: one failure router with the complete D6 §16 mapping, work-survives-every-row, never-modal-unless-blocking, and effectiveness telemetry. Eight testing seams and five conformance rule families (CT-C1–C5). Ten failure modes; two new L4 risks including ownership of the Plan's #1 technical risk. Thirteen decisions summarized with downstream consumers. Written under D0 standards, L1 principles, and D1–D6/D15's architecture; awaiting founder review.

END OF D7

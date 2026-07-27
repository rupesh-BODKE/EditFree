# D9 — Client State Management & Data Flow

> **The truth-flow constitution.** This document deepens D7's state layer into a complete architecture: the philosophy, categories, ownership hierarchy, store topology, action/data-flow contracts, and the rules that keep every rendered fact traceable to its source. D7 placed state in the client's structure; D9 governs how state *behaves*.

| Field | Value |
|---|---|
| **Document ID** | D9 |
| **Title** | Client State Management & Data Flow |
| **Type** | Contract (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 2 — Contracts |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [D0 Documentation Standards](D0-documentation-standards.md) · [L1 Engineering Principles](../living/L1-engineering-principles.md) · [D4 Data & Privacy](D4-data-privacy.md) · [D5 Performance Budgets](D5-performance-budgets.md) · [D6 API Contracts](D6-api-contracts.md) · [D7 Client Architecture](D7-client-architecture.md) · [D8 UI Architecture & Design System](D8-ui-design-system.md) |
| **Downstream** | D13 (surfaces render these states) · D16 (state/flow tests) · D12 (build sequencing) · D14 (prompt cards target these conventions) |
| **Last updated** | 2026-07-20 |

**Numbering note.** The Architecture Plan v2.0 slotted D9 as the security baseline; that design's substance is unaffected and is re-homed under a new document ID at this document's approval (L2 entry records the renumbering — the same visible-change discipline as D8 §1.1's note; D0 §21).

---

## Table of contents

1. [Purpose](#1-purpose)
2. [State philosophy](#2-state-philosophy)
3. [State categories](#3-state-categories)
4. [Ownership model](#4-ownership-model)
5. [Store topology](#5-store-topology)

*(Table of contents extends as subsequent parts of this document are drafted.)*

---

## 1. Purpose

### 1.1 Why D9 exists

D7 decided state's *place* (Layer 3, five store folders, actions-as-write-path) and its founding rules (SM1–SM4, the four-class table). Those decisions are load-bearing but compressed — a paragraph per rule, sized for an architecture overview. D9 exists because state is where client codebases actually die: not in components (visible, reviewable) but in the invisible web of who-changed-what-when that grows one convenient shortcut at a time until no session can debug another's behavior. A two-person team with a memoryless maintainer (L1 §21's premise) needs state law precise enough that *every* future state question — "where does this live?", "who may write it?", "why did this render?" — has a written answer before it's asked. This document is that law: D7 §7 expanded from founding rules into a complete, testable architecture, changing none of D7's decisions (D0 §21's no-silent-amendment — where this document sharpens a D7 rule, it cites it; where D7 already decided, this document defers).

### 1.2 Relationship with D6, D7 and D8

**D6 is upstream truth:** every server fact in the stores arrives shaped by D6's contracts (envelopes, echoes, states, codes) — D9 governs what happens to those facts *after* the service layer returns them (D7 §12's client hands results to actions; D9 owns the actions' law). **D7 is the host:** the layer model (§4), folder structure (§5), boundary rules (CB1–CB5), and state rules (SM1–SM4) are this document's fixed frame — D9 operates entirely inside them. **D8 is the consumer:** its data states (§6's family) render what D9's stores hold; its piping law (D8 §6.2) is the D9→UI contract seen from the UI's side. The three documents form the truth pipeline: **D6 shapes it → D9 holds and flows it → D8 renders it.**

### 1.3 Scope

The state architecture's complete law: the philosophy (§2); the category system with lifetimes and forbidden behaviors (§3); the ownership hierarchy (§4); the store topology — every store's responsibility, relationships, and dependencies (§5); the action and data-flow contracts (subsequent parts: flow patterns, async/job flow state, selector law, persistence integration, testing); and the conformance rules D16 enforces over all of it.

### 1.4 Non-goals

Not a state-library selection (D7 §7.1 decided: plain reactive stores, no framework; the primitive choice is a build-phase L2 entry); not the engine's internal design (D7 §9–§10 own the document model and history — D9 governs the *editor store that binds* the engine, never the engine itself); not the persistence service's mechanics (D7 §13 owns snapshots; D9 owns *which state classes* may reach it); not server-side state (D1/D4's domain); not UI behavior or rendering (D8's domain — D9 stops at the selector boundary).

### 1.5 Architectural boundaries (the four-way distinction)

| Concern | Definition | Lives in | Governed by |
|---|---|---|---|
| **State architecture** | What facts exist, who owns them, how they change, who observes them | Layer 3 (stores/actions/selectors) | **D9** |
| **Business logic** | Domain rules: what an edit *means*, what operations do, what validity is | Layer 2 (engine, processing) + server (D1's modules) | D7 §9–§11, D3, D4 |
| **Rendering** | Turning state into pixels: components, canvas painting | Layer 4 + the renderer | D8, D7 §15 |
| **UI behavior** | Interaction grammar, focus, scenes, layout response | D8's Interaction/Layout layers | D8 §7–§10 |

The boundary law: state architecture *holds and flows* facts but never *interprets* them (interpretation is business logic — the engine decides what `crop` does; the store only holds the document the engine returned); rendering and UI behavior *observe* state but never *own* it (D8 §6's piping). A change that blurs these columns is a design defect regardless of how convenient (L1 §9 MA2's module discipline, applied across layers).

## 2. State philosophy

Ten permanent principles. Each binds every store, action, and selector — current and future:

### SP1 — Single source of truth

**Intent:** every fact has exactly one authoritative home; everything else derives or renders from it.
**Reasoning:** duplicated state *will* diverge (the only question is when), and divergence renders as lies — two quota numbers, two selection states, two truths (D0 P5's documentation law, applied to runtime).
**Consequences:** one store owns each fact (§4's matrix); copies are forbidden (derive via selectors — SP5); the same fact needed twice means one owner and one subscription, never two writers; D16 can assert ownership statically (§4's registry).

### SP2 — Predictability

**Intent:** given a store's state and an action, the next state is knowable — by a reader, a test, and a debugger alike.
**Reasoning:** the memoryless maintainer (L1 §21) debugs by reconstruction; reconstruction requires determinism (D7 EN2's engine determinism, extended to the whole state layer).
**Consequences:** no hidden inputs in actions (time, randomness, and environment enter as explicit arguments — testability's twin, SP9); no action fires from within a render; effect timing is explicit (§flow contracts); the SM3 ring buffer can replay any session's state story.

### SP3 — Explicit ownership

**Intent:** every fact's owner is written, findable, and singular (§4's model).
**Reasoning:** "who may change this?" answered by convention fails under pressure; answered by registry it holds (D1 B2's one-writer rule — the client edition, now with a map).
**Consequences:** the ownership matrix (§4) is normative; a new fact declares its owner at design time (PP1's pattern from D4, state edition); cross-owner writes are lint/test defects (D7 CB2's enforcement).

### SP4 — Immutable updates

**Intent:** state transitions replace references; nothing mutates in place.
**Reasoning:** immutability is what makes change *detectable* (reference equality drives cheap subscriptions — D7 §9.2's economics), history *possible* (D7 §10), and sharing *safe* (no spooky action at a distance — L1 §14's work-is-sacred at the memory level).
**Consequences:** stores expose read-only views; actions commit new references; deep mutation of held objects is a defect class D16 asserts against; structural sharing keeps the cost negligible at our state sizes.

### SP5 — Derived over duplicated

**Intent:** anything computable from owned facts is computed, never stored (D7 SM4, elevated to philosophy).
**Reasoning:** stored derivations are cached lies-in-waiting — every write to the source must remember every copy, and one forgotten copy is a rendered falsehood.
**Consequences:** selectors are the derivation layer (§selector law); memoization is a measured optimization (L1 CP4), not a default; "should this be a field or a selector?" defaults to selector unless the computation is measured-hot.

### SP6 — Event-driven flow

**Intent:** state changes because a *named thing happened* — a user intent, a server response, a system event — never because code "set a value" ambiently.
**Reasoning:** named causes are the debugging currency (SM3's buffer is only useful if entries mean something) and the test vocabulary (D16 fires events, asserts outcomes).
**Consequences:** actions are named for their cause (`quotaEchoReceived`, `cutoutRequested`), not their effect (`setQuota` is a banned shape — it names a write, not an event); one event may update multiple stores through one action (the orchestration lives in the action, visibly — D7 CB2); flows are traceable cause→commit chains (§flow contracts).

### SP7 — Minimal persistence

**Intent:** state persists only when its loss would betray the user (work state) or their preferences; everything else reconstructs (D7 §7.2's persistence column, as principle).
**Reasoning:** every persisted byte is a migration obligation (D7 PS4), a staleness risk (persisted server facts lie — D7's classification), and a privacy surface (D4's clocks reach the client too — CB5).
**Consequences:** persistence is opt-in per category (§3's table), never default; the persist service's schema is versioned and content-free (D7 §13); "should this persist?" defaults to no.

### SP8 — Honest state

**Intent:** the stores never claim what the system doesn't know: unknown is represented as unknown (not defaulted), stale is marked stale, in-flight is in-flight — and the UI renders that honesty (D8 §6's vocabulary exists because these distinctions exist here).
**Reasoning:** the product's entire positioning is no-ambush truth (D15 O-3); a store that defaults unknown quota to `5` or renders stale as fresh manufactures the ambush internally.
**Consequences:** server-fact stores model `unknown | loading | known(value, at) | error(code)` explicitly — never bare values with implicit freshness; optimistic updates exist only for work state (D7 SM1/SM2's split); staleness windows are explicit where they matter (quota's midnight boundary — D6 C-F4's client half).

### SP9 — Testability

**Intent:** every state behavior is assertable without UI, network, or timers — stores and actions test as pure orchestration over fakes (D7 §17's seams).
**Reasoning:** state is the highest-leverage test surface in the client (every UI behavior sits on it — L1 §22 TE2's critical-path logic) and the cheapest to test *if* designed for it; untestable state architecture is untested state architecture.
**Consequences:** actions receive services as injectable dependencies (D7 CB3's interface-consumption makes this free); clocks and IDs inject (SP2); every flow contract (§flow parts) names its test shape; D16's state tier runs in milliseconds.

### SP10 — Performance awareness

**Intent:** the state layer's cost model is explicit: subscriptions are narrow (D8 PR-1), updates batch where the platform allows, and no state design forces render storms.
**Reasoning:** state architecture is invisible in profiles but present in every frame — a chatty store janks RD-phone through a thousand innocent subscriptions (D5 §12's budgets are the state layer's ceiling too).
**Consequences:** high-frequency signals (gesture previews) bypass stores by design (D7 RC1's preview channel — state holds *commits*, not *motion*); store granularity follows subscription patterns (§5's topology — one mega-store forces wide subscriptions; five domain stores keep them narrow); batch-commit is the multi-store action's default (§flow contracts).

## 3. State categories

The permanent category system — D7 §7.2's four classes, refined to eight categories with full contracts (each D7 class maps to its categories; no re-classification, only resolution):

| Category | D7 class | Purpose | Lifetime | Ownership (§4) | Storage | Forbidden behaviors |
|---|---|---|---|---|---|---|
| **Server state** | Server facts | The server's authoritative facts, held for rendering: quota, session identity, project list, job records | Until superseded by a fresher response or bootstrap | Domain stores (session/quota/jobs) | Memory only | Persisting (SP7); optimistic mutation (D7 SM1); client-side derivation of server-owned values (no client quota math — D6 §3.4) |
| **Client state** | Work state | The user's work: the engine document, refs, pending ops | Session + snapshot survival (D7 §13) | Editor store (binding the engine) | Memory + snapshot | Pixels in state (CB5); bypassing the engine interface (D7 CB1); direct mutation (SP4) |
| **UI state** | Interaction state | Ephemeral interface condition: panels, dialogs, active tool, scene stack | Discarded on unload (a fresh view is correct — D7 §7.2) | UI store | Memory only | Persisting (except the pref slice); holding anything another category owns (the junk-drawer anti-pattern — §5) |
| **Session state** | Server facts (identity slice) | The identity ladder's client view: rung, token presence, account surface | Token: durable (D6 §10.1's client rule); state: until bootstrap | Session store (+ token in durable storage via the persist service) | Memory + token-only durable | Storing credentials beyond the token; caching identity claims past `AUTH_INVALID` (D6's renewal flow) |
| **Temporary interaction state** | Interaction state (high-frequency slice) | In-gesture values: drag deltas, preview adjustments, hover targets | The gesture (milliseconds–seconds) | Interaction layer systems (D8 §7) + preview channel (D7 RC1) | **Never enters stores** | Store commits per gesture frame (SP10 — the flood this category exists to prevent); history entries (D7 §10's commit-only law) |
| **Derived state** | — (computed) | Everything computable: can-undo, remaining-quota display, export readiness, scene selection inputs | Computed per read (memoized only when measured — SP5) | Selectors (owned by the source store's module) | None (computed) | Storing (SP5); selectors with side effects (read-only law); cross-store writes disguised as derivation |
| **Cached state** | Server facts (freshness-annotated) | Server responses held beyond immediate render with *explicit* staleness: the project list between visits, quota between echoes | Until TTL/invalidation event (per-fact policy, §flow parts) | The owning domain store (cache-ness is an annotation, not a location) | Memory only | Treating cache as truth (SP8's staleness marking); inventing TTLs per call site (policy lives with the store); persisting (SP7 — refetch is the recovery) |
| **Persistent state** | Work state + preferences | What survives unload: the snapshot (document, history, ref table) and the pref slice (last preset, dismissed hints) | Snapshot: until superseded/expired (D7 PS3); prefs: durable | Persist service (written *only* via its protocol — D7 §13) | Durable store | Server facts (SP7); content bytes (CB5); writes outside the debounced protocol (D7 PS1) |

**Category law:** every field in every store declares its category at creation (a code-comment convention + the D16 registry check — PP1's pattern); a field that fits no category is a design conversation, not a ninth category by drift (§4's amendment rule). **Why eight and not four:** D7's classes answered "does it persist?"; the categories answer the daily questions — "may this enter a store at all?" (temporary interaction: no), "is this truth or copy?" (cached: copy, marked), "computed or held?" (derived: computed) — the resolution debugging actually needs.

## 4. Ownership model

### 4.1 The hierarchy

```mermaid
graph TB
    subgraph SERVER["Server (D1's modules — the root truth for server state)"]
        SRV["D6 contracts: the only channel"]
    end
    subgraph L1S["D7 Layer 1 — Services (hold nothing, transport everything)"]
        API["API client · bytes · persist · telemetry"]
    end
    subgraph L3S["D7 Layer 3 — Stores (own all held client truth)"]
        SESS["Session store"]
        QUOTA["Quota store"]
        JOBS["Jobs store"]
        EDIT["Editor store"]
        UIS["UI store"]
    end
    subgraph L2S["D7 Layer 2 — Engine (owns document meaning)"]
        ENG["Engine: the document's business truth"]
    end
    subgraph L4S["D7 Layer 4/5 + D8 — UI (owns nothing, observes everything)"]
        COMP["Components · scenes · layout"]
        INTX["D8 Interaction systems (own temporary interaction state only)"]
    end

    SRV -->|"responses via actions"| SESS & QUOTA & JOBS
    EDIT <-->|"binds via interface (CB1)"| ENG
    SESS & QUOTA & JOBS & EDIT & UIS -->|"selectors (read-only)"| COMP
    INTX -->|"commits on gesture end"| EDIT
    API -.->|"results to actions, never to stores"| L3S
```

*Caption: ownership flows. Server truth descends through actions into domain stores; the engine owns document meaning with the editor store as its binding; the UI observes through selectors and owns nothing durable; the Interaction systems own only the gesture-lifetime slice, committing through actions at gesture end.*

### 4.2 The ownership matrix

| State | Owner (sole writer) | May modify | May observe | Forbidden transfer |
|---|---|---|---|---|
| Identity/session view | Session store | Its actions (from D6 §10 responses) | All layers via selectors | UI may never infer rung from side signals (render the store) |
| Quota facts | Quota store | Its actions (echoes + `GET /v1/quota` — D7 SM1) | All | No other store may hold quota numbers (SP1 — jobs store reads via selector) |
| Job records | Jobs store | Its actions (submission/poll/terminal responses) | All | The editor store never holds job state (it holds *pending ops* — the engine-side view, D7 §9.4; the token links them) |
| Engine document + history | Engine (via editor store binding) | Engine operations through editor actions only | All via editor selectors | Components never call the engine directly (D7 CB1 — the store is the door) |
| Pending cloud ops | Editor store (document's `pending` — D7 §9.4) | The job flow's actions (begin/complete/fail) | All | Jobs store holds job truth; editor holds document-pending truth; neither mirrors the other (linked by opToken, joined in selectors) |
| Panels/dialogs/tool/scene stack | UI store | UI actions (fired by components/router) | All | Feature state hiding in UI store (the junk drawer — §5's topology review catches) |
| Gesture-lifetime values | D8 Interaction systems | The owning system, in-gesture | The preview channel (render-only) | Entering any store before gesture end (§3's law) |
| Preferences | UI store (pref slice) | Pref actions | All | Anything non-preference riding the pref slice into persistence |
| Snapshot content | Persist service (as writer of record) | The persistence protocol only (D7 PS1) | Boot/recovery flow | Any store writing durable storage directly (one door — D7 CB3) |

### 4.3 Ownership rules

- **OM1 — Ownership is singular and registered.** The matrix is the registry; additions amend it (this document, MINOR) before code. **Why:** SP3's promise is only as good as the registry's completeness.
- **OM2 — Observation is universal, modification is exclusive.** Any layer may *read* any store through selectors (no read gatekeeping — hoarding reads breeds duplicate state); only the owner's actions write. **Why:** asymmetry is the model — cheap reads, guarded writes (D1 B2's shape).
- **OM3 — Ownership never transfers at runtime.** No "temporarily the dialog owns quota display state" — if a surface needs writable state, it owns *its own* UI-category state referencing the source by selector. **Why:** runtime transfers are where ownership models quietly die (the lease that never ends).
- **OM4 — The engine boundary is bidirectional but asymmetric.** The editor store is the engine's *only* client-side voice (writes go in as operations; state comes out as documents) — the engine never reaches outward (D7 §9.4's job-ignorance), and nothing reaches around the store into the engine (CB1). **Why:** the suite seam's integrity (D1 §21) depends on this door staying single.

## 5. Store topology

### 5.1 The topology decision: five domain stores, no root store

EditFree's state layer is **five peer stores** (session, quota, jobs, editor, ui — D7 §5's folders, confirmed as the permanent set) with **no root store, no global state tree, and no store-of-stores**. Cross-store coordination lives in *actions* (which may orchestrate several stores in one named event — SP6), and cross-store *reads* live in selectors that compose peer selectors. **Why no root:** a root store is a framework's need (single-dispatch architectures), not ours — it recreates the wide-subscription problem SP10 exists to prevent (every root subscriber re-evaluates on any change), adds a layer with no owner-answering power (§4's matrix already answers everything a root would), and violates the plain-stores decision's spirit (D7 §7.1 — machinery without a driver). **Why five and not more:** each store maps to one truth domain with one server counterpart or one client concern; splitting finer (a store per endpoint) fragments flows that commit together; merging coarser (app store) widens subscriptions. The set grows only with new truth *domains* (a suite module's store — §5.4), never for convenience.

### 5.2 The stores

| Store | Responsibility (the one truth it holds) | Primary categories (§3) | Server counterpart (D6) | Key relationships |
|---|---|---|---|---|
| **Session store** | Who am I here: rung, account surface, token presence, bootstrap status | Session state, server state | `/v1/sessions/*` (§10) | Upgrade event re-keys editor refs (the D4 §11.2 client half — orchestrated in the upgrade action, touching session + editor) |
| **Quota store** | The cap truth as last served: the D6 §15.1 shape + freshness | Server state, cached (freshness-marked) | Quota echoes + `/v1/quota` | Written by *any* action that receives an echo (the echo-commit is one shared helper — every counted-op action routes through it); read by submit-gating selectors |
| **Jobs store** | Active and recent job records: states, tokens, poll bookkeeping | Server state | `/v1/jobs/*` (§12) | Terminal transitions fire editor's complete/fail actions (§4's opToken link); poll loop lives in its actions (D7 §12.3) |
| **Editor store** | The engine binding: current document, history controls, pending ops, ref table | Client state | — (the engine is local truth) | The only engine door (OM4); snapshot source (D7 §13); receives upload/job outcomes as operations |
| **UI store** | Interface condition: panels, dialogs, tool, scene stack, prefs slice | UI state, persistent (prefs only) | — | Scene stack written by the failure router (D7 §16); observes others only via selectors (never mirrors their facts) |

### 5.3 Dependency law

Stores never import each other's *stores* (state isolation — SP1's enforcement); actions may import multiple stores' *action/commit surfaces* (orchestration is their job); selectors may compose multiple stores' *selectors* (derivation is theirs). The dependency direction that is banned outright: **store definitions importing anything above Layer 3** (D7 §4's law, restated at the topology level) and **selectors importing actions** (reads never trigger writes — SP9's purity). D16 asserts all three statically (the D7 CT-C1 family, extended).

### 5.4 Growth rule

A new store requires: a new truth *domain* (not a new screen), its §3 category mapping, its §4 matrix rows, and a D9 amendment (MINOR) — the same shape suite modules will use (a Templates module arrives with a templates store, its D6-extension counterpart, and its matrix rows; the topology absorbs it without touching the five — D1 §21's additivity at the state layer). **Why the ceremony:** stores are the state layer's modules; module sprawl is state sprawl (L1 §5 S3 at the topology level).

## 6. Action architecture

### 6.1 What an action is

An action is **the unit of state change**: a named function, exported from a store's `actions.ts` (D7 §5), that responds to exactly one event class (SP6) by orchestrating services and committing store updates. Actions are the *only* write path (D7 §7.1); everything else — components, selectors, services, the engine — is structurally incapable of changing held state. An action's signature is its contract: named for its cause, typed inputs, injectable dependencies (SP9), no return value beyond an optional result-for-caller (actions communicate primarily by committing state — the UI reacts to the state, not to return values).

### 6.2 Responsibilities and lifecycle

An action's lifecycle is fixed: **(1) receive** the event's payload (already typed — D6's shapes arrived through the service layer's parsing, D7 §12.1); **(2) orchestrate** — call services (through interfaces), consult current state (through selectors), invoke engine operations (through the editor binding); **(3) commit** — write the outcome to its store(s) as new references (SP4), batched (§6.5); **(4) emit** — the SM3 ring-buffer entry and any D10 telemetry event (content-free, CB5). Nothing else: actions never render, never navigate (the router reacts to state), never listen (events *invoke* actions; actions don't subscribe — subscription loops are the deadlock factory).

**Rationale:** a fixed lifecycle makes every action reviewable against one shape (L1 §21 MT3) and testable with one harness shape (SP9: inject fakes → fire → assert commits + emissions).

### 6.3 Action classes

| Class | Definition | Rules |
|---|---|---|
| **Synchronous** | Pure orchestration + commit (no awaits): local operations, UI state changes | Commit before return; a sync action that grows an await is reclassified (its callers re-audited — sync/async is contract, not detail) |
| **Asynchronous** | Awaits service results: every D6 call, engine operations that defer to processing | Commit an *in-flight marking* before the await where the UI must know (SP8's honest state — `loading`/pending); commit the outcome after; never leave the in-flight mark on a thrown path (§6.6) |
| **Composite** | One user event, multiple stores: the upgrade (session + editor re-key), job terminal handling (jobs + editor + quota via echo) | One composite action owns the whole event (never chained actions calling actions — §6.7's ban); commits are batched to one notification where stores' primitives allow (SP10); the composite lives in the store folder of its *primary* domain, importing peers' commit surfaces (§5.3) |

### 6.4 Action ownership

Each action belongs to exactly one store folder (its primary domain — where its main commit lands); the §4 matrix extends naturally: an action may *commit* only to stores whose commit surfaces it legitimately imports (§5.3), and every such import is visible at the file head — the orchestration map is the import list. **Rationale:** "which code can touch quota?" must be answerable by grep (L1 §21 MT4) — folder ownership plus explicit imports makes the answer mechanical.

### 6.5 Transaction boundaries

A **transaction** is one action's commit set: all commits between an action's first and last write are one logical change. Rules: **TX1** — commits within an action batch into the fewest notifications the store primitive allows (subscribers see the final shape, not intermediate frames — SP10; a half-committed composite rendering for one frame is a visible lie, SP8). **TX2** — an action either completes its commit set or leaves state unchanged-plus-error-marked (no partial commits abandoned mid-set; the try/commit structure makes the failure path explicit — §6.6). **TX3** — cross-store composites order commits so any observable intermediate state is *safe* even where batching fails (the platform may notify between stores): the ordering rule is *facts before flags* (commit the data, then the status that announces it — a subscriber seeing the flag can trust the data exists). **Rationale:** the client has no database transactions; discipline substitutes — TX1–TX3 are the affordable 90% of atomicity (L1 §5's proportionality; the remaining 10% — true multi-store rollback — is machinery our state sizes don't justify).

### 6.6 Failure handling

Actions receive failures as *values* (the service layer's result types — D7 §12.1; engine boundary errors as caught exceptions converted at the binding). The action's failure duties: **(1)** clear any in-flight marking it set (SP8 — no orphaned `loading`); **(2)** commit the error state its store models (`error(code)` — §2 SP8's shape); **(3)** route the failure to D7 §16's router *when user-visible* (the action decides visibility: a background prefetch failure commits silently; a submit failure routes); **(4)** emit the failure's telemetry (D7 EH-C3). Thrown exceptions escaping an action are programmer errors — caught by the binding's boundary (D7 §16.2's last row), never used for control flow. **Rationale:** L1 §19 EH3's policy-as-data, client edition — failures flow through the same typed channels as successes, so every failure path is testable (SP9) and none is invisible.

### 6.7 Forbidden action patterns

**Action-calls-action** (composites own their whole event; chains hide the orchestration map — the cause→commit trace shatters). **Set-style actions** (`setX(value)` — SP6's ban: the event name is the documentation). **Fire-and-forget awaits** (unawaited promises inside actions — failures vanish; every await's outcome commits or routes). **Commits from callbacks that outlive the action** (an action's writes end when it ends; long-lived subscriptions belong to the poll loop's designed shape — §10's job flow — never ad-hoc callbacks). **Reading DOM or rendering concerns** (§1.5's columns). **Conditional commits on stale reads** (re-read current state at commit time where the await could have raced — the check-then-act discipline; D16's race tests target exactly these). **Rationale per ban:** each names a real bug factory; the list is the review checklist's state section (GV-6's pattern, D9 edition).

## 7. Event flow

### 7.1 Event classes and their entry points

| Class | Source | Enters the state layer via | Examples |
|---|---|---|---|
| **User events** | Components/Interaction systems (D8) | The component's bound action | `cutoutRequested`, `toolSelected`, `projectSaveRequested` |
| **System events** | Platform: visibility, online/offline, unload | The Shell's system bindings → dedicated actions | `tabHidden` (poll suspension — D7 §12.3), `beforeUnload` (snapshot flush — D7 PS1) |
| **Server events** | D6 responses (there is no server push at MVP — D1 §9's polling decision means all "server events" arrive as response payloads) | The awaiting action's continuation | `quotaEchoReceived`, `jobStateObserved`, `sessionUpgraded` |
| **Engine events** | Engine subscription (D7 §9.2) | The editor store's binding (the *one* subscription — OM4) | `documentCommitted` (drives render + snapshot scheduling) |
| **Router events** | D7 §16's failure router | Router → UI store's scene actions | `sceneSelected(limitCard)`, `toastRequested` |

### 7.2 The canonical flow shape

```mermaid
graph LR
    EV["Event<br/>(user · system · server · engine · router)"] --> ACT["Action<br/>(one owner, §6)"]
    ACT -->|"orchestrate"| SVC["Services / Engine<br/>(via interfaces)"]
    SVC -->|"results as values"| ACT
    ACT -->|"batched commits (TX1)"| ST["Store(s)"]
    ST -->|"notify (reference change)"| SEL["Selectors"]
    SEL -->|"narrow subscriptions"| UI["Components / Scenes (D8)"]
    UI -->|"user intent"| EV
    ACT -.->|"ring buffer + telemetry"| OBS["SM3 / D10"]
```

*Caption: the one loop. Every state change in EditFree traverses this cycle — no shortcuts, no side doors. The dotted edge is observability, not flow.*

### 7.3 Propagation and ordering rules

- **EV1 — One event, one action.** Every event class maps to exactly one entry action (the §7.1 table's pattern); an event needing two stores gets one composite (§6.3), never two parallel actions racing. **Rationale:** parallel handlers for one cause reintroduce ordering ambiguity — the single-action rule makes event ordering *action* ordering, which JavaScript's run-to-completion already serializes.
- **EV2 — Fan-out happens at commit, not at dispatch.** An event's consequences spread through *subscriptions* (many components observe the committed change), never through event re-broadcast (no client-side event bus, no action-emits-event-triggers-action cascades). **Rationale:** subscription fan-out is declarative and inspectable (who subscribes is greppable); event-bus fan-out is the untraceable cascade SP2 bans (and the bus itself is machinery without a driver — L1 §5 S3).
- **EV3 — Fan-in converges at the store.** Multiple events affecting one fact (quota echoes from every counted response — §5.2's shared helper) converge through their actions on the single owner; last-commit-wins with freshness guards where responses can race (the echo commit compares served-at ordering where D6 provides it — stale responses never overwrite fresher state; SP8's staleness discipline). **Rationale:** convergence at the owner is what SP1 buys — race resolution lives in exactly one place per fact.
- **EV4 — Event naming is cause-grammar.** `nounVerbed`/`nounVerbRequested` (past tense for happened facts, `Requested` for intents entering async flows); the name states the cause precisely enough that the SM3 buffer reads as a story. **Rationale:** SP6's debugging currency — naming is the API of the ring buffer.
- **EV5 — Event contracts are typed payloads.** Every event's payload type lives beside its action (the `actions.ts` exports both); payloads carry facts, never store references or callbacks. **Rationale:** events as plain data keep the flow serializable (SM3's replay; D16's fixtures are event lists).

## 8. Selector architecture

### 8.1 Purpose and the read-only law

Selectors are the **only read path** from stores to consumers (D7 §7.1): pure functions from store state to values, exported from each store's `selectors.ts`. **Why read-only is absolute:** the moment reads can write (a selector that lazily fixes state, logs, or triggers fetches), every render becomes a potential mutation — SP2's predictability dies at the hands of its observers (render-driven writes are the classic infinite-loop factory), and SP9's testability dies with it (reads with effects can't be asserted freely). A selector that "needs" to write is an action wearing the wrong hat — the fetch-on-read pattern becomes an explicit action fired by the surface's mount (visible, testable, D8 §6's Loading state rendered honestly).

### 8.2 Ownership and composition

Each selector belongs to its primary store's module (§4.2's ownership extended: the quota selectors live with the quota store). **Cross-store selectors** — the joins (§4.2's opToken link: `pendingOpWithJobState`, joining editor's pending and jobs' records) — live with the store that owns the *subject* (the pending-op join is editor-owned: its subject is the document's pending work). Composition: selectors compose selectors (never raw store internals of peers — the peer's selector is its read contract); composition depth is bounded by readability, not rules (L1 §21 MT1 arbitrates in review). **Rationale:** selector ownership answers "where is the derivation for X?" the same way §4 answers ownership — by subject, findably.

### 8.3 Memoization philosophy

Unmemoized by default; memoized on measurement (SP5's consequence; L1 CP4). The economics: our stores are small and immutable — most selectors are cheap field access over reference-stable objects, where memoization's cache management *costs more* than recomputation. The exceptions that earn memoization: derived collections (sorted/filtered project lists), joins over changing inputs (the pending-op join during active jobs), and anything a D5 §12 frame-budget measurement names. Memoized selectors declare their equality semantics explicitly (reference vs shallow — implicit deep-equality is banned: it's a hidden O(n) per read). **Rationale:** default memoization is cargo cult at our scale — the philosophy keeps the cheap path cheap and makes the expensive path a documented decision (the same shape as D7 RC3's optimize-on-evidence).

### 8.4 Performance rules

- **SL1 — Narrow signatures.** A selector takes the smallest state slice serving it; components subscribe to the narrowest selector serving *them* (D8 PR-1's supply side). 
- **SL2 — No allocation storms in hot paths.** Selectors on render-critical paths (canvas-adjacent, per-frame-adjacent) return stable references for unchanged inputs (memoization's legitimate home) — a selector allocating fresh arrays per read on a hot path is a measured-and-fixed class (D16's render-count assertions catch the symptom).
- **SL3 — Selectors never block.** No expensive synchronous computation inline (heavy derivation moves to processing/idle work — D8 PR-7); the frame budget is the ceiling (D5 §12).

### 8.5 Forbidden selector behavior

Side effects of any kind (§8.1's law); importing actions (§5.3's ban); reading services, DOM, clocks, or randomness (selectors derive from *state* — anything else makes them unpredictable; time-dependent derivation takes the clock as a state-provided value, committed by the system-event actions); returning store-internal mutable references (SP4's read-only views); cross-layer knowledge (a selector that knows about components is upside down). **Rationale:** each ban preserves the property that makes selectors composable — purity; one impure selector poisons every composition above it.

## 9. Derived state

### 9.1 The derivation catalog

| Kind | Definition | Examples | Owner |
|---|---|---|---|
| **Computed values** | Direct transformations of owned facts | `remainingToday` display form; document node count; history depth | Source store's selectors |
| **Availability checks** | "Can this act now?" — the Disabled state's suppliers (D8 §6) | `canSubmitJob` (quota known + remaining > 0 + no blocking state); `canUndo`/`canRedo`; `canSave` (account rung + document non-empty) | The store owning the *limiting* fact (quota owns `canSubmitJob`; editor owns `canUndo`) |
| **Capability checks** | "Does this environment/rung support this?" — feature gating | `isAccountRung` (session); `supportsLocalExport` (the D7 §11 spike result, held as session-scoped fact) | Session/editor per subject |
| **Presentation helpers** | Formatting-adjacent derivation *below* the copy line | Expiry-remaining durations (from served `expiresAt` — D6 §9.1's rule: derive display from server truth, never re-derive the truth); progress-scene selection *inputs* | Source store; the *words* are D13's (D6 §3.4's boundary — selectors produce facts, components produce prose) |
| **Aggregation** | Multi-fact summaries | `hasActiveCloudWork` (any pending op); `sessionHasUnsavedWork` (drives the D7 PS2 recovery offer and D6 §13.1's save affordance) | The subject's store |
| **Cross-store derivation** | The joins (§8.2) | `pendingOpWithJobState`; `limitCardData` (quota + session rung for the upgrade line) | Subject's store (§8.2's rule) |

### 9.2 Lifetime, caching, invalidation

Derived state's lifetime is **the read** (computed per call; memoized instances live exactly as long as their inputs' references — §8.3); there is no invalidation machinery because there is no cache beyond memoization's input-equality (invalidation *is* the input reference changing — immutability's gift, SP4). The one nuance: time-dependent derivations (expiry countdowns) take "now" from a store-committed clock tick (a system-event action commits a coarse tick — minutes-class — for countdown displays), never from `Date.now()` in the selector (§8.5's ban). **Why this design:** cache-invalidation complexity is the classic derived-state tax — immutable inputs + per-read computation + measured memoization deletes the entire problem class at our scale (L1 §5 S4's deletion instinct).

### 9.3 Forbidden patterns

Derived state written back into stores (the SP5 violation that recreates duplication); availability checks inlined in components (`disabled={quota.remaining <= 0}` in a component re-implements `canSubmitJob` — the selector is the single truth; D16's audit greps for comparison logic in components); derivation chains crossing the copy line (selectors producing user-facing strings — D13's domain, D6 §3.4); "derived" state that consults services (that's a fetch, an action's job); presentation helpers that fork per call site (two components deriving expiry text differently — one selector, one derivation, per fact).

## 10. Flow contracts

The canonical flows — every state transition in EditFree instantiates one of these seven shapes. Each names its owning layers per transition (the [owner] annotations); D16 tests each contract as a scenario (SP9).

### 10.1 Request → Response (the simple read/write)

`intent [component/D8] → action fires [store's actions] → in-flight commit where user-visible (SP8) [action] → service call [D7 §12.1] → result value [service] → outcome commit + quota echo where present (§5.2's helper) [action] → notify → render [selectors→D8]`. Failures: §6.6's duties (clear in-flight, commit error, route if visible). Instances: session bootstrap, quota read, project list/open, deletion (with its D6 §14 receipt semantics rendered from the response).

### 10.2 Request → Job (the async submission — D6 §12.1's client half)

`intent → composite action [jobs-primary]: idempotency key generated once (D7 §12.2) → beginCloudOp commits document pending [editor commit surface] → in-flight + submit [service] → 202 job resource → job record commit [jobs] + quota echo commit [quota] → poll loop arms [jobs actions, D7 §12.3]`. The pending op and job record link by opToken (§4.2); the document stays interactive (D7 RC4). Failure at submit: `failCloudOp` [editor] + error commit [jobs] + router [if visible] — the §6.5 TX2 discipline keeping document and job views consistent.

### 10.3 Request → Local Commit (the instant path — D7 §11's local column)

`intent → sync action [editor] → engine operation (D7 §9.3) → new document reference → commit → notify → canvas render [D7 §15]`. No service, no network, frame-budget bound (D5 §12). The gesture variant: Interaction system holds temporary state (§3) → gesture end → this flow with the final values (D7 RC1's commit).

### 10.4 Job Completion (the poll-observed terminal — D6 §12.2)

`poll response observes terminal [jobs actions] → SUCCEEDED: result fetch via bytes [service] → completeCloudOp (result ref into document) [editor] + job terminal commit [jobs] + echo commit [quota] — one composite, facts-before-flags ordered (TX3) → notify → the magic renders`. FAILED: `failCloudOp` [editor] + terminal-with-error [jobs] + refund echo [quota] + router scene [UI store via router] — the refund visible in the same paint as the failure (D6's refund honesty, rendered atomically).

### 10.5 Error Flow (the router's contract — D7 §16)

`failure value at any action [§6.6] → visibility decision [action] → router input (typed failure) [D7 §16.1] → scene/toast selection [router] → UI store commit [router's actions] → scene renders [D8's scene tier]`. The error state itself lives with its subject store (§2 SP8's shape); the router owns only *presentation selection* — two commits, two owners, deliberately (the fact and its staging are different truths).

### 10.6 Cancellation Flow (the user's abort — D6 §12.4)

`cancel intent → action [jobs]: cancel call [service] → 200 terminal-FAILED(CANCELLED) + refund echo → the §10.4 FAILED convergence (same composite path — cancellation *is* a terminal observation, no special state shape)`. Racing a natural terminal: D6's `CONFLICT` returns current state → the action commits whatever terminal won (safe-repeat semantics absorbed — D6 §17.1). Gesture-level cancellation (Escape mid-drag) never reaches this flow: it dies in the Interaction system before any store commit (§3's temporary state; D8 §7.4).

### 10.7 Retry Flow (the recovery — D6 §17.3)

Transport-level retries live *inside* the service layer (D7 §12.2's engine — invisible to state: one action await, however many wire attempts). State-level retry — the user's "try again" on a FAILED job — is a *new* §10.2 flow (new admission, new key — D6 §17.2's intention semantics) against the still-live upload ref (D1 F2's reuse); the retry affordance's availability is a §9 availability check (`canRetryJob`: ref still live per expiry knowledge + quota permits). **Why two retry planes:** wire retries are reliability plumbing (the service's contract duty); user retries are new intentions (the state layer's event) — collapsing them double-charges or double-submits (the exact classes D6 §17's design exists to prevent).

## 11. Persistence integration

The state layer's side of D7 §13's protocol — who may reach the durable store, with what, under which law:

### 11.1 The persistence whitelist (what may persist)

Exactly three things, each already contracted: **(1) the snapshot** (document + history + ref table + schema version — D7 §13.1's shape, sourced from the editor store's client state); **(2) the pref slice** (UI store's preferences — last preset, dismissed hints; small, content-free, category-declared §3); **(3) the identity token** (session state's durable element — D6 §10.1's client rule, stored via the persist service's token compartment). **The blacklist is everything else, by default** (SP7's opt-in law): server state (refetch is the recovery — persisted server facts lie), UI state beyond prefs (fresh views are correct), temporary interaction state (never enters stores, let alone disk), derived state (recompute), cached state (its staleness annotation cannot survive a reload honestly — D4's clock knowledge would be stale too). **Why a whitelist, not guidelines:** persistence is where CB5's content ban, D4's clocks, and SP7's minimalism all converge — an enumerated list is testable (D16 asserts the persist service's input types against exactly these three; §14), guidelines are not.

### 11.2 Snapshot integration (the editor store's duty)

The editor store schedules snapshots (D7 PS1's debounce) from its commit notifications — the *store* schedules, the *persist service* writes (D7 CB3's one-door; §4.2's writer-of-record). The snapshot's content is the store's serializable projection (D7 EN1's `serialize()` + history stacks + ref table with expiry knowledge): the store must never hand the service anything outside the snapshot schema (type-enforced — the service's input type *is* the schema). Immediate-snapshot events (export, save, upgrade — D7 PS1's list) flow as explicit action calls to the same scheduling surface (no second path).

### 11.3 Preference persistence

Prefs write through the same service, different compartment (independent versioning — a snapshot schema change never breaks prefs and vice versa); pref writes are immediate (no debounce — they're rare and tiny); pref *reads* happen once at boot (committed into the UI store's pref slice; thereafter memory is truth and disk is backup — no read-through).

### 11.4 Versioning, migration, corruption

**Versioning:** every persisted compartment carries its schema version (D7 PS4); versions bump on shape change, with the same additive-preference as everywhere (L1 §27 BC2 — new optional fields don't bump; meaning changes do). **Migration philosophy:** forward-only, small, tested (D16's migration cases per bump — D7 PS4's rule); migrations run at boot before any store reads the result; an unmigratable version is *honestly discarded* (the recovery scene explains — D7 PS4), never best-effort-parsed (a half-migrated snapshot restoring corrupt work is worse than an honest loss; L1 §14's work-is-sacred cuts both ways). **Corruption handling:** parse/validate on read (the snapshot is untrusted input to the boot flow — deserialization failures, schema violations, and internal inconsistencies (refs referencing nothing, history referencing unknown nodes) all route to the discard-with-honest-scene path + a telemetry event (corruption rates are a defect signal — D10). **Why validate-on-read:** the durable store is outside our transaction discipline (browser eviction, disk issues, our own bugs across versions) — trust-on-read would import unknown state into a system whose whole design is known state (SP8).

### 11.5 Ownership summary

The persist service owns the disk (D7 §13); the editor store owns *when* snapshots happen and *what* they contain; the UI store owns pref content; the session store owns token lifecycle (write at mint/upgrade, clear at `AUTH_INVALID` terminal or account deletion — D6's flows); the boot flow (D7 §5's `boot.ts`) owns the read-validate-migrate-offer sequence. Five owners, one door, no ambiguity (§4's model, persistence column).

## 12. Synchronization rules

How client truth and server truth stay honestly aligned — the freshness architecture:

### 12.1 The synchronization model

EditFree has no bidirectional sync (no CRDTs, no offline queue, no merge engine — the MVP is a workbench with server facts, not a distributed document store; L1 §5 S2). Synchronization means four specific flows:

```mermaid
graph TB
    subgraph SERVER["Server truth"]
        SQ["Quota counters"]
        SJ["Job states"]
        SP["Projects"]
        SS["Session/identity"]
    end
    subgraph CLIENT["Client truth"]
        CD["Engine document<br/>(client-owned — never synced, only saved)"]
        CS["Snapshot<br/>(local recovery twin)"]
    end
    SQ -->|"echoes + GET (pull)"| QSTORE["Quota store"]
    SJ -->|"polls (pull)"| JSTORE["Jobs store"]
    SP -->|"explicit save (push) / open (pull)"| PSTORE["Projects via editor"]
    SS -->|"bootstrap (pull)"| SESSTORE["Session store"]
    CD -->|"debounced (D7 PS1)"| CS
```

*Caption: four pull-shaped server flows plus one local push (snapshot). The document itself never syncs — it is client truth that the user explicitly saves (D6 §13's chosen-act persistence). This asymmetry is the architecture.*

### 12.2 Freshness rules (per fact class)

- **SY1 — Quota:** fresh at every echo (activity-driven — D6 §7); staleness window = time since last commit, rendered honestly near boundaries (the midnight-crossing rule: an idle tab's quota display refreshes on visibility — D7 §12.3's visibility events fire the `GET /v1/quota` action; D6 C-F4's designed closure). Freshness guard on commit (EV3: served-ordering comparison where racing).
- **SY2 — Job states:** fresh at poll cadence (the server-fed floor — D6 §12.1); between polls, the client renders *last observed state + observed-at* (SP8 — the wait scenes are honest about observation lag by design: "checking…" is a state, not a decoration).
- **SY3 — Projects:** fresh at list/open (pull-on-visit — no background project sync; the 7-day window's `expiresAt` is served truth rendered with the store-committed clock tick, §9.2). A project opened in two tabs follows last-writer-wins at *save* (D6 §13.1's non-idempotent save; the window's self-healing absorbs doubles) — no client-side merge (the honest posture: the second save is a second project, visibly).
- **SY4 — Session:** fresh at bootstrap + upgrade responses; invalidation events (`AUTH_INVALID`) trigger re-bootstrap (D6 §16's intent), never silent credential reuse.
- **SY5 — Snapshot:** the local twin lags the document by the debounce window (D7 PS1's accepted-loss bound); generation counters detect multi-tab divergence (D7 CL-F7's surface — the recovery offer renders the divergence honestly).

### 12.3 Ordering and conflict posture

Ordering guarantees are *per-fact, at the owner* (EV3's convergence): quota commits order by served-ordering; job commits order by state-machine legality (a poll observing `RUNNING` after a terminal was committed is discarded — terminals are immutable, D3 R5's client mirror); session commits order by bootstrap recency. Cross-fact ordering is *not* guaranteed (a quota echo may land before its job's terminal commit) — consumers that need joint consistency read through joining selectors (§8.2), which compose the current truth of both at read time (the join is always internally consistent even when arrival wasn't). **Conflict posture:** conflicts are *server-decided* wherever the server owns the fact (the client renders outcomes — D6 `CONFLICT`'s current-state payload commits as truth); the only client-decided conflict is the snapshot generation race (SY5), resolved by user choice (the recovery offer). **Why no client merge anywhere:** merge logic is the complexity cliff of client architecture — our facts are either server-owned (server decides), single-writer-local (no conflict possible), or user-visible divergence (the user decides); the design leaves zero facts needing algorithmic merge (L1 §5's deletion of the problem class).

### 12.4 Offline behavior

Offline is a *degraded honest mode*, not a first-class mode (D7 §2's offline-tolerant-not-offline-first): local editing continues fully (§10.3's flows are network-free); cloud actions fail fast to the router (`SERVICE_BUSY`-analogous offline scene — the failure router's mapping handles connectivity as a failure source; D7 §16.2); the snapshot keeps protecting work (local persistence is network-independent); reconnection (system event — §7.1) triggers the visibility-class refreshes (quota, active polls resume). No offline queue (an offline-submitted job would need quota consultation the client cannot honestly perform — SP8 over convenience; the user retries when online, with truth). **Why:** the offline queue is the classic scope cliff (L1 §29 AP3) — and our honest-limits positioning makes optimistic offline quota *worse* than none (D15 O-3 inverted).

## 13. State performance rules

The state layer's D5 obligations, consolidated (several rules restate D7/D8 laws at their state-layer anchor — cited, not duplicated):

- **PF1 — Subscription strategy: narrow, selector-mediated, reference-cheap.** Components subscribe to the narrowest selector (D8 PR-1; SL1); subscription comparison is reference-first (SP4's economics); wide "whole-store" subscriptions are review defects outside the debug tooling. 
- **PF2 — Update batching: one notification per transaction.** TX1's batching is the performance rule as much as the correctness rule — commit sets notify once; the platform's microtask batching is leveraged, not fought (the store primitive's selection at build honors this requirement — L2 entry).
- **PF3 — Store granularity is subscription granularity.** The five-store topology (§5.1) *is* a performance decision: quota changes never wake editor subscribers. New state placement weighs subscription blast radius (a fact rendering in one surface belongs near that surface's other facts).
- **PF4 — Memory ownership: stores hold references, never pixels** (CB5; D8 PR-8's twin): the ref table holds keys and expiry knowledge; decoded images live in the processing layer's managed lifetime; history holds operations (small data — D7 §10.1's economics). Store memory grows with *work complexity* (nodes, history depth — bounded by EN1's ceilings), never with *image size*.
- **PF5 — Reference stability as API.** Selectors on hot paths return stable references for unchanged inputs (SL2); actions never rebuild unchanged sub-objects (structural sharing — SP4); "did this reference change?" must mean "did this fact change?" (the render economy's foundation — D7 §9.2).
- **PF6 — Allocation rules.** No per-frame allocations in state-adjacent hot paths (the preview channel exists so gestures never touch stores — §3's temporary state; SP10); ring-buffer entries are bounded and reused (SM3's observability never becomes its own leak).
- **PF7 — High-frequency updates bypass the store layer by design.** The §3 law restated as performance: anything faster than commit-rate (gesture motion, pointer position, animation progress) lives in the Interaction systems and preview channel — stores see *conclusions* (D7 RC1). The store layer's designed commit rate is human-action-rate, and every mechanism assumes it.
- **PF8 — Selector performance discipline** — SL1–SL3, owned here as the state layer's contract with D5 §12's frame rows; D16's render-count assertions are the regression net.
- **PF9 — Scaling philosophy: the topology scales by domain, performance scales by measurement.** Suite growth adds stores (§5.4), never deepens the five; performance interventions (memoization, granularity splits) follow D5's measured triggers (L1 CP4), never anticipation — the architecture's job is keeping every intervention *possible and local* (a store split touches its module; a memoization touches its selector — no intervention cascades).

## 14. State testing seams

The verification architecture — D16's state tier, defined by what each seam proves (SP9's delivery; extends D7 §17's inventory):

| Seam | What is proven | Shape |
|---|---|---|
| **Store tests** | Category compliance (§3's registry), immutability (SP4 — mutation attempts fail), read-only views, initial-state honesty (SP8's `unknown`, never defaults) | Direct store-module tests; the category registry check is static analysis |
| **Action tests** | The §6.2 lifecycle per action: given state + event payload + scripted service fakes → asserted commits (final shapes, TX1's batching), emissions (ring buffer + telemetry), and failure duties (§6.6's four) | The one harness shape: inject → fire → assert; every action has its happy + failure cases |
| **Selector tests** | Purity (§8.5's bans — static + behavioral), derivation correctness per §9's catalog entry, memoization equality semantics where declared (§8.3) | Pure function tests; property tests for availability checks (e.g., `canSubmitJob` over the quota-state space) |
| **Flow tests** | The seven §10 contracts end-to-end through real stores + fake services: each contract is a named scenario asserting the full cause→commit→render-truth chain | Scenario suites — the state tier's integration layer; event-list fixtures (EV5's serializability paying off) |
| **Race-condition tests** | EV3's convergence guards (stale echo vs fresh), §6.7's check-then-act discipline, §10.6's cancel-vs-terminal race, SY5's generation divergence | Deterministic interleaving: fakes resolve in scripted orders; every named race resolves identically every run (L1 §22 TE5) |
| **Persistence tests** | §11.1's whitelist (type-level + runtime), snapshot round-trips (serialize → restore → equivalent state + history), migration cases per version bump, corruption inputs → discard-with-scene (never partial restore) | The persist service's fake + real-schema fixtures; corruption corpus grows with each field defect |
| **Synchronization tests** | §12.2's freshness rules per fact class (visibility-refresh firing, poll-resume, terminal-immutability discards), offline-mode behavior (§12.4's degraded honesty) | System-event injection + scripted connectivity; the offline scenario is a first-class flow test |
| **Contract tests** | The state layer's side of D6 CT2 (consumer conformance — D7 §17's cases execute *through* actions) and D8 §6.2's piping law (every data state a component renders traces to a store fact — the audit's mechanical half) | Joins D16's cross-document conformance families |
| **Coverage philosophy** | The state tier aims for *contract coverage*, not line coverage: every action (its cases), every selector (its derivation), every flow (its scenario), every race (its interleaving), every ban (its violation attempt) — enumerable and finite (L1 §22 TE1's earn-their-place; the enumerable-completeness is why state is the client's most-tested layer per invested hour) | The checklist is this table; D16 implements |

## 15. Failure modes and risk updates

### 15.1 State-architecture failure modes

| # | Failure | Designed behavior | Where designed |
|---|---|---|---|
| ST-F1 | State corruption (impossible shapes in a store) | Immutability + single-writer make corruption a *commit-site* bug (findable via SM3); typed commits catch shape violations at compile time; the boot-time validate catches persisted corruption (§11.4) | §2 SP4, §11.4 |
| ST-F2 | Lost updates (race overwrites fresh with stale) | EV3's freshness guards at fan-in; terminal-immutability discards (§12.3); race tests pin each (§14) | §7, §12, §14 |
| ST-F3 | Duplicate ownership emerging (two writers to one fact) | The §4 registry + lint/static checks (D16); review question in GV-6's state section | §4, §14 |
| ST-F4 | Selector drift (same fact, divergent derivations) | §9.3's fork ban + the component-logic grep audit; derivations live with subjects (§8.2) | §8–§9 |
| ST-F5 | Persistence failures (write errors, quota-full durable store) | Snapshot writes fail *silently to the user but loudly to telemetry* (the workbench keeps working — persistence is protection, not function); repeated failures surface the honest at-risk notice (D13's scene) | §11, D7 PS1 |
| ST-F6 | Synchronization failures (poll death, refresh misses) | Poll-loop supervision in the jobs actions (a dead poll re-arms on visibility/interval watchdog); staleness renders honestly meanwhile (SP8) | §12, D7 §12.3 |
| ST-F7 | Memory growth (history depth, job record accumulation, ring buffer) | EN1's document ceilings; jobs store prunes terminal records past render-relevance (memory mirror of D4's 30-day discipline — sooner, since server holds truth); SM3's bounded buffer (PF6) | §13, D7 §9.1 |
| ST-F8 | Performance regression (render storms, wide subscriptions) | PF1–PF8's structural rules + D16's render-count assertions + D5's RUM watch | §13, D5 §18 |
| ST-F9 | Event-flow tangles (cascades, buses-by-stealth) | EV1/EV2's structural bans; the ring buffer makes any cascade visible as a story that reads wrong | §7 |
| ST-F10 | Offline dishonesty (stale rendered as fresh, phantom quota) | §12.4's degraded-honest mode; SP8's explicit staleness; no offline queue by design | §12.4 |

### 15.2 Risk register updates (L4 intake on approval)

- **New: R-D9-1 — State-discipline erosion under build pressure** (Technical): the action/selector/ownership ceremony is the architecture's value *and* its temptation to bypass ("just set it directly this once") — the erosion compounds invisibly (ST-F3/F4's classes). *Mitigation:* the mechanical enforcement share is high (lint + static registry + typed commits — bypass fails builds, not just reviews); the SM3 buffer makes bypass *visible* in debugging (unexplained state changes stand out); the §14 seams make compliance cheaper than bypass early (the harness exists before the pressure does — D12 sequences state-layer tests first). Probability M / Impact M / Owner: Claude.
- **New: R-D9-2 — Cross-store composite complexity at the job-terminal convergence** (Technical): §10.4's composite (editor + jobs + quota, TX3-ordered) is the state layer's hardest single flow — bugs here corrupt the product's most important moment (the magic's delivery). *Mitigation:* the flow is one named contract with exhaustive scenario + race tests (§14's flow/race seams); TX3's facts-before-flags bounds observable damage; the opToken link keeps the views reconcilable (a divergence is detectable, not silent). Probability M / Impact M-H / Owner: Claude.
- **R-D7-1 linkage:** the editor-complexity risk's state dimension (engine binding, history, pending protocol) is now fully contracted — the risk's mitigation gains this document's seams (state tests independent of canvas work); no probability change.
- **R-D8-1 linkage:** the design-system-discipline risk and R-D9-1 are the same pressure on two layers; their mitigations share the mechanical-enforcement strategy (one lint/CI investment serves both).

## 16. Governance

How the state layer evolves without eroding — D0 §21's discipline specialized:

- **SG-1 — New store proposals.** A new store requires the §5.4 package: a new truth domain demonstrated (not a convenience split), its §3 category mapping, its §4 matrix rows, its server counterpart (or explicit local-truth rationale), and a D9 MINOR amendment *before* code (D0 §21). The review packet (D0 §14) carries the proposal; L2 logs the decision. **Why:** stores are the topology's modules — §5.1's five-store discipline holds only if additions pay the same design cost the founders did.
- **SG-2 — New state category process.** §3's eight categories are closed by default; a fact fitting none triggers a design conversation → either the fact reshapes to fit (usually — categories are broad by construction) or a D9 amendment adds the category with its full contract row (purpose, lifetime, ownership, storage, forbidden behaviors). Category additions are expected to be *rare* (suite-era candidates: collaborative presence, if that future arrives). **Why:** category drift is classification death — eight well-policed beats twelve vague (L1 §5).
- **SG-3 — New selector policy.** Selectors are cheap to add (the system's designed growth surface — SP5 pushes computation here): the bar is §8's laws (purity, ownership placement, composition rules) + §9.3's fork check (does this derivation already exist?). No amendment needed; the fork audit at milestones (§9.3) is the drift net. **Why the low bar:** derivation is where product logic *should* accumulate — friction here would push logic into components (the worse home).
- **SG-4 — New action policy.** Actions are the standard unit of feature work: the bar is §6's lifecycle + §6.7's bans + the event-grammar name (EV4) + the test cases (§14's action seam — an action without its happy + failure tests is unfinished, L1 §31). Composites crossing new store pairs get a flow-contract check: does an existing §10 shape cover this, or is this an eighth flow (which *is* an amendment — the seven flows are the closed vocabulary of state motion)? **Why the flow check:** new flow shapes are architecture; new instances of known shapes are features — the distinction keeps §10 honest.
- **SG-5 — Breaking changes.** Changing a store's state shape, an action's event contract (EV5's payload), or a selector's return shape is breaking for its consumers: the change rides a MINOR D9 amendment where it touches contracted surfaces (§4's matrix, §10's flows), with consumer migration in the same change-set (the client is one codebase — internal breaking changes complete atomically; L1 §27 BC1's pre-launch freedom, used with the docs-first discipline). Post-suite (real module consumers), the deprecation ladder applies (SG-6).
- **SG-6 — Deprecation policy.** Retiring an action/selector/store field: mark deprecated (lint-warned) → migrate consumers → remove — one release-cycle window at MVP scale (we are our own consumer), the full GV-4-style ladder when suite modules consume (the discipline is permanent; the window scales with the consumer count — D8 GV-4's shape, state edition).
- **SG-7 — Documentation ownership.** D9 owns the structural law (this document); the per-store contracts live *in the store folders* (each `store.ts` header documents its §3 categories and §4 rows — the code-adjacent copy of the registry, kept in sync by the same-unit rule, L1 §23 DC3); the SM3 ring buffer's event vocabulary is self-documenting by EV4's grammar. A structural change updates D9 first (D0's docs-lead-code), then the folder headers.
- **SG-8 — Review checklist (the state addendum to GV-6/L1 §30).** Every state-touching change answers: category declared (§3)? ownership registered (§4)? action lifecycle-conformant with cause-named event (§6, EV4)? commits batched and TX-ordered (§6.5)? failures duty-complete (§6.6)? derivations placed with subjects, fork-checked (§8–§9)? persistence whitelist untouched or amended (§11)? freshness/ordering rules honored (§12)? performance rules held (§13)? tests at every seam (§14)? **Why ten questions:** the checklist *is* the architecture at review speed — the same shape as D8 GV-6, so reviews compose (one pass, two addenda).
- **SG-9 — Amendment rules.** D9's structures (philosophy, categories, ownership model, topology, flow vocabulary) amend via D0 §21 with founder sign-off; L2 records every amendment; D7 conflicts resolve in D7's favor (the host document outranks the deepening document — §1.1's deference, permanent); D8 conflicts resolve by the §1.5 boundary columns (whichever document owns the column owns the call).

## 17. Decisions summary

| # | Decision | Rationale anchor | Downstream consumers |
|---|---|---|---|
| D9-1 | Ten-principle state philosophy (SP1–SP10): single-source, predictable, owned, immutable, derived-over-duplicated, event-driven, minimally-persisted, honest, testable, performance-aware | §2; L1 §21's memoryless premise, D15 O-3's honesty | Every store/action/selector; reviews (SG-8); D16 |
| D9-2 | Eight-category state system resolving D7's four classes, with per-category contracts and the category-declaration law | §3; D7 §7.2 | Field-level design; D16's registry check; SG-2 |
| D9-3 | Ownership hierarchy + normative matrix: singular registered owners, universal observation, no runtime transfers, the asymmetric engine boundary | §4; D1 B2, D7 CB1/CB2 | All state placement; D16 static checks; SG-1 |
| D9-4 | Five-peer-store topology, no root store; dependency law (stores isolated, actions orchestrate, selectors compose); domain-driven growth rule | §5; D7 §7.1, SP10 | Build structure; suite modules (§5.4); D16 |
| D9-5 | Action architecture: fixed lifecycle, three classes, TX1–TX3 transaction discipline, four failure duties, seven forbidden patterns | §6; L1 §19 EH3, §21 MT3 | All feature work (SG-4); D16's action seam |
| D9-6 | Event model: five classes with single entry points, EV1–EV5 (one-event-one-action, commit-fan-out, owner-fan-in with freshness guards, cause-grammar naming, typed payloads); no event bus | §7; SP2/SP6 | SM3's debugging story; D16 fixtures; D14 (prompt conventions) |
| D9-7 | Selector architecture: absolute read-only law, subject-ownership placement, unmemoized-by-default with measured exceptions, SL1–SL3 performance rules | §8; SP5, L1 CP4 | All derivation; D8 PR-1's supply; D16 purity tests |
| D9-8 | Derived-state catalog (six kinds) with per-read lifetime, no invalidation machinery, store-committed clock ticks, and the availability-check monopoly | §9; SP4's gift, L1 §5 S4 | D8 §6's Disabled/state suppliers; D13's fact inputs |
| D9-9 | Seven closed flow contracts (request/response, job submission, local commit, job completion, error, cancellation, retry) with per-transition ownership | §10; D6's contracts, D7's services | D16's scenario suites; SG-4's flow check |
| D9-10 | Three-item persistence whitelist (snapshot, prefs, token); validate-on-read with honest discard; forward-only tested migrations | §11; SP7, D7 §13, D4's clocks | Persist service's types; D16's persistence seam |
| D9-11 | Pull-shaped synchronization (no bidirectional sync, no offline queue, no client merge); per-fact freshness rules SY1–SY5; server-decided conflicts; degraded-honest offline | §12; L1 §5 S2, SP8 | D7 §12.3's loops; D13 (staleness surfaces); D16 sync tests |
| D9-12 | Nine performance rules (PF1–PF9): subscription narrowness, transaction batching, granularity-as-performance, reference-stability-as-API, human-action-rate commit design | §13; D5 §12, D8 PR-family | D16 render assertions; D5's watch |
| D9-13 | Nine-seam testing architecture with contract-coverage philosophy (enumerable completeness over line coverage) | §14; SP9, L1 §22 TE1 | D16 (the state tier's structure) |
| D9-14 | Nine governance rules (SG-1–SG-9) including the closed flow vocabulary, the low-selector/high-store bars, and the host-document deference rule | §16; D0 §21 | All state evolution; L2 records |

**Deliberately left open:** the store primitive selection (build-phase L2 entry — D7 §7.1's frame); memoization instances (measured, per §8.3); the coarse clock tick's interval (config); ring-buffer depth (config); the security document's re-homed ID (§the numbering note, resolved at approval).

## 18. Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 0.1.0 | Draft — awaiting founder approval | — | 2026-07-20 | Initial complete draft; deepens D7 §7 without amendment; carries the numbering note re-homing the Plan's original D9 |

## 19. Changelog

- **v0.1.0 (2026-07-20)** — Initial complete draft of D9, the client state and data-flow architecture. **Part 1:** purpose and boundaries (why D9 exists over D7 §7's compression; the D6→D9→D8 truth pipeline; the four-way state/business-logic/rendering/UI-behavior distinction); ten-principle philosophy (SP1–SP10) each with intent, reasoning, consequences; eight-category state system with per-category purpose, lifetime, ownership, storage, and forbidden behaviors; the ownership hierarchy with diagram, normative matrix, and rules OM1–OM4; five-peer-store topology with no root store, per-store responsibilities, dependency law, and the domain-driven growth rule. **Part 2:** action architecture (definition, fixed lifecycle, sync/async/composite classes, ownership-by-folder, transaction boundaries TX1–TX3, four failure duties, seven forbidden patterns); event flow (five classes with single entry points, the canonical loop diagram, propagation rules EV1–EV5); selector architecture (absolute read-only law, subject ownership, measured memoization, performance rules SL1–SL3, forbidden behaviors); derived state (six-kind catalog, per-read lifetime with no invalidation machinery, clock-tick discipline, forbidden patterns); seven flow contracts with per-transition layer ownership. **Part 3:** persistence integration (the three-item whitelist, snapshot/pref/token compartments, versioned forward-only migration, validate-on-read corruption handling, five-owner summary); synchronization rules (the pull-shaped model with diagram, per-fact freshness SY1–SY5, per-fact ordering with server-decided conflicts, degraded-honest offline with no queue); state performance rules PF1–PF9; nine-seam testing architecture with contract-coverage philosophy; ten failure modes and risk updates (two new risks: discipline erosion, job-terminal composite complexity; two linkages). **Part 4:** nine governance rules (store/category/selector/action bars, breaking-change and deprecation ladders, documentation ownership, the ten-question review addendum, amendment rules with host-document deference); fourteen decisions summarized with rationale anchors and downstream consumers. Written under D0 standards, L1 principles, and D4–D8's architecture; awaiting founder review.

END OF D9

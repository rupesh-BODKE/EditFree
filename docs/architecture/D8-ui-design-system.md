# D8 — Client UI Architecture & Design System

> **The skeleton every screen shares.** This document defines the permanent UI architecture inside D7's client: the philosophy that shapes every interaction, the layer model and component taxonomy that keep a hundred future screens coherent, and the structural contracts D13 will dress with tokens, type, and copy. D8 is the UI's bones; D13 is its skin.

| Field | Value |
|---|---|
| **Document ID** | D8 |
| **Title** | Client UI Architecture & Design System |
| **Type** | Contract (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 2 — Contracts |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [D0 Documentation Standards](D0-documentation-standards.md) · [L1 Engineering Principles](../living/L1-engineering-principles.md) · [D5 Performance Budgets](D5-performance-budgets.md) · [D6 API Contracts](D6-api-contracts.md) · [D7 Client Architecture](D7-client-architecture.md) · [D15 Competitor Research](D15-competitor-research.md) |
| **Downstream** | D13 (visual language, tokens, component specs, copy — over this skeleton) · D16 (component/a11y/interaction tests) · D12 (build sequencing) · future suite modules (mount into this taxonomy) |
| **Last updated** | 2026-07-20 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [UI philosophy](#2-ui-philosophy)
3. [Design system goals](#3-design-system-goals)
4. [UI architecture layers](#4-ui-architecture-layers)
5. [Component taxonomy](#5-component-taxonomy)

*(Table of contents extends as subsequent parts of this document are drafted.)*

---

## 1. Purpose

### 1.1 Scope of D8

D8 defines the **structure** of EditFree's user interface: the permanent UI philosophy (§2), the measurable goals the design system serves (§3), the layer model that organizes UI code inside D7's Layers 4–5 (§4), and the component taxonomy every current and future surface is built from (§5). It is the contract that makes the UI *one system* rather than an accumulation of screens — the difference between the products that stay fast and coherent for years and the ones that rot into D15 §5's weight spiral.

**Numbering note.** The Architecture Plan v2.0 slotted D8 as the auth/limits design; that design's substance is unaffected and is re-homed under a new document ID at this document's approval (L2 entry records the renumbering — D0 §21's visible-change discipline).

### 1.2 Relationship with D0–D7

D0 governs this document's form; L1 binds every principle below (§2 is L1's UI dialect). D5's budgets are load-bearing throughout: the layer model and taxonomy exist substantially *so that* byte and frame budgets stay holdable (§3.6, §4). D6 supplies the data every surface renders (codes, quota shapes, states — never strings). D7 is the host: this document refines D7's Layer 4 (UI) and Layer 5 (Shell) internally — nothing here amends D7's boundaries (CB1–CB5 apply unchanged; the stores remain the only state door; the failure router remains the only scene selector). D15 supplies the field evidence the philosophy answers (the conventions users arrive trained on, and the gaps we exploit).

### 1.3 What belongs here vs D13

**D8 (structure, permanent):** philosophy and interaction principles; layer responsibilities and forbidden dependencies; the component taxonomy and its composition rules; behavioral contracts (focus, keyboard, states) at the architecture level; the goals and their measures.

**D13 (visual language, evolving):** design tokens (color, type, spacing), iconography, concrete component specifications (every state's look), the loading/empty/error pattern library's *visual* designs, accessibility checklist specifics, responsive breakpoint rules, screen inventory, and every word of copy.

The test for placement: *if changing it would restructure code, it is D8; if changing it would restyle pixels or reword text, it is D13.* D13 dresses this skeleton without moving its bones — which is exactly what lets visual design iterate at product speed while the architecture stays still (L1 §9's modularity applied between two documents).

### 1.4 Non-goals

No visual specifications, tokens, or copy (D13); no marketing/landing pages beyond the app shell's entry (a separate lightweight surface, launch-phase); no native app UI (Brief §5); no theming/dark-mode engine at MVP (a token-layer concern deferred to D13's roadmap — the *taxonomy* is theme-ready by construction, the machinery is not built, L1 §29 AP3); no CMS or content tooling; no component library published for external consumption (the suite consumes source, not a package — until scale demands otherwise).

## 2. UI philosophy

The permanent principles. Each binds every surface, current and future; violations are named-and-justified events (L1 §2's discipline), not style choices.

### P1 — Invisible until needed

**Intent:** the interface recedes; the user's image dominates. Chrome earns its pixels only when its moment arrives (contextual tools appear with selection; panels summon on intent).
**Reasoning:** our creator came to see their photo, not our toolbar (Brief §3's first-edit magic); Canva's everything-visible sprawl is the counterexample that buries the job (D15 §8 Q5). Screen space on RD-phone is the scarcest UI resource we have (D5 §9).
**Consequences:** default state shows canvas + one primary action + minimal chrome; every persistent element justifies its permanence in review; contextual surfacing is the default pattern for tools; density is a failure signal, not a power signal.

### P2 — One primary action

**Intent:** every screen and scene has exactly one visually dominant next step (landing: upload; result: export; limit card: the reset/upgrade choice).
**Reasoning:** decision cost is the silent killer of first sessions (D15 §9's intimidation gap — Photopea loses creators at the wall of equal choices); the hero journey (D1 §9) is a *sequence*, and sequences need arrows.
**Consequences:** primary-action prominence is a layout-layer contract (§4), not a per-screen choice; two "primary" buttons on one surface is a design defect; secondary actions exist but visually defer; D13's button hierarchy implements this as token law.

### P3 — Progressive disclosure

**Intent:** complexity unlocks as engagement deepens — basic adjustments before fine controls, one-click enhance before parameter choice (D3 §4.2's two-value `strength` mirrors this).
**Reasoning:** Brief §2's creator wants results, not mastery; but "simple" must not mean "shallow" — the depth exists, revealed on demand (L1 §12's enhancement tiering applied to comprehension).
**Consequences:** every feature designs its disclosure ladder (default → revealed → advanced) at design time; panels default collapsed to essentials; "advanced" surfaces never gate the core outcome; the taxonomy supports disclosure structurally (composite components own their reveal states, §5).

### P4 — Direct manipulation

**Intent:** the user acts on the image, not on forms about the image — drag to move, handles to resize, on-canvas gestures over dialog-mediated edits wherever the operation is spatial.
**Reasoning:** direct manipulation is the shortest path between intent and result (perceived speed, L1 §6 PF5) and the grammar every editor trained users in (D15 §20's conventions); form-mediated editing is where "light tool" starts feeling like "enterprise software."
**Consequences:** spatial operations (transform, crop, erase-region marking) are canvas-first with panel equivalents for precision/accessibility (P8/P9's guarantee); the Interaction layer (§4) owns gesture vocabulary centrally; every direct manipulation has a keyboard path (P9).

### P5 — No decorative complexity

**Intent:** nothing ships that exists to impress rather than to serve — no ambient animation, no gradient theater, no skeuomorphic flourish.
**Reasoning:** every decorative byte spends D5's budget (L1 §6 PF2), every decorative motion spends RD-phone's frame budget, and every decorative element spends attention the image deserves (P1). The field's heavyweights decorate; our identity is the absence (D15 L-1).
**Consequences:** motion exists only as feedback (state change, progress, spatial continuity — D13 specifies durations/curves); visual richness lives in the *user's content*, not our chrome; "would a creator miss it?" is the review question; the D5 budget report is the tiebreaker.

### P6 — Predictable interactions

**Intent:** the same gesture, control, or pattern behaves identically everywhere; platform conventions are followed unless a measured reason exists (D15 §20's trained expectations: checkerboard transparency, undo placement, editor geography).
**Reasoning:** predictability is learnability's engine (§3) and trust's foundation — surprise is a cost users pay in hesitation (L1 §21 MT3's one-pattern rule, rendered).
**Consequences:** one implementation per interaction pattern (the taxonomy enforces it — §5); convention deviations require an L2-logged justification; interaction inventory lives with the taxonomy so "how does X behave?" has one documented answer (D13 specifies each).

### P7 — Fast perception over visual effects

**Intent:** the interface *feels* instant before it *is* complete: optimistic local rendering (D7 SM2), skeletons over spinners, progress honesty over progress theater (D6 §12.3's hints, never fake bars).
**Reasoning:** perceived speed is the product identity's felt half (L1 §6 PF5; D5 §4's perceptual windows); effects that delay perception (entrance animations, staggered reveals) invert the identity for aesthetics.
**Consequences:** content renders the moment it exists (no animation-gated content); waits are scenes with honest state (D7 §3.5), never blocking overlays where D7 RC4 applies; transition budgets are D13 token law bounded by D5's frame rows; "did the effect delay the pixels?" fails review.

### P8 — Accessibility-first

**Intent:** the a11y basics (focus visibility, contrast, target sizes, semantic structure, reduced-motion respect) are architecture defaults, not per-component efforts — correct by taxonomy (primitives own them once, §5).
**Reasoning:** L1 §13's economics (built-in is cheap, retrofit touches everything) and audience truth (imprecise trackpads, sunlight screens, budget hardware — our users *are* the a11y case); the canvas's hard problems (L1 §13 AC4's honest gap) don't excuse the 95% that is solvable.
**Consequences:** primitives ship a11y-complete or don't ship (focus traps, ARIA wiring, roving tabindex live at the primitive tier); D13's checklist verifies what this architecture guarantees; the L3 register carries the canvas-manipulation gap honestly; reduced-motion preference disables all non-feedback motion (P5's floor).

### P9 — Keyboard-first

**Intent:** the core journey (upload → edit → export) completes by keyboard alone (L1 §13 AC2's mandate); shortcuts serve power users from day one (undo/redo, tool switching, export).
**Reasoning:** keyboard paths are the accessibility floor *and* the power ceiling in one investment; a central shortcut registry prevents the collision chaos of component-local handlers (§4's Interaction layer).
**Consequences:** one shortcuts registry (Interaction layer owns it; components *register*, never listen globally); every pointer affordance names its keyboard equivalent at design time; focus order is a layout-layer contract; shortcut discoverability is a D13 surface (not hidden lore).

### P10 — Mobile-ready first, desktop-first shipped

**Intent:** every component is built touch-capable from birth (target sizes, gesture support, viewport flexibility) while MVP *screens* ship desktop-first (Brief §5's platform decision); mobile web arrives as layout work, not component rework.
**Reasoning:** the Brief sequences platforms, but D15 §19's India reality says the mobile-web future is near and large — components rebuilt for touch later would be the expensive path (L1 §13's retrofit economics, applied to input modality); touch-sized targets also serve desktop trackpads (P8's overlap).
**Consequences:** target-size and gesture-capability are component-tier contracts now; layouts are responsive-structured (Layout layer, §4) with desktop as the designed breakpoint at MVP; no hover-only affordances (every hover reveal has a tap/focus path); the mobile-web milestone inherits working components and owes only layouts.

## 3. Design system goals

What the system must achieve, with measures (L1 CP4 — unmeasured goals are wishes). Measures bind at D13's specs and D16's tests; targets marked (P) are provisional pending first-milestone baselines (D5 §17.5's hardening pattern).

| Goal | Definition | Measure |
|---|---|---|
| **Consistency** | One implementation per pattern; the same intent looks and behaves the same everywhere | Zero duplicate-pattern components (taxonomy audit at each milestone); lint-banned ad-hoc styling outside the system (D13's token enforcement) |
| **Predictability** | Every interactive component's states and outcomes are specified before build | 100% of shipped components carry complete D13 state specs (all states: rest/hover/focus/active/disabled/loading/error); zero unspecified-state defects escaping to production (D16 gate) |
| **Learnability** | A first-visit creator completes the hero journey unaided | First-session upload→export completion as the north-star funnel (D10; target set at first baseline (P)); zero tutorial/onboarding tour at MVP — the interface *is* the onboarding (P1–P3 doing their job) |
| **Composability** | Components combine without style leakage or behavior collision | No component reaches into another's internals (lint, D7 CT-C1's pattern); scenes assemble from existing tiers without one-off forks (fork count = 0 audit) |
| **Accessibility** | §2 P8–P9's guarantees hold mechanically | 100% primitive-tier a11y conformance (D16's axe-class + focus tests); keyboard-complete core journey (the D16 e2e runs it keyboard-only); contrast at D13's token level (checked at definition, L1 §13's example) |
| **Performance** | The system's weight and motion live inside D5 | Component library's byte share within the D5 §10 chunk rows (LS4's per-chunk report); zero layout shift on editor surfaces (CLS ≈ 0 class (P)); all motion within frame budgets on RD-phone (D5 §12) |
| **Future scalability** | Suite modules extend without new structure | A new tool/feature touches Feature tier and below only (§5's rule — audited at first suite addition); no taxonomy level added without D8 amendment (D0 §21) |

**Why measures per goal:** design systems die of vibes — "we value consistency" enforces nothing; a fork count, a funnel, and a byte row enforce daily (L1 §20 OB5's trustworthy-measurement culture applied to design).

## 4. UI architecture layers

The permanent layer model *inside* D7's Layers 4–5 — six tiers, one-way dependencies, each with an owner:

```mermaid
graph TB
    subgraph D7L5["D7 Layer 5 (Shell)"]
        PRES["PRESENTATION LAYER<br/>route views · scene orchestration · surface composition"]
    end
    subgraph D7L4["D7 Layer 4 (UI)"]
        LAY["LAYOUT LAYER<br/>editor geography · grids · frames · responsive containers · focus order"]
        INT["INTERACTION LAYER<br/>gesture vocabulary · shortcuts registry · focus management · drag system"]
        COMP["COMPONENT LAYER<br/>feature + composite components (store-bound per D7 CB rules)"]
        PRIM["PRIMITIVE LAYER<br/>a11y-correct atoms: focus traps · dialog shells · popover positioning · input cores"]
    end
    PLAT["BROWSER PLATFORM<br/>DOM · ARIA · native inputs · canvas host element"]

    PRES --> LAY
    LAY --> INT
    INT --> COMP
    COMP --> PRIM
    PRIM --> PLAT
```

*Caption: the UI stack. Arrows are the only permitted dependency directions. The canvas renderer (D7 §15) is deliberately outside this stack — the UI surrounds the canvas and communicates with it only through D7's editor store; no UI layer touches the renderer directly.*

**Responsibilities and ownership:**

| Layer | Responsibility | Forbidden | Owner |
|---|---|---|---|
| **Presentation** | Compose scenes and surfaces per route; orchestrate what is visible when (the failure router's scene selections render here — D7 §16) | Implementing interaction logic inline; reaching past Layout into components' internals; any store *writes* (render-only — actions fire from components) | D8 structure; D13 per-screen designs |
| **Layout** | Spatial systems: the editor geography (toolbar-left/canvas-center/props-right — D15 §20's convention), grids, panels, responsive containers, focus *order* | Business logic; store reads (layout is pure structure — data-driven layout receives props from Presentation); pixel values outside D13's tokens | D8 contracts; D13 dimensions |
| **Interaction** | The gesture vocabulary (drag, pinch-ready, handles), the single shortcuts registry (P9), focus *management* (traps, restoration), drag-and-drop system | Rendering; direct store mutation (translates input → component callbacks/actions); component-local global listeners (the registry is the only global listener) | D8 |
| **Component** | Feature and composite components (§5's middle tiers): bind D7 stores via selectors, fire actions, assemble primitives | Service imports (D7 CB3); deep imports across sibling components; ad-hoc interaction handling that bypasses the Interaction layer | D8 taxonomy; D13 specs |
| **Primitive** | Behavior-and-a11y-correct atoms: focus trap, dialog shell, popover positioning, roving tabindex, input cores, visually-hidden utilities | Store/service imports (fully presentation-agnostic); domain knowledge of any kind; styling beyond structural necessity (skin is D13's token layer) | D8 |
| **Browser Platform** | DOM, ARIA semantics, native form controls, the canvas host element | — (consumed only by Primitive layer and D7's renderer) | The web |

**Why this stack:** each layer isolates a failure class — interaction chaos (shortcut collisions, focus loss) dies at the Interaction layer's monopolies; a11y regressions die at the Primitive tier's do-it-once; layout drift dies at the Layout layer's geography contract; and the whole stack keeps D7's CB rules intact because only the Component layer may touch stores (one door, again — D1 §3.5's philosophy at UI scale).

## 5. Component taxonomy

The permanent hierarchy — every UI element belongs to exactly one tier; dependencies point downward only (a scene may use any lower tier; nothing imports upward):

```text
Application Shell
    ↓
Scenes
    ↓
Feature Components
    ↓
Composite Components
    ↓
Controls
    ↓
Primitives
```

**Primitives** — the behavior atoms (§4's Primitive layer): focus trap, dialog shell, popover engine, roving-tabindex list, input core, visually-hidden. **Why this tier exists:** correctness that must never be reimplemented — a focus trap written five times is four traps with bugs (L1 §21 MT3); a11y lives here *once* and every ancestor inherits it (P8's mechanism). Zero domain knowledge, zero styling opinion.

**Controls** — the touchable vocabulary: Button, IconButton, Slider, Field, Toggle, SegmentedControl, MenuItem. A control = primitive behavior + D13 skin + P10's target contract. **Why:** users learn *controls*, not components — one Button means every button behaves as learned (P6); the control tier is where D13's tokens meet D8's behavior, exactly once per control class.

**Composite Components** — coordinated assemblies without domain knowledge: Toolbar, Panel (with disclosure states — P3's structure), Card, DialogBody, FormRow, Meter. **Why:** coordination patterns (panel collapse, toolbar overflow, form labeling) recur across features — solving each pattern once, domain-free, is what makes feature work assembly instead of invention (composability's engine, §3).

**Feature Components** — where domain meets system, and **the only tier that binds D7's stores**: UploadSurface, ToolPanel (crop/adjust/erase), QuotaBadge, LimitCard, ExportSheet, ProjectCard, ShareCard, RecoveryOffer. **Why:** confining store knowledge to one tier keeps everything below reusable and everything above declarative (D7 CB2's discipline located precisely); a feature component is the unit a new capability adds (§3's scalability goal — new tool = new feature components + reuse below).

**Scenes** — full-surface designed states (D7 §3.5's architecture-not-afterthought, now placed): the wait scenes (D6 §12.3's hints rendered), error scenes (D7 §16.2's router outputs), limit card scene, empty states, recovery offer, and the hero flow's stage compositions. **Why:** scenes are where the product's character lives (D15 §20's failure-with-dignity gap is won at this tier); making them first-class components — not conditional rendering scattered through features — is what makes every state designed, reviewed, and tested (the §3 predictability goal at surface scale).

**Application Shell** — the one host: chrome frame, route mounting, layout persistence, the global surfaces (toast region, dialog root, shortcut help). **Why:** exactly one shell means exactly one place where global concerns compose (P9's registry mounts here, D7's boot sequence lands here) — and it is the suite's future mount point: a new module (Templates, Brand Kit) arrives as routes + feature components into *this* shell, no new shell (D1 §21's additivity, UI edition).

**Taxonomy rules:** (1) Tier membership is declared at component creation (the folder structure mirrors tiers — D7 §5's `ui/` refines accordingly at build). (2) Downward-only imports, any depth (lint-enforced, D7 CT-C1's family). (3) A component needing two tiers' powers is two components (the pressure to blur tiers is the pressure the taxonomy exists to resist). (4) New tiers require D8 amendment (D0 §21) — the hierarchy is closed by default (§3's scalability measure).

## 6. State representation

The permanent state vocabulary — every interactive element's possible conditions, named once. D13 specifies each state's *look* per component; this section fixes each state's *meaning*, so the same word never means two things (D0 §30 TM2 at UI scale).

### 6.1 The state model

Two families, deliberately distinct: **interaction states** (element-local, ephemeral, owned by the UI layers) and **data states** (domain-driven, owned by D7's stores and rendered down — never invented by components).

| State | Family | Purpose | Entry conditions | Exit conditions | Ownership | Forbidden behaviors |
|---|---|---|---|---|---|---|
| **Rest** | Interaction | The default: ready, unengaged | Mount; any other state's normal exit | Any engagement | Component (via D13's base spec) | Carrying stale visuals from prior states (rest is always clean) |
| **Hover** | Interaction | Affordance preview: "this responds" | Pointer enters (fine pointers only) | Pointer leaves; press begins | Interaction layer signals; control renders | Hover-*only* information (P10's ban — everything hover reveals must have a tap/focus path); layout shift on hover (D5 CLS goal) |
| **Focus** | Interaction | Keyboard/programmatic engagement point — the P9 backbone | Tab order arrival; programmatic focus (§8); post-dialog restoration | Blur; focus movement; trap release | Focus system (§8) — never component-local | Invisible focus (P8's floor: the ring is law); focus without reachability (unfocusable interactive elements are defects) |
| **Active** | Interaction | The pressed instant: input acknowledged | Pointer down / key down on the engaged control | Release; cancellation (§7.4) | Control tier | Committing the action on *press* (commit is on release — cancellation must stay possible, §7.4) |
| **Selected** | Interaction | Membership in the current working set (a node on canvas, a preset in a list, a segment choice) | Selection model assigns (§7.3) | Selection model releases; set change | Selection model (Interaction layer); rendered by components | Multiple simultaneous selection *models* on one surface (one model per context — §7.3); selection driving destructive acts without confirmation (D13's ceremony rules) |
| **Disabled** | Data | The action exists but is presently impossible — and the *reason* is always renderable | Store-derived impossibility (no quota → submit disabled; no selection → erase disabled) | The blocking condition clears | D7 selectors (SM4 — disabled is *computed*, never set by hand) | Disabled without discoverable reason (the D13 spec pairs every disabled state with its explanation affordance); hiding instead of disabling where the action is learnable (P6 — hidden actions can't be learned) |
| **Loading** | Data | Content is being fetched; shape is known, data isn't | A read is in flight (project list, quota bootstrap) | Data arrives (→ Rest/populated) or fails (→ Error) | Stores (in-flight flags, §7.2 D7); scenes/skeletons render | Spinners where skeletons fit (P7); blocking interaction beyond the loading surface (D7 EH-C2); indefinite loading without timeout → Error path (D6's budget classes bound every wait) |
| **Processing** | Data | *Work* is happening — a job runs, an export composites; distinct from Loading because the user's content is being transformed, and honesty rules apply | Job submission (D3 states via D7's job store); export start | Terminal job state; export completion; cancellation (D6 §12.4) | Job store → pending protocol (D7 §9.4) → scenes | Fake progress (D6 §12.3's percentage ban); blocking the canvas (D7 RC4 — processing dims the *node*, the document stays live); hiding the cancel path (D6 §12.4 is a user right) |
| **Success** | Data | A completed act's confirmation moment — brief, then normal | Terminal success of a user-initiated act (export saved, project saved, upgrade linked) | Auto-dissolve (short, D13's timing) or user's next act | Scenes/toast region (router-adjacent, D7 §16) | Modal celebration (P5 — success is a beat, not a ceremony); success states that outlive relevance (stale "saved!" is a lie in waiting) |
| **Error** | Data | D7 §16.2's router output rendered: what failed, work is safe, what next | The failure router selects (only source — D6 codes → scenes) | Retry succeeds; user dismisses where dismissible; condition clears | Failure router (D7 §16) exclusively | Component-local error invention (every error passes the router — no ad-hoc red text); error without recovery affordance (D1 F-table's designed-exit rule); blame language (D13's copy law) |
| **Empty** | Data | Nothing here *yet* — and the emptiness itself teaches the next step (empty history → "your saved projects appear here") | A collection/surface with zero items | First item arrives | Scenes (first-class, §5) | Dead-end emptiness (every empty state names its primary action — P2 applied to nothing); treating empty as error (empty is normal life, styled as invitation) |

### 6.2 How D6 and D7 drive the data states

The data-state family is *piped, never invented*: D6's responses carry the facts (job `state`, error `code`, quota shape, collection contents) → D7's stores hold them (SM1's server-facts rule) → selectors derive the UI condition (SM4: `isLoading`, `isDisabled`, the router's scene choice) → components render the state this section names. The chain means: a component showing Processing *is* showing D3's machine (via D6 §12's states); a Disabled submit *is* showing D4's counter truth (via the quota echo); an Error scene *is* showing a D6 §16 code (via the router). **Why the piping is law:** every state a component can display traces to a testable fact (D16 asserts the chain per state — the §3 predictability measure); states invented component-side are unfalsifiable and drift into the lying-UI class D15 O-3 positions us against.

## 7. Interaction model

The one grammar (§4's Interaction layer owns it) — how every input modality speaks to EditFree:

### 7.1 Modalities and their contracts

| Modality | Contract |
|---|---|
| **Mouse** | Full vocabulary: hover previews (§6), click, double-click, drag, wheel-zoom (with modifier per convention), context menu |
| **Touch** | First-class from birth (P10): tap = click, long-press = context menu, drag = drag (with touch-slop tolerance), pinch reserved for canvas zoom (built pinch-ready; MVP ships desktop-first layouts); no hover — every hover affordance's information reachable by tap/focus |
| **Keyboard** | Complete core-journey coverage (P9); the §8 focus system + shortcuts registry; arrow-key nudge vocabulary on canvas objects (transform precision without pointer) |
| **Trackpad** | Mouse contract + inertial-scroll awareness (momentum never triggers actions — scroll-end settles before commit-sensitive zones activate); pinch-zoom where the platform delivers it |
| **Pen** | Treated as precise touch (pointer-events' pen type): full drag/handle vocabulary, pressure ignored at MVP (no pressure-dependent features — L1 §5 S2; the erase-region marking works identically for all pointer types) |

**Why one vocabulary across modalities:** pointer-events unification (L1 §26 OS5 — the platform already abstracts this) plus our own grammar layer means every interaction is written once and works for all inputs — modality-specific code is the exception requiring justification, not the pattern (P6's engine).

### 7.2 The core interactions

- **Click/tap:** commits on *release* within the target (press → Active; release inside → act; release outside → cancel — the universal escape hatch, §7.4). Double-click: reserved exclusively for "enter focused editing" on canvas objects (crop-mode entry class); never load-bearing (every double-click act has a single-click path — double-click is acceleration, not access; P8).
- **Drag:** threshold-armed (small slop before drag engages — distinguishing sloppy clicks from intentional drags, sized per modality: larger for touch); Interaction layer owns the drag lifecycle (start/move/commit/cancel) and delivers it to components as callbacks (D7 CB3's shape — components never wire their own document-level listeners). Drop targets signal validity during drag (the affordance responds *before* release — P7's perception rule).
- **Resize/transform handles:** the canvas selection's handle set (corners scale, edges stretch where meaningful, rotation affordance per D13's spec); handles are Interaction-layer citizens (one handle system for every resizable thing — nodes today, suite objects tomorrow); modifier constraints follow convention (aspect-lock on corner-drag default for images — D15 §20's trained grammar; shift inverts).
- **Selection model:** one selection context per surface (§6's Selected). Canvas: click selects a node, click-empty deselects, MVP is single-select (multi-select is a suite-era addition the model's interface anticipates but doesn't build — L1 §29 AP3). Lists (projects, presets): single-select with roving focus (§8). The model lives in the Interaction layer, publishes to the editor/ui stores (D7's doors), and *is* the source §6's Selected state renders from.
- **Context menus:** right-click / long-press on canvas objects and project cards — always *redundant* surfaces (every context-menu action exists in visible UI; the menu is acceleration — P8's no-hidden-lore rule, §8's keyboard path via the platform's menu key).
- **Gestures (canvas):** wheel/pinch zoom, space-drag pan (the editor-standard grammar) — viewport gestures route to the renderer's viewport state (D7 §15) through the editor store, never directly (the §4 caption's law).

### 7.3 Interaction precedence

When inputs could mean two things, precedence resolves top-down: **(1) Active modal/trap** (§8 — a dialog owns all input inside it; nothing leaks past a trap) → **(2) Text-input focus** (a focused field consumes keys — shortcuts defer to typing; the registry checks focus context before firing, §8) → **(3) Registered shortcuts** (the P9 registry) → **(4) Canvas gesture in progress** (an armed drag/transform consumes pointer events to completion or cancellation) → **(5) Component-local handling** → **(6) Platform default.** **Why explicit precedence:** input-conflict bugs (shortcut fires while typing; drag hijacks scroll) are the field's most common polish failures — a written ladder makes every conflict a lookup, not a debate (L1 §21 MT3; D16 tests the ladder's rungs).

### 7.4 Cancellation rules

Every interaction in flight is abandonable, uniformly: **Escape** cancels the current gesture/mode (drag reverts, handle-transform reverts to gesture-start state, crop-mode exits uncommitted, dialog closes per §8); **release-outside** cancels clicks; **a second modality's contradiction** (Escape during pointer-drag) cancels cleanly. Cancellation restores the pre-gesture state exactly (the D7 preview channel makes this free — RC1: previews never touched the document, so cancel = discard the preview). **Why cancellation is a law, not a feature:** reversibility mid-gesture is what makes exploration safe (L1 §14's work-is-sacred at gesture granularity) — and the trained Escape reflex (D15 §20) must never betray (P6).

## 8. Focus system

The keyboard spine (P8/P9's mechanism) — one system, owned by the Interaction layer's focus manager, built on the Primitive tier's atoms:

- **Focus ownership.** Exactly one focus context is authoritative at any moment: the base surface, or the topmost trap (modal stack). The focus manager owns transitions; components request, never seize (no `focus()` calls outside the manager's API — the D7 CB-style monopoly that makes focus debuggable). **Why:** focus stolen by components is the classic a11y regression; a monopoly makes every focus move traceable (SM3's ring buffer logs them).
- **Tab order.** Follows the Layout layer's focus-order contract (§4): geography-logical (toolbar → canvas → panels → footer surfaces), maintained as layout structure, never per-component tabindex arithmetic (positive tabindex is banned — the order *is* the DOM order the Layout layer arranges; the roving-tabindex primitive handles within-widget order). **Why:** tabindex arithmetic rots at the first refactor; structural order survives (L1 §21's durability).
- **Modal focus traps.** The dialog-shell primitive traps focus on open (Tab cycles inside; nothing outside is reachable — including for screen readers via inert/aria-hidden backgrounding), holds initial focus on the least-destructive control (D13's per-dialog spec names it), and releases on close. **Why trap-by-primitive:** §5's do-it-once — every dialog inherits correctness; per-dialog trap code is per-dialog trap bugs.
- **Focus restoration.** Every trap records its invoker; close returns focus there (dialog dismissed → the button that opened it). Restoration survives content changes (invoker gone → nearest stable ancestor in the focus order — never document-body limbo). **Why:** restoration is the difference between keyboard *support* and keyboard *usability* — losing focus position after every dialog is the tax that makes keyboard users abandon (P9's floor).
- **Dialogs.** Escape closes (uncommitted work in dialogs follows §7.4's revert rules); destructive confirmations require explicit action (Escape = cancel, never confirm — the safe default); the deletion ceremonies (D6 §14.3's typed intent) live inside this behavior. Stacking: LIFO (Escape peels the top), depth discouraged beyond two (a design smell D13 reviews).
- **Popovers and dropdowns.** The popover primitive: focus moves *into* listbox-class popovers (menus, dropdowns — arrow-key navigation via roving tabindex; Escape closes and restores), stays *on the invoker* for hint-class popovers (tooltips, hover cards — which are focus-reachable per P10's no-hover-only rule); light-dismiss (click-outside) closes without focus loss (restoration rule applies). Selection commits on Enter/click; Escape abandons (§7.4's uniformity).
- **Canvas focus.** The canvas host is *one* focus stop (Tab reaches it as a single citizen — inner objects are not tab stops); once focused, arrow keys nudge the selected node (§7.1's keyboard vocabulary), Tab exits to the next geography stop, and Enter enters focused-editing mode on the selection where applicable (the double-click equivalence, §7.2). Object selection by keyboard: a cycle key walks nodes (spec'd in D13's shortcut table). **Why one-stop:** canvas-as-tab-jungle (every node a stop) makes Tab useless on real documents; one stop + inner vocabulary is the editor-standard resolution of L1 §13 AC4's hard problem — honest, navigable, and the L3-registered gap (fine *manipulation* by keyboard) stays visible rather than pretended away.
- **Keyboard shortcuts.** The single registry (P9): components register scoped bindings (global / surface / focused-context); the registry resolves by §7.3's precedence (typing always wins over shortcuts); collisions fail at registration in dev (two claims on one binding = build-time error, not runtime roulette); the shortcut help surface (Shell-mounted, §5) renders *from the registry* — documentation that cannot drift (D0 P5's single-source applied to muscle memory).
- **Escape behavior (the unified ladder).** One Escape, one ladder, resolved top-down: close topmost popover → cancel gesture in progress (§7.4) → exit focused-editing mode → close topmost dialog → clear selection → nothing (Escape never navigates away or destroys work — the bottom of the ladder is silence, not surprise). **Why a written ladder:** Escape is the user's universal "get me out" — its behavior under every state combination must be *derivable*, not discovered (P6; D16 tests the ladder exhaustively).

**Accessibility reasoning, consolidated:** this system is where P8's guarantees become mechanism — visible focus (the manager + D13's ring tokens), reachability (structural tab order + one-stop canvas), escape-ability (the ladder), restoration (the trap protocol), and screen-reader coherence (trap backgrounding, ARIA wiring at the primitive tier). The architecture makes the *correct* behavior the *default* behavior — per-feature a11y effort approaches zero because the system already did it (L1 §13's economics, delivered structurally).

## 9. Layout system

The permanent spatial architecture — the Layout layer's (§4) concrete contract:

### 9.1 The region model

```mermaid
graph TB
    subgraph SHELL["APPLICATION SHELL (one instance, §5)"]
        subgraph BASE["Base plane"]
            TOP["Top bar — identity · quota badge · session surface"]
            subgraph EDITOR["Editor layout (the main stage)"]
                TOOLS["Tool rail<br/>(left)"]
                CANVAS["Canvas region<br/>(center — the protagonist)"]
                INSPECT["Inspector panel<br/>(right)"]
            end
            FOOT["Action bar — primary action home (P2) · export"]
        end
        subgraph OVERLAYS["Overlay planes (stacked above base, in order)"]
            OV1["Canvas overlays — selection handles · pending-op badges (D7 RC4) · crop frame"]
            OV2["Popover plane — menus · dropdowns · hint popovers (§8)"]
            OV3["Dialog plane — modal stack (§8's traps)"]
            OV4["Toast plane — transient confirmations (§6 Success) · pacing notices"]
        end
    end
```

*Caption: the region model. The base plane is the editor geography (D15 §20's convention: tools-left, canvas-center, properties-right); overlay planes stack in fixed z-order — no component ever sets its own stacking context above its plane (the z-index wars die here).*

### 9.2 Region contracts

| Region | Owns | Resize behavior | Minimum size | Overflow rule | Scroll owner |
|---|---|---|---|---|---|
| **Top bar** | Identity/quota surfaces (QuotaBadge lives here — always visible, D15 O-3's standing honesty) | Fixed height (D13 token) | Full width × token height | Never overflows (contents are bounded by design) | None (no scroll) |
| **Tool rail** | Tool selection (Feature components) | Fixed width (token); collapses per §10 | Token width | Vertical overflow → rail scrolls internally; tools never wrap | Rail |
| **Canvas region** | The renderer's host + canvas overlays | **Takes all remaining space** (the flexible region — every other region is fixed-or-collapsing so the canvas absorbs growth) | The one guaranteed region: never below usable-canvas floor (token) — panels collapse before the canvas shrinks below it | Content larger than viewport → renderer's own pan/zoom (D7 §15), never page scroll | Renderer (viewport model) — **the page itself never scrolls in the editor** |
| **Inspector panel** | Contextual properties (selection-driven, P1) | Fixed width (token); collapsible; absent when nothing selected | Token width | Vertical: panel scrolls internally, section-wise (§5's Panel composite) | Panel |
| **Action bar** | The primary action (P2's structural home) + export | Fixed height | Full width × token height | Never (bounded contents) | None |
| **Popover plane** | §8's popover primitive instances | Auto-positioned (flip/shift within viewport — the positioning engine's job) | Content-driven, viewport-bounded | Internal scroll past max-height token | Each popover |
| **Dialog plane** | The modal stack | Centered; size classes (token set); small-viewport → sheet behavior (§10) | Token minimums per class | Dialog body scrolls; chrome (title/actions) pinned | Dialog body |
| **Toast plane** | Toast region (one, Shell-mounted) | Fixed position (token corner); stack grows bounded (max visible count, oldest dissolves) | — | Overflow → queue (never a toast wall) | None |

### 9.3 Layout laws

- **LL1 — The canvas is the flexible one.** Exactly one region absorbs viewport change (the canvas); all others are fixed, collapsing, or overlay. **Why:** two flexible regions fight (the resize-jitter class of bugs); one flexible region makes every viewport a solved equation — and it puts every spare pixel where the user's image is (P1).
- **LL2 — No page scroll in the editor.** The editor surface is viewport-locked; scrolling is always a *region's* interior concern (§9.2's owners). **Why:** page scroll under a canvas editor creates the scroll-vs-pan ambiguity that makes touch editing miserable (P10) and breaks the geography's stability (P6).
- **LL3 — Minimum sizes are tokens, enforcement is structural.** The Layout layer enforces minimums by collapsing lower-priority regions (§10's ladder), never by clipping content. **Why:** clipped UI is broken UI; collapsed UI is adapted UI — the difference between degrading gracefully and failing quietly (L1 §12).
- **LL4 — Overlay planes are Shell-owned and fixed-order.** Components request overlay presence (via the popover/dialog primitives and toast API); no component mounts its own floating layer. **Why:** one stacking authority = zero z-index archaeology (L1 §21 MT3) — and the focus system (§8) depends on knowing the plane order to run its trap and Escape ladders.

## 10. Responsive strategy

The permanent adaptation model — desktop-first shipped, everything-ready built (P10):

### 10.1 Device classes and posture

| Class | Posture at MVP |
|---|---|
| **Desktop** (wide) | The designed experience: full geography (§9.1), all panels resident |
| **Laptop** (medium — the RD-laptop reality, D5 §9) | Same geography, tighter tokens; inspector may default-collapse on the narrow end (the first ladder rung) |
| **Tablet** | Functional by construction (touch contracts P10 + the collapse ladder); not a designed target at MVP — no tablet-specific layouts |
| **Mobile web** (future milestone) | Layout work only (§10.4's promise): the collapse ladder's bottom rungs + sheet dialogs + rail-to-bottom-bar transform; components arrive already touch-correct |

### 10.2 Breakpoint philosophy

**Breakpoints are structural events, not visual tweaks.** A breakpoint exists only where the *layout structure* changes (a panel collapses, the rail transforms, dialogs become sheets) — never for cosmetic resizing (which fluid tokens and the flexible canvas absorb continuously, LL1). Consequence: few breakpoints (the structural-change count, not a device-width catalog), each named for what it *does* (`inspector-collapse`, `rail-transform`, `dialog-sheet`), defined as content-driven thresholds (the width where the canvas floor would be violated — LL3's math), not device-name guesses. **Why:** device-width breakpoints rot with every new device generation; structural thresholds derive from our own geometry and hold (L1 §21's durability; the token values are D13's, the *events* are D8's).

### 10.3 The collapse ladder

When width shrinks, regions yield in fixed priority order (LL3's enforcement sequence):

1. **Inspector panel** → collapses to invoke-on-demand (selection still opens it as an overlay sheet from the right).
2. **Tool rail** → narrows to icon-only (labels drop; hint popovers carry the names — §8's focus-reachable hints).
3. **Rail transform** (the mobile-web rung) → rail becomes a bottom bar; inspector becomes a bottom sheet.
4. **Dialog-sheet rung** → dialogs become full-width bottom sheets (trap behavior unchanged — §8 holds at every rung).

**The canvas never yields** (LL1/LL3 — the ladder exists to protect it). Orientation: portrait on small viewports triggers the ladder's lower rungs by width math alone (no orientation-specific code — orientation *is* a width change; one mechanism, L1 §5 S4); the canvas region re-centers content on any viewport change (the renderer's viewport model owns content position — D7 §15).

### 10.4 What never changes

Across every class and rung: the component tiers and their behavior contracts (§5–§8 — a Button is a Button at every width); the state model (§6); the interaction grammar and precedence (§7); the focus system (§8 — tab order follows the *transformed* geography automatically because order is structural); the scenes' meanings (D7 §16.2's mapping); the D5 budgets (mobile web inherits the same rows — the identity is device-independent). **What changes:** region arrangement (the ladder), density tokens (D13's per-class values), and input emphasis (touch targets already sized — P10). **Why this split is the strategy:** the mobile-web milestone becomes pure layout work on a behaviorally-finished system — the P10 promise kept structurally (D15 §19's India future, pre-paid).

## 11. Composition rules

How the taxonomy's tiers combine — the grammar of assembly:

- **CR1 — Parents own arrangement; children own behavior.** A parent decides *where* a child renders and *whether* it renders; the child owns *how it behaves* (its states, its interactions, its a11y). Parents never reach into children (no ref-poking, no style overrides on child internals, no re-implementing a child's states outside it). **Why:** ownership clarity is what makes components movable (composability, §3) — a child that behaves differently per parent is two components wearing one name (P6 violated structurally).
- **CR2 — Slots over configuration.** Composites expose named slots (Panel: header/body/footer; Dialog: title/body/actions) rather than prop-jungles (`showHeader`, `headerText`, `headerIcon`…). Slot content is caller-composed from lower tiers. **Why:** slots keep composites domain-free (§5's tier law — the Panel never learns what a "quota" is) and kill the configuration-explosion that turns components into frameworks (L1 §5 S3).
- **CR3 — Composition over inheritance, absolutely.** No component class hierarchies, no `extends` chains, no variant-by-subclass. Variation = composition (wrap, slot, compose) or D13's token-level variants (Button's kinds are token/spec variants of one Button, not a family tree). **Why:** inheritance couples the tree's generations invisibly (the fragile-base-class rot); composition keeps every relationship in the file where it's used (L1 §21 MT1's readable-cold rule; the React model's own settled lesson, ADR-0002).
- **CR4 — Conditional rendering renders scenes, not fragments.** Surface-level conditions (loading/error/empty/populated) select *scene components* (§5) — never inline ternary sprawl accumulating in feature components. Small conditions (a badge's presence) stay inline; the rule's threshold is *state-family conditions* (§6's data states) — those always route through scene selection (D7 §16's router for errors; the store's state for the rest). **Why:** inline state sprawl is where undesigned states hide (the §3 predictability goal's enemy) — scene-routing makes every data-state surface reviewable as a component (D16-testable, D13-designable).
- **CR5 — Shared behavior is a primitive or a hook, never a copy.** Recurring behavior (dismissable, disclosure, list navigation) lives once: as a Primitive (when it owns DOM/a11y — §5) or as a small behavior hook (when it's pure logic — the React model's composition unit). Copy-paste behavior duplication is a review-blocking defect. **Why:** L1 §21 MT3 — the second copy is where the first bug forks.
- **CR6 — Reuse policy: promote on the second real use, never before.** A pattern becomes a shared component when it *recurs*, not when it might (no speculative generalization — L1 §29 AP3 at component scale); promotion moves it down the taxonomy (feature → composite → control) with its tier rules applied at promotion time. **Why:** premature extraction guesses wrong APIs (the wrong abstraction costs more than duplication — L1 §5's judgment, encoded as timing).
- **CR7 — Component lifetime follows region lifetime.** Components mount with their region (§9), unmount when it collapses (§10's ladder), and hold no state that must outlive them (anything that must survive lives in D7's stores — the §6 ownership split's structural consequence; a collapsing inspector loses nothing because it *owned* nothing). **Why:** lifetime discipline is what makes the collapse ladder free (no save-on-collapse choreography) and state bugs local (L1 §14's work-is-sacred delegated to the store layer where it's protected).

**Forbidden patterns (consolidated):** parent reach-in (CR1); prop-jungle configuration where slots serve (CR2); inheritance chains (CR3); inline data-state sprawl (CR4); behavior copy-paste (CR5); speculative extraction (CR6); component-held durable state (CR7); cross-tier upward imports (§5's law); style overrides targeting another component's internals (CR1's style clause — variation is tokens or composition, never selector surgery).

## 12. Design tokens architecture

The token *system* — structure only; every value is D13's (§1.3's boundary):

### 12.1 Token hierarchy

Three strata, referencing downward only:

```text
Component tokens      button.primary.background · panel.width · dialog.radius
      ↓ reference
Semantic tokens       surface.raised · text.secondary · action.primary · focus.ring
                      space.region · motion.feedback · target.minimum
      ↓ reference
Base tokens           the raw scales: color ramps · size steps · duration steps · radii
```

**Base tokens** are the palette of possibility (scales, not choices); **semantic tokens** are the *meaning* layer (what a color is *for* — `action.primary`, never `blue.600`, in any component); **component tokens** are per-component bindings consumed by D13's specs, referencing semantics. **The law:** components consume component/semantic tokens exclusively — a base token or raw value in component code is a lint-caught defect. **Why three strata:** the semantic layer is what makes global change cheap (re-point `action.primary` once) and theming *possible* (§12.4) — flat token lists rot into the same magic-number soup they replaced, just with names (L1 §26's standards-are-exits logic, applied to our own visual language).

### 12.2 Token ownership and inheritance

**D8 owns:** the strata, the naming grammar (`domain.role.property` semantic shape), the reference-direction law, and the *required semantic families* (surface, text, action, focus, space, motion, target — the families §2–§9's contracts already invoke: P8 needs `focus.ring`, P10 needs `target.minimum`, §9 needs `space.region`). **D13 owns:** every family's members and every value, plus component-token sets per component spec. **Inheritance:** component tokens inherit semantic defaults unless D13's spec overrides (a new component gets a coherent look from semantics alone before any component tokens exist — the system's default is *designed*, not blank). **Why this split:** the families are architecture (code references them; tests assert them); the values are design (iterating freely inside the structure — §1.3's bones/skin boundary, token edition).

### 12.3 Override policy

Overrides flow through tokens or stop: a component variant = a component-token set (D13); a contextual need (denser list in a narrow panel) = a *scoped semantic re-binding* (the context re-points space tokens for its subtree — mechanism D13 specifies); a one-off pixel override in situ = forbidden (the CR-forbidden selector surgery). Escape hatch: a genuinely novel need adds a *token* (D13's process) — the system grows by vocabulary, never by exception. **Why:** every override outside the token system is invisible to theming, auditing, and D13's redesigns — the drift that makes "change the accent color" a two-week grep (the §3 consistency measure's enemy).

### 12.4 Theme readiness (without theme machinery)

The semantic stratum *is* the theme seam: a theme = an alternate semantic-token binding (dark mode = re-bound surface/text families; a future brand-kit theme = re-bound action families). At MVP: exactly one binding ships, no switcher, no runtime theme engine (§1.4's non-goal; L1 §29 AP3). The readiness is structural: because components never touch base tokens (§12.1's law), every component built under this architecture is theme-compatible the day a second binding exists — zero component rework. **Why ready-not-built:** the D15 field says dark mode matters to creators (a likely fast-follow); paying the *structure* cost now (free — it's just discipline) versus the *machinery* cost now (real — engine, persistence, QA doubling) is the L1 §9 MA4 pattern: seams now, features when driven.

### 12.5 Versioning and delivery

**Versioning:** the token set is versioned as part of D13 (its changelog tracks additions/renames/removals); token *renames/removals* are breaking changes to component code and follow deprecation discipline (old name aliased one release, lint-warned, then removed — L1 §27 BC2's additive-default at token scale); additions are free. **Delivery:** build-time resolution (tokens compile to CSS custom properties at the semantic/component strata — the platform's native mechanism, L1 §26 OS5) with the custom-property layer as the runtime surface (what §12.4's future binding swap and §10's per-class density values flow through — build-time *generation*, runtime *application*, no JS-in-the-loop for styling). **Why this split:** build-time keeps token resolution out of the bundle's JS budget (D5 §10); the custom-property runtime layer keeps theming and responsive density possible without rebuild — both budgets served (L1 §6 PF2; §16 CO4).

### 12.6 How D13 consumes this architecture

D13's work program lands inside these structures: (1) populate the base scales; (2) define every required semantic family's members and values (§12.2's list is its checklist); (3) write per-component specs as component-token sets + state definitions over §6's vocabulary; (4) specify the scoped re-binding mechanism (§12.3) and the per-class density values (§10); (5) own the token changelog (§12.5). D8 changes *only* if D13's work reveals a missing family or a broken stratum — an amendment, visibly (D0 §21), not a workaround. **Why the explicit handoff:** two documents editing one system need a written boundary or they merge into mud — this section is the boundary's contract (D0 P5's single-source, maintained across the D8/D13 seam).

## 13. Accessibility conformance

The permanent a11y architecture — P8/P9's guarantees consolidated into rules (implementation specifics are D13's checklist and D16's tests; *what must be structurally true* is here):

- **AC-1 — WCAG philosophy: level-AA-shaped, mechanism-first, honestly bounded.** We target the WCAG 2.x AA *substance* on every solvable surface — delivered by architecture (primitives, focus system, token-level contrast) rather than per-screen audits — and we name what we cannot yet meet (the canvas gap, AC-10) instead of claiming blanket conformance. No certification theater at MVP (L1 §29 AP15; the L3 register carries the formal-audit item for the suite era).
- **AC-2 — Semantic HTML before ARIA.** Native elements are the default (button, dialog, input, nav — the platform's a11y is free and correct, L1 §26 OS5); ARIA exists only where semantics don't reach (composite widgets: the roving lists, the canvas host's application role). **Rule:** an ARIA attribute on an element whose native equivalent exists is a review defect ("no ARIA is better than bad ARIA" — the field's settled law).
- **AC-3 — ARIA ownership lives at the Primitive tier.** All ARIA wiring (roles, states, relationships, live regions) is primitive/control-tier internals (§5) — feature components *never* hand-write ARIA. **Why:** ARIA correctness is specialist knowledge applied once; scattered ARIA is scattered wrongness (the §5 do-it-once economics, at its highest-stakes tier).
- **AC-4 — Screen-reader coherence by structure.** The trap protocol backgrounds occluded content (§8's inert/aria-hidden discipline); live regions are Shell-owned (toast plane announcements; job-completion announcements route through one polite live region — never per-component `aria-live` sprawl); scene changes announce their arrival (the router's scene mounts carry announcement contracts, D13 specifies wording). **Why one live-region authority:** competing live regions produce announcement chaos — the LL4 monopoly pattern applied to the audio surface.
- **AC-5 — Focus visibility is law** (§6's Focus row): the ring renders on every focusable element, keyboard-triggered focus always visible (`:focus-visible` semantics), never suppressed by style. Token-enforced (`focus.ring` family, §12.2) so suppression is structurally awkward.
- **AC-6 — Keyboard guarantees** (§8, restated as conformance): core journey keyboard-complete; every pointer affordance keyboard-equivalent; the registry's collision-free shortcuts; the Escape ladder; structural tab order. D16's keyboard-only e2e run is the proof (§16).
- **AC-7 — Reduced motion is a first-class binding.** `prefers-reduced-motion` disables all non-feedback motion (P5's floor); feedback motion (progress, state change) reduces to opacity/instant transitions. Token-mechanized (the `motion.*` family carries reduced variants — §12's architecture making the preference cheap to honor everywhere).
- **AC-8 — High-contrast readiness, not high-contrast mode.** The semantic token stratum (§12.4's theme seam) is the future high-contrast binding's home; at MVP: forced-colors media compatibility (no information carried by background alone; borders/outlines survive forced palettes) is the structural floor. **Why ready-not-built:** same L1 §9 MA4 logic as theming — the seam is free, the mode is driven work.
- **AC-9 — Target sizes are component contracts** (P10): the `target.minimum` token binds every control; density variants (§12.3's scoped re-binding) may tighten *visual* size, never *hit* size (hit areas pad invisibly). **Why:** the touch-target floor serves trackpads and tremor alike — the a11y/mobile overlap paid once.
- **AC-10 — Canvas accessibility: honest architecture at the hard boundary.** What the structure delivers: one-stop focus, keyboard nudge/cycle vocabulary, panel-equivalent paths for every spatial operation (§2 P4's guarantee — crop, transform, and erase-region all have inspector-side numeric/button paths), announced operation results. What it does not deliver at MVP: screen-reader perception of the *image content itself* and fine freehand manipulation by keyboard. **Rule:** the gap is registered (L3), stated in accessibility documentation honestly, and bounded — every *outcome* reachable via panels even where the *gesture* isn't replicable (the L1 §13 AC4 posture, now architecture).
- **AC-11 — Honest limitations are published.** The accessibility statement (a D13 surface, launch checklist) states conformance posture, the canvas gap, and the feedback channel — the D15 O-5 no-ambush stance applied to a11y claims. **Why:** overclaiming conformance is both a legal exposure and a trust breach with exactly the users the claims exist to serve.

## 14. UI performance rules

Permanent contracts binding every component — D5's budgets translated into UI law:

- **PR-1 — Render discipline: subscribe narrow, render shallow.** Components subscribe to the narrowest selector serving them (D7 SM4; reference-equality cheapness from the engine's immutability); no component re-renders on state it doesn't render. Render work is bounded per frame (D5 §12's rows); anything heavier defers (PR-7). *Enforced:* D16's render-count assertions on key components (§16).
- **PR-2 — Animation rules: compositor-only, feedback-only.** All motion animates compositor properties exclusively (transform/opacity — never layout properties: width/top/margin animation is banned); all motion is feedback (P5); all durations are `motion.*` tokens inside D5's frame budgets; reduced-motion honored (AC-7). **Why compositor-only:** layout-property animation janks RD-phone unconditionally — the ban is cheaper than the case-by-case debate (L1 §21 MT3's one-rule economics).
- **PR-3 — Repaint containment.** Regions carry CSS containment (`contain` at the §9 region boundaries); overlay planes are isolated stacking/paint contexts; the canvas host never shares a paint layer with chrome (D7 §15's renderer independence, enforced at the style layer). **Why:** a toolbar hover must never repaint the canvas — containment makes the regions' independence physical.
- **PR-4 — Layout-thrash prevention: batch reads, batch writes.** DOM measurement and mutation never interleave in one frame (the Interaction layer's drag system and the popover positioner — the two legitimate measurers — batch via frame-aligned read/write phases). Components measure DOM only through those systems (ad-hoc `getBoundingClientRect` in components is lint-flagged). **Why:** thrash is the invisible jank source that profilers find and reviews miss — structural prevention beats detection (L1 CP4's measure-first has a corollary: make the un-measurable impossible).
- **PR-5 — Virtualization policy: none at MVP, seam named.** Our largest list is ~5 projects (D4 §14.2's window) — virtualization is machinery without a driver (L1 §5 S3; AP2). The seam: list composites render through a single List composite (§5), which is where windowing lands *if* a suite-era surface (template galleries) ever measures the need. **Why named now:** the future decision is pre-located, so nobody bolts a virtual-scroll library onto a five-item list in panic (L1 §24 DP6).
- **PR-6 — Lazy rendering follows the split map.** Component code loads per D7 §14's chunks; within a loaded chunk, expensive subtrees (the export sheet's preview render) mount on intent, not on route (P1's invisible-until-needed applied to the component tree). Every lazy boundary has its scene (D7 LS3).
- **PR-7 — Idle work is scheduled, bounded, and abandonable.** Deferred work (prefetch, snapshot writes, telemetry flushes) runs in idle callbacks with deadline respect; any idle task is cancellable on user input (input always preempts — P7's perception rule at the scheduler level). No idle work touches the network on data-saver/RN-3G signals (D7 LS2's politeness, generalized).
- **PR-8 — Memory ownership follows component lifetime** (CR7's twin): subscriptions, observers, and listeners bind to mount and release on unmount — mechanically (the binding layer's teardown discipline); object URLs and decoded image handles are the processing layer's to revoke (D7's Layer 2b owns pixel memory; UI never holds pixel references past render). **Why explicit:** leaked listeners and undecoded-image retention are *the* long-session killers on 2–3 GB RAM devices (D5 §9's RD-phone) — ownership rules make leaks structural defects, not mysteries.
- **PR-9 — Event listener policy: delegate at the system, never at the document.** The Interaction layer's systems (drag, shortcuts, focus) are the only document/window-level listeners (§7.3's precedence needs exactly this monopoly); components listen on their own subtree only, passively where the platform allows (scroll/touch listeners passive by default — blocking listeners need justification). **Why:** listener sprawl breaks the precedence ladder (§7.3) and taxes every input event on weak CPUs — the monopoly is both correctness and speed.

## 15. UI governance

How the system evolves without eroding (L1 §24's decision discipline, UI edition):

- **GV-1 — Component proposals.** A new component names: its tier (§5), its reuse evidence (CR6's second-use rule — or its feature-tier singularity), its state coverage (§6's vocabulary), its a11y inheritance (which primitives), and its byte cost (D5's chunk row). The review packet (D0 §14) carries this; taxonomy-tier misfits are redesigned before build. **Why:** the proposal *is* the checklist — components born complete beat components retrofitted (the §3 predictability measure's supply side).
- **GV-2 — Token changes ride D13's process** (§12.5): additions free; renames/removals follow the alias-deprecate-remove ladder; new *families* require a D8 amendment (§12.2's ownership split). **Why the asymmetry:** vocabulary grows cheaply, but structure changes are architecture (D0 §21's tiers, applied).
- **GV-3 — New primitive policy: the highest bar in the system.** A primitive is admitted only when: the behavior is genuinely irreducible (no composition of existing primitives serves), the a11y pattern is a settled platform/ARIA pattern (we do not pioneer interaction a11y — L1 §17's humility, UI edition), and its conformance tests exist at admission (§16). **Why:** primitives are load-bearing for every ancestor — a wrong primitive is a system-wide defect with perfect distribution.
- **GV-4 — Breaking changes and deprecation.** A component API break (props/slots/behavior semantics) follows: deprecated-alias period (old surface warns in dev), migration note in the D13 spec, removal after all internal consumers migrate (audited — we are our own only consumer at MVP, so the window is short but the *discipline* is permanent, ready for the suite era's real consumers; L1 §27's ladder at component scale).
- **GV-5 — Documentation ownership.** D8 owns structure docs (this document); D13 owns per-component specs (the living spec set); the shortcut help renders from the registry (§8 — self-documenting); component specs update *in the same change* that alters behavior (L1 §23 DC3's same-unit rule). An undocumented state or prop is an unfinished component (L1 §31's Done).
- **GV-6 — Review checklist (the UI addendum to L1 §30).** Every UI change answers: tier-correct (§5)? states complete (§6)? interactions through the grammar (§7)? focus-correct (§8)? region/overlay-lawful (§9)? ladder-safe (§10)? composition-lawful (§11)? token-pure (§12)? a11y-conformant (§13)? performance-lawful (§14)? **Why a named checklist:** the system's laws are only as strong as their application cadence — ten questions per change is the maintenance price of coherence (D0 §15's pattern, scoped).
- **GV-7 — Amendment rules.** Changes to D8's structures (tiers, layers, state vocabulary, region model, token strata) ride D0 §21 with founder sign-off; the L2 log records each; D13 may *never* amend D8 implicitly (a spec that contradicts structure is a defect in whichever document is wrong — resolved explicitly, D0 §21's conflict path).

## 16. Testing seams

The UI's verification architecture — what D16 builds against (D7 §17's inventory, extended to this document's laws):

| Seam | What is tested | Conformance rule |
|---|---|---|
| **Primitive tests** | Each primitive's behavior + ARIA contract in isolation: trap cycles, restoration, roving order, popover positioning, announcement wiring | **TS-1:** a primitive without its conformance suite does not merge (GV-3's admission bar) |
| **Component tests** | Controls/composites/features against §6's state vocabulary: every declared state reachable, rendered, and exited correctly (via store fakes per D7 §17) | **TS-2:** state coverage = declared states × tested states, 1:1 (the §3 predictability measure's test arm) |
| **Interaction tests** | The grammar (§7): drag lifecycle, cancellation (§7.4), precedence ladder rungs (§7.3), selection model transitions — deterministic input simulation through the Interaction layer's seams | **TS-3:** every precedence rung and every cancellation path has a named test |
| **Accessibility tests** | Automated axe-class passes per component + the structural assertions (AC-2's native-first, AC-3's no-feature-ARIA, AC-5's ring presence) | **TS-4:** a11y failures are build failures, not warnings (P8's enforcement arm) |
| **Keyboard tests** | The §8 system: tab-order integrity per layout state (including collapsed rungs), trap/restore protocol, Escape ladder exhaustively, the keyboard-only hero journey e2e | **TS-5:** the keyboard e2e is a release gate (AC-6's proof) |
| **Responsive tests** | The ladder (§10.3): each breakpoint event's structural outcome (collapse, transform, sheet behavior) + canvas-floor protection (LL3) at boundary widths | **TS-6:** every named breakpoint event has its structural assertion |
| **Snapshot policy** | Sparingly and semantically: DOM-structure snapshots for primitives' ARIA shape only (where structure *is* the contract); no whole-tree visual snapshots as change detectors | **TS-7:** a snapshot must assert a *contract*, not a coincidence — bulk snapshots that fail on every edit train deletion reflexes (L1 §22 TE5's trust economics) |
| **Visual regression philosophy** | Deferred at MVP: D13's token discipline + component tests carry visual correctness; a screenshot-diff harness is a suite-era addition *if* visual drift materializes as a real defect class (L1 CP4 — adopt on evidence) | **TS-8:** until then, visual review rides the preview-deploy workflow (D11's founder-review surface — the human eye at the PR, which MVP-scale surface counts make sufficient) |
| **Contract tests with D16** | This document's laws as executable checks: tier-import direction (§5), layer boundaries (§4), token purity (§12.1's law), listener monopoly (PR-9), containment presence (PR-3) — joining D7's CT-C families | **TS-9:** D8's structural laws each map to at least one CI-enforced check; a law without a check is flagged at each milestone review until covered (the §3 measures' enforcement floor) |

## 17. Failure modes and risk updates

### 17.1 UI-architecture failure modes

| # | Failure | Designed behavior | Where designed |
|---|---|---|---|
| UI-F1 | Component drift (same pattern, divergent copies) | CR5/CR6 + the milestone taxonomy audit (§3's fork count); promotion path absorbs legitimate divergence | §11, §3 |
| UI-F2 | Token drift (raw values leaking into components) | §12.1's lint law; token purity in CI (TS-9) | §12, §16 |
| UI-F3 | A11y regression (focus loss, ARIA rot, contrast slip) | Primitive-tier ownership (AC-3) bounds the blast radius; TS-4/TS-5 gates catch at merge | §13, §16 |
| UI-F4 | Interaction conflict (shortcut vs typing, drag vs scroll) | §7.3's precedence ladder + registration-time collision failure (§8) | §7, §8 |
| UI-F5 | Layout failure (region fights, z-index wars, clipped UI) | LL1's one-flexible-region, LL4's plane monopoly, LL3's collapse-not-clip | §9 |
| UI-F6 | Responsive regression (ladder rung breaks structure) | TS-6's per-event assertions; §10.4's never-changes list as the invariant set | §10, §16 |
| UI-F7 | Scene bypass (ad-hoc error text, undesigned states) | §6's piping law + CR4's scene-routing; router monopoly (D7 §16) | §6, §11 |
| UI-F8 | Performance erosion (listener sprawl, layout thrash, animation jank) | PR-1–PR-9's structural bans + D5's CI/RUM watch | §14, D5 §18 |
| UI-F9 | Governance decay (specs rot, checklist skipped) | GV-5's same-unit rule; GV-6 in the review packet; milestone audits | §15 |
| UI-F10 | Modal/dialog stack corruption (orphaned traps, lost focus) | The Shell-owned stack (LL4) + trap protocol (§8) + TS-5's exhaustive Escape tests | §8, §9, §16 |

### 17.2 Risk register updates (L4 intake on approval)

- **New: R-D8-1 — Design-system discipline vs MVP velocity** (Product/technical): the taxonomy, states, and governance add per-component ceremony that build-phase pressure will test; the failure mode is bypass ("just this once inline") compounding into UI-F1/F2/F7. *Mitigation:* the laws are lint/CI-enforced where mechanical (TS-9 — bypass fails the build, not the review's attention); GV-1's proposal shape keeps ceremony proportional (feature-tier components are lightweight to propose); the milestone audit catches drift early. Probability M / Impact M / Owner: Claude.
- **New: R-D8-2 — Canvas a11y gap draws challenge** (Product/compliance): AC-10's honest limitation could face user complaint or future regulatory sharpening (jurisdiction-dependent). *Mitigation:* panel-equivalent outcomes for every operation (the substantive answer), the published honest statement (AC-11), the L3-registered improvement item, and the suite-era formal audit path. Probability L / Impact M / Owner: Founder (posture), Claude (mechanisms).
- **R-D7-1 linkage:** the editor-complexity risk now includes this document's interaction/focus systems — same mitigation shape (layered isolation, seam-first testing, D12 buffers); no probability change.

## 18. Decisions summary

| # | Decision | Rationale anchor | Consumed by |
|---|---|---|---|
| D8-1 | Ten-principle permanent UI philosophy (P1–P10) with intent/reasoning/consequences | §2; L1's UI dialect | Every UI decision; D13's designs; reviews |
| D8-2 | Seven measurable design-system goals | §3; L1 CP4 | D10 (funnel), D16 (gates), milestone audits |
| D8-3 | Six-layer UI stack inside D7's L4/L5 with forbidden dependencies and ownership | §4; D1 §3.5's one-door philosophy | D13, D16 (TS-9), build structure |
| D8-4 | Six-tier component taxonomy, closed by default, store-binding confined to Feature tier | §5; L1 §9, D7 CB2 | D13 (specs per tier), suite modules, D16 |
| D8-5 | Eleven-state vocabulary in two families; data states piped from D6/D7, never invented | §6; D15 O-3's honesty | D13 (per-state specs), D16 (TS-2) |
| D8-6 | One interaction grammar across five modalities; precedence ladder; universal cancellation | §7; P6, L1 §21 MT3 | D13 (interaction specs), D16 (TS-3) |
| D8-7 | One focus system: manager monopoly, structural tab order, trap protocol, Escape ladder, registry-driven shortcuts | §8; P8/P9 | D13 (shortcut table), D16 (TS-5), AC-6 |
| D8-8 | Region model with one flexible region (canvas), no page scroll, Shell-owned overlay planes | §9; P1, D15 §20's geography | D13 (dimensions), §10's ladder |
| D8-9 | Structural-event breakpoints + the collapse ladder; behavior never changes across classes | §10; P10, D15 §19 | Mobile-web milestone, D13 (density values), D16 (TS-6) |
| D8-10 | Seven composition rules with consolidated forbidden patterns | §11; L1 §5/§21/§29 AP3 | All component work, reviews (GV-6) |
| D8-11 | Three-strata token architecture: semantic families D8-owned, values D13-owned; theme-ready without theme machinery; build-time generation over custom-property runtime | §12; L1 §9 MA4, §26 | D13 (the whole work program, §12.6), D16 (purity checks) |
| D8-12 | Eleven a11y conformance rules including the honest canvas boundary (AC-10/11) | §13; L1 §13, §29 AP15 | D13 (checklist), D16 (TS-4/5), launch statement |
| D8-13 | Nine UI performance rules (compositor-only motion, containment, listener monopoly, no-virtualization-with-named-seam) | §14; D5's budgets | D16 (TS-9), D5's watch |
| D8-14 | Seven governance rules including the primitive admission bar and the ten-question review addendum | §15; L1 §24, D0 §21 | All future UI evolution, L2 (records) |
| D8-15 | Nine testing seams with conformance rules; snapshot restraint; visual regression deferred on evidence | §16; L1 §22 | D16 (the UI suite's structure) |

**Deliberately left open:** every token value, component spec, screen design, and word of copy (D13); lint tooling and test harness selections (build-phase, L2-logged); the auth/limits document's new ID (the §1.1 renumbering, resolved at approval); virtualization and visual-regression adoption (evidence-gated, PR-5/TS-8).

## 19. Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 0.1.0 | Draft — awaiting founder approval | — | 2026-07-20 | Initial complete draft; carries the §1.1 renumbering note for the Plan's original D8 |

## 20. Changelog

- **v0.1.0 (2026-07-20)** — Initial complete draft of D8, the UI architecture and design-system structure. Purpose and boundaries: scope against D0–D7, the D8/D13 bones-vs-skin test, non-goals, and the document-numbering note re-homing the Plan's auth/limits design. Ten-principle permanent philosophy (invisible-until-needed through mobile-ready-first) each with intent, reasoning, and consequences. Seven design-system goals with measures (fork counts, state-coverage gates, the north-star funnel, byte shares, keyboard-e2e). Six-layer UI stack (Presentation/Layout/Interaction/Component/Primitive/Platform) with responsibilities, forbidden dependencies, ownership, and the canvas-outside-the-stack law. Six-tier component taxonomy (Primitives → Shell) with per-tier rationale and closure rules. Eleven-state representation model in two families (interaction/data) with per-state purpose, entry/exit, ownership, and forbidden behaviors, plus the D6/D7 piping law. The interaction model: five modality contracts, core interaction vocabulary (click/drag/handles/selection/context menus/gestures), the six-rung precedence ladder, and universal cancellation rules. The focus system: ownership monopoly, structural tab order, trap and restoration protocol, dialog/popover behavior, one-stop canvas focus, the shortcuts registry, and the unified Escape ladder. Layout system: the region model (top bar/rail/canvas/inspector/action bar + four overlay planes) with per-region contracts and four layout laws. Responsive strategy: four device classes, structural-event breakpoints, the four-rung collapse ladder, and the never-changes invariant set. Seven composition rules with consolidated forbidden patterns. Design-token architecture: three strata, D8/D13 ownership split with required semantic families, override policy, theme readiness without machinery, versioning/deprecation, and build-time-generation delivery. Eleven accessibility conformance rules including primitive-tier ARIA ownership, reduced-motion and high-contrast readiness, target-size contracts, and the honestly-bounded canvas gap. Nine UI performance rules from compositor-only animation to the listener monopoly. Seven governance rules including the primitive admission bar, deprecation ladder, and review-checklist addendum. Nine testing seams with conformance rules TS-1–TS-9. Ten failure modes; two new L4 risks and one linkage. Fifteen decisions summarized with downstream consumers. Written under D0 standards, L1 principles, and D1–D7/D15's architecture; awaiting founder review.

END OF D8

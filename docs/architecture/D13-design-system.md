# D13 — Design System & User Experience Standards

> **The skin over D8's bones — and the voice of every promise.** This document defines EditFree's design philosophy, visual foundations, UX laws, and (in later parts) the token values, component specifications, copy standards, and screen designs that D8's architecture reserved for it (D8 §12.6's work program). Where D8 fixed *structure*, D13 fixes *experience*: what the product looks like, feels like, and says — and why every choice serves the fastest-lightest-honest identity.

| Field | Value |
|---|---|
| **Document ID** | D13 |
| **Title** | Design System & User Experience Standards |
| **Type** | Execution (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 3 — Execution |
| **Owner** | Claude (drafts) · Founder (approves — design is a judgment surface) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [D0](D0-documentation-standards.md) · [L1](../living/L1-engineering-principles.md) · [D5 Performance Budgets](D5-performance-budgets.md) · [D6 API Contracts](D6-api-contracts.md) · [D7 Client Architecture](D7-client-architecture.md) · [D8 UI Architecture & Design System](D8-ui-design-system.md) · [D9 State & Data Flow](D9-state-data-flow.md) · [D12 Roadmap](D12-roadmap.md) · [D15 Competitor Research](D15-competitor-research.md) |
| **Downstream** | The M-4+ build (tokens/components land per D12's sequencing) · D16 (state-coverage and a11y verification consume these specs) · D14 (UI-generation prompts target these standards) · launch surfaces (notices, statements — D4 §16's screens) |
| **Last updated** | 2026-07-20 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Design philosophy](#2-design-philosophy)
3. [Visual foundations](#3-visual-foundations)
4. [UX principles](#4-ux-principles)

*(Table of contents extends as subsequent parts of this document are drafted.)*

---

## 1. Purpose

### 1.1 Purpose of the EditFree design system

D8 built the UI's permanent structure — taxonomy, layers, states, interaction grammar, focus system, token *architecture* — and explicitly reserved the values for this document (D8 §1.3's bones/skin boundary; §12.6's five-item work program). D13 exists to fill that reservation completely: the design philosophy that governs every visual choice (§2), the visual foundations (§3), the UX laws (§4), and — in subsequent parts — the base scales and semantic token values, the per-component specifications over D8 §6's state vocabulary, the scene designs (wait/error/limit/empty/recovery), the copy standards that render D6's codes as human language, the accessibility checklist that verifies D8 §13's guarantees, and the responsive density values for D8 §10's device classes. The test for what belongs here is D8's own: *if changing it would restyle pixels or reword text, it is D13* — and this document is the single home for all of it (D0 P5).

### 1.2 Product identity and UI

EditFree's identity is three claims — fastest, lightest, honest (Brief §4; D15 O-1's empty intersection) — and the UI is where users *verify* them (D15 L-5: an unknown leads with checkable behavior). This makes design load-bearing for positioning: a heavy-feeling interface refutes "lightest" no matter what the bundle weighs; a decorated interface refutes "fastest" in perception even when budgets hold; an evasive interface refutes "honest" in one ambiguous limit message. The design system is therefore identity enforcement: every §2 principle traces to one of the three claims, and every component spec (later parts) is reviewable against them.

### 1.3 UX, performance, and trust

The three concerns are one system, not three: **performance is UX** (D5's perceptual windows *are* the experience; P7 in D8's philosophy), **trust is UX** (the honest-limits surfaces, the work-is-safe scenes, the deletion receipts — D15 O-3/O-5's positioning lives entirely in interface moments), and **UX debt is performance debt** (confusion produces retries, abandoned flows, and support burden — the costs that budgets never show). D13's designs are accountable to all three at once: every screen carries its D5 budget context, its D8 state completeness, and its honesty obligations (the D6-code copy that never lies).

### 1.4 Design as architecture rather than decoration

Design decisions here follow the same governance as every architecture decision: justified (rationale per choice), traded-off (what each choice costs — D0 §37), owned (founder-approved — design is a judgment surface per D11 §5's pattern), and amendable only visibly (D0 §21). The alternative — design as taste applied ad hoc — is how products accrete the inconsistency D8 §3's fork-count measures and the weight D15 §5's spiral describes. Decoration proposes; architecture disposes: anything visual that cannot name its function is P5's (D8) refusal applied.

### 1.5 Long-term maintainability

The design system must outlive its first designer the way the codebase outlives its sessions (L1 §21's premise, design edition): values live in tokens (never in specs' prose — D8 §12's strata make change cheap), components specify *all* states (D8 §6's vocabulary — no undefined state ever ships), copy lives in one voice document (later parts — so every future writer sounds like the product), and the whole system evolves through D8 §15's governance (GV-1's proposals, GV-2's token process, GV-5's same-unit spec updates). The suite era (Brief §13) inherits a system, not a pile of screens.

### 1.6 Cross-document ownership

D13 owns: token *values*, component *specifications*, scene *designs*, all user-facing *copy*, the a11y *checklist*, responsive *density values*, and the launch's notice/statement surfaces (D4 §16.2's collection-point notices, AC-11's accessibility statement). D13 never owns: structure (D8), behavior semantics (D8 §6–8), state truth (D9's piping — D13 renders, never invents), API meaning (D6 — codes in, words out), budgets (D5 — D13 spends inside them), or scope (the Brief). Conflicts resolve by the owning document (D9 SG-9's deference pattern); the D8/D13 seam is governed by D8 §12.6's explicit handoff.

## 2. Design philosophy

Ten permanent principles. Where a principle sharpens a D8 philosophy entry (P1–P10), it cites it — D13's principles are the *design-decision* renderings of D8's *architectural* commitments, not replacements.

### DP-1 — Simplicity

**Principle:** every screen contains the minimum that serves the creator's current intent; simplicity is achieved by *removal at design time*, not by hiding complexity behind disclosure alone.
**Rationale:** the target creator wants results, not mastery (Brief §2); the field's intimidation losses (D15 §9's Photopea wall) and sprawl losses (D15 §8's Canva noise) are both complexity failures; L1 §5 is the engineering twin.
**Long-term consequence:** feature pressure meets a standing bar — "what can this screen lose?" precedes "what can it gain?"; the product stays explainable in one sentence per screen.

### DP-2 — Clarity

**Principle:** every element's function is visually self-evident: controls look actionable, states look like what they mean (D8 §6's vocabulary rendered distinctly), and nothing requires prior knowledge to interpret.
**Rationale:** clarity is the zero-onboarding strategy's foundation (D8 §3's learnability goal: the interface *is* the onboarding); ambiguity taxes every session forever.
**Long-term consequence:** the no-tutorial bar holds as the product grows; new capability arrives legible or waits for a clearer design.

### DP-3 — Consistency

**Principle:** one intent, one pattern, everywhere — the same action never has two appearances, and the same appearance never means two actions (D8 §3's consistency goal, made a design law).
**Rationale:** consistency converts learning into reuse (learn once, apply everywhere); its absence is the fork-drift D8's audits count (UI-F1).
**Long-term consequence:** every new surface is mostly assembled from learned patterns; design velocity compounds instead of fragmenting.

### DP-4 — Predictability

**Principle:** interfaces behave as their appearance promises: destructive things look consequential, reversible things look light, and nothing surprising happens on interaction (D8 P6's architectural rule, rendered visually).
**Rationale:** predictability is trust's daily texture — surprise is a cost users pay in hesitation, and hesitant users churn silently (D15's field lesson).
**Long-term consequence:** the product earns the "it just works" reputation that no marketing buys.

### DP-5 — Performance-first design

**Principle:** design choices are budget choices (D8 P5/P7): every font weight, icon, shadow, and motion is a D5 spend, and perceived speed outranks visual richness in every trade.
**Rationale:** the identity claim is *fastest* (Brief §4); D15 L-1 proved lightness is a choice — this principle is that choice, made daily at the design layer.
**Long-term consequence:** the design system never becomes the weight (the D15 §5 spiral's common source); D5's byte-cost notes per token (the Architecture Plan's D13 charter) stay honest.

### DP-6 — Accessibility-first

**Principle:** accessible defaults are the only defaults (D8 P8's architecture, D13's value-level duty): contrast is designed into the palette (checked at token definition — L1 §13's example), targets into the components, focus visibility into the tokens.
**Rationale:** our audience *is* the a11y case (budget hardware, imprecise pointers, sunlight — D8 P8's audience truth); retrofit costs touch everything (L1 §13).
**Long-term consequence:** a11y conformance is a property of the palette and the tiers, not a per-screen effort; the AC-11 statement stays honest.

### DP-7 — Minimal cognitive load

**Principle:** at any moment the creator holds at most one decision (D8 P2's one-primary-action), one context, and one system status in mind; everything else recedes (D8 P1's invisible-until-needed).
**Rationale:** creators arrive mid-task from another context (a video to publish, a post to make); every interface demand competes with their actual job.
**Long-term consequence:** the product feels *calm* — the differentiator no competitor in D15's field claims (their monetization architectures forbid it).

### DP-8 — Creator-first workflow

**Principle:** flows are shaped by the creator's job (thumbnail → post → publish), not by the system's structure: platform presets speak their platforms' names, export lands where creators need it, and the hero journey reads as *their* workflow with our steps inside it.
**Rationale:** D15 L-3's own-the-flow moat — the completed job is the defensible unit; system-shaped UIs (upload → job → asset) leak architecture users shouldn't carry.
**Long-term consequence:** the product slots into creator routines as a step, which is what daily-tool retention (Brief §12) actually is.

### DP-9 — Progressive disclosure

**Principle:** depth reveals on engagement (D8 P3's structure): defaults first, refinement on intent, precision on demand — and every disclosure level is *complete* (no ladder rung requires the next to finish a job).
**Rationale:** the two-value `strength` (D3 §4.2) and the panel-disclosure composites (D8 §5) already encode this; the design layer makes each rung feel finished rather than teasing.
**Long-term consequence:** simple stays simple as depth grows — the suite era can add power without ever taxing the first-visit creator.

### DP-10 — Trust through honesty

**Principle:** the interface never performs: no fake progress (D6 §12.3's percentage ban), no dark patterns, no disguised limits, no manufactured urgency — every state the UI shows is a state the system is in (D9 SP8 rendered).
**Rationale:** the no-ambush position (D15 §24's deepest finding) is EditFree's compound moat; one performative element (a fake spinner, a guilt-trip dialog) prices the whole posture at zero.
**Long-term consequence:** users learn the interface never lies — the trust that makes the honest-limits model (Brief §7) convert instead of frustrate.

## 3. Visual foundations

The philosophies that will govern the token values (later parts define the values themselves — this section fixes the *reasoning* each value must satisfy):

- **Visual language.** Quiet surfaces, confident accents, the user's image as the visual center of gravity (D8 §9 LL1's canvas primacy, aesthetically enforced). The interface is a *studio*, not a stage: neutral enough that any photo looks right in it, distinct enough that EditFree is recognizable in a screenshot. Character comes from precision (alignment, rhythm, honest states) rather than ornament (DP-5).
- **Color philosophy.** A restrained neutral core (the studio's walls) + one decisive action accent (P2's primary-action law needs exactly one voice) + the semantic state hues (success/warn/error/info — D8 §6's data states need unambiguous rendering) — and nothing else at MVP. Every pairing designed at AA contrast from birth (DP-6; the token definition *is* the contrast check). Color never carries meaning alone (AC-8's forced-colors floor: shape/text always accompanies).
- **Typography philosophy.** One typeface family, system-stack-first (the zero-byte option is the default candidate — DP-5's spend discipline; a webfont must beat "free and instant" on measurable legibility to earn its bytes, and the D5 §10 font row is its budget). A deliberately small scale (few sizes, strong hierarchy — DP-7's one-decision law applied to reading), tuned for UI legibility on RD-phone's screen class, not editorial expression.
- **Spacing philosophy.** One geometric scale (the D8 `space.*` family's future values) applied everywhere — spacing is rhythm, and rhythm is what makes density readable (D15 §8's Canva noise is, visually, arrhythmia). Generous-by-default in chrome, tighter in dense contexts via D8 §12.3's scoped re-binding (never ad hoc).
- **Layout philosophy.** The D8 §9 region model rendered with clear figure-ground: the canvas visually *deepest* (the work), chrome visually *lightest* (the studio), overlays clearly *above* (the D8 plane order made perceptible). Alignment to the grid always; optical corrections documented when geometry lies to the eye.
- **Grid system.** A simple column grid for panel/layout composition + the spacing scale as the atomic unit (no competing units). The grid serves the collapse ladder (D8 §10.3) — breakpoint events re-flow the same grid, never introduce new geometry.
- **Elevation philosophy.** Elevation = interaction plane (D8 §9's overlay planes), expressed minimally: subtle shadow/border steps that communicate stacking without skeuomorphic depth (DP-5; heavy shadows are decoration's foot in the door). Few steps, token-fixed.
- **Border radius philosophy.** One small radius family (token-fixed, few steps): softened-tool precision — friendly enough for creators, crisp enough for a precision instrument. Radius never varies per-component-whim (DP-3).
- **Motion philosophy.** Motion is feedback only (D8 P5's law): state confirmation, spatial continuity (where a thing went), progress honesty — inside D5's frame budgets, compositor-only (D8 PR-2), reduced-motion-respectful (AC-7). Duration/easing are token-fixed (the `motion.*` family); nothing animates to impress (DP-10: performed motion is performed sincerity).
- **Iconography philosophy.** One stroke-consistent icon set (single visual weight, geometric consistency), functional icons only (every icon earns its place by disambiguating faster than its label alone — DP-2), always paired with accessible names (AC-2's semantics). Icon bytes ride the D5 budget (sprite/inline strategy decided at implementation inside the chunk map).
- **Illustration philosophy.** Near-absent by design: illustration appears only where it *explains* (empty states' invitation moments — D8 §6's Empty law) and never as ambient decoration (DP-5). Style: minimal line work in the interface's own vocabulary — no character mascots, no trend styles that date (L1 §21's durability, visually).
- **Imagery philosophy.** The user's image is the only hero imagery in the product (P1's law). Marketing/empty-state sample imagery: India-first authenticity (D15 §19's audience truth — real creator contexts, never Western-stock defaults), rights-cleared per D17's future governance.

## 4. UX principles

The permanent UX laws — each with rule, rationale, examples, and consequence. Where D8 defined the *mechanism*, these laws define the *experienced behavior* the mechanism must produce:

### UX-1 — One primary action

**Rule:** every surface presents exactly one visually dominant next step (D8 P2's structural contract, experienced).
**Rationale:** the hero journey is a sequence (D1 §9); sequences need arrows; competing calls-to-action are decision tax (DP-7).
**Examples:** landing = the upload surface (D15 §20's convention — the page *is* the action); post-cutout = export; the limit card = the reset-or-upgrade choice (one decision, honestly framed); dialogs = their least-destructive default (D8 §8's focus law).
**Long-term consequence:** flows self-navigate; the funnel's drop points (D10's product view) map to real decisions, not confusion.

### UX-2 — Progressive disclosure

**Rule:** DP-9 as interaction law: surfaces open at their simplest complete state; depth is one intent away, never pre-paid.
**Rationale:** the D15 intimidation/noise dichotomy — both failures front-load complexity the user didn't request.
**Examples:** adjustments open with the basic sliders (fine controls behind "more"); enhance offers its default before its `strength` choice; the inspector appears on selection, not permanently (D8 §9's contextual panel).
**Long-term consequence:** first-session simplicity survives every future capability.

### UX-3 — Instant feedback

**Rule:** every input acknowledges within its D5 perceptual window: local operations render live (D7 SM2's optimism), submissions confirm receipt immediately (D6 §12.1's 202-with-resource rendered as instant "working…"), and nothing the user does lands in silence.
**Rationale:** feedback is perceived speed (D8 P7); silence is where users doubt, retry, and double-submit (the failure classes D6 §17's idempotency absorbs — better never to invite them).
**Examples:** slider previews via D7's preview channel; the pending-op badge appears the frame the intent commits (D7 RC4); button-press states at frame speed (D8 §6's Active).
**Long-term consequence:** the product *feels* faster than its round-trips — the identity delivered perceptually while D5 delivers it mechanically.

### UX-4 — Error prevention

**Rule:** design prevents errors before handling them: constraints are visible before violation (upload limits shown at the surface — D6 §11's constraints echo), destructive acts are distanced from routine ones (spatial separation + the D6 §14.3 intent ceremony), and defaults are always safe.
**Rationale:** every prevented error deletes a scene, a support moment, and a trust dent (cheaper than even the best recovery — L1 §19's economics inverted).
**Examples:** the export button disables with visible reason until exportable (D8 §6's Disabled law); the deletion ceremony's typed confirmation (D6 §14.3); preprocessing bounds shown at the upload surface, not discovered at rejection.
**Long-term consequence:** the error scenes (designed in later parts) stay *rare* — dignity in failure plus scarcity of failure.

### UX-5 — Honest system states

**Rule:** the interface renders the system's true state, always (D9 SP8's piping law experienced): unknown shows as unknown, stale as stale, degraded as degraded — with D8 §6's vocabulary distinguishing them visibly.
**Rationale:** DP-10's law; the D1 F-table's designed degradations only build trust if users can *see* the honesty.
**Examples:** the quota badge renders `unknown` as a quiet placeholder, never a guessed number (D9's no-defaulted-unknowns); `SERVICE_BUSY` shows the calm pause scene with local editing visibly alive (D1 F6's UX); the warming hint says warming (D3 W3).
**Long-term consequence:** users calibrate to believe the interface — the foundation every other honesty surface (limits, deletion, retention) compounds on.

### UX-6 — Keyboard-first workflow

**Rule:** D8 P9's guarantee as daily experience: the core journey completes by keyboard; shortcuts are discoverable (the registry-driven help surface — D8 §8); focus is always visible and never lost (the trap/restore protocol experienced as continuity).
**Rationale:** the a11y floor and the power ceiling in one investment (D8 P9); trackpad-fatigued laptop creators (our RD-laptop reality) live on keys.
**Examples:** undo/redo, tool switching, export — first-class shortcuts from M-4; the canvas's one-stop focus + nudge vocabulary (D8 §8's design).
**Long-term consequence:** power users emerge from ordinary users without a mode switch; the D16 keyboard e2e stays green because the design never treats keys as secondary.

### UX-7 — Accessibility-first

**Rule:** DP-6 as interaction law: every flow works with assistive technology within the honest boundary (AC-10's canvas gap, panel-compensated); no design element ships below the checklist (later parts) that verifies D8 §13's guarantees.
**Rationale:** structural a11y (D8's primitives) needs value-level completion (contrast, labels, announcement wording) — this law is where D13 delivers its half.
**Examples:** every icon-only control carries its accessible name; scene changes announce via the Shell's live region with D13-specified wording (AC-4); the limit card reads completely in a screen reader (the honesty surfaces especially must be accessible — trust for everyone).
**Long-term consequence:** conformance is continuous, not campaign-driven; the public statement (AC-11) stays checkable.

### UX-8 — Mobile-first compatibility

**Rule:** D8 P10's contract experienced: every component designed touch-complete now (targets, gestures, no hover-only meaning) even while MVP layouts ship desktop-first — the design debt of "we'll size it for touch later" is refused at the spec level.
**Rationale:** D15 §19's India future arrives as layout work only if the components are already touch-true (D8 §10.4's promise is a design discipline, not just an architecture).
**Examples:** `target.minimum` binding every control spec; hint popovers focus/tap-reachable (D8 P10's no-hover-only); density variants tighten visuals, never hit areas (AC-9).
**Long-term consequence:** the mobile-web milestone inherits working components — the cheapest major expansion in the roadmap.

### UX-9 — Consistent interaction patterns

**Rule:** DP-3 at interaction granularity: one drag behavior, one selection model per context, one dialog grammar, one Escape ladder (D8 §7–8's monopolies) — experienced as "everything works the way the last thing worked."
**Rationale:** interaction inconsistency is the subtlest churn source (users can't name it; they just feel the product fighting them).
**Examples:** every resizable thing uses the same handles (D8 §7.2's one handle system); every list navigates identically (roving tabindex); every transient surface light-dismisses identically (D8 §8's popover law).
**Long-term consequence:** interaction knowledge transfers across every current and future surface — the suite inherits trained users.

### UX-10 — Recovery-first interaction

**Rule:** every flow assumes interruption and designs the return: work survives everything (D7 EH-C1's guarantee, rendered as calm), gestures cancel cleanly (D8 §7.4), and the recovery offer reads as a welcome-back, not an error report.
**Rationale:** real creator sessions are interrupted constantly (calls, tabs, battery, network — RD-phone life); products that treat interruption as exceptional punish their users' reality.
**Examples:** the recovery scene's framing ("pick up where you left off?" — D7 PS2's offer as invitation); degraded recovery states its limits plainly (D7 PS3's TTL honesty); every draft state is re-enterable without penalty.
**Long-term consequence:** EditFree becomes the tool that *respects your life* — retention's quiet engine (Brief §12) and the work-is-sacred principle (L1 §14) made visible.

```mermaid
graph TB
    subgraph IDENTITY["The identity claims (Brief §4 · D15 O-1)"]
        F["FASTEST"] ~~~ L["LIGHTEST"] ~~~ H["HONEST"]
    end
    subgraph LAWS["The UX laws"]
        F --> UX3["UX-3 Instant feedback"] & UX1["UX-1 One primary action"]
        L --> UX2["UX-2 Progressive disclosure"] & UX8["UX-8 Mobile-first compatibility"]
        H --> UX5["UX-5 Honest states"] & UX4["UX-4 Error prevention"] & UX10["UX-10 Recovery-first"]
        F & L & H --> UX6["UX-6 Keyboard-first"] & UX7["UX-7 A11y-first"] & UX9["UX-9 Consistency"]
    end
    LAWS --> VERIFY["Every law verifiable:<br/>D16's state coverage · the keyboard e2e ·<br/>D10's funnel evidence · the founder's own use"]
```

*Caption: the ten UX laws as the identity claims' experiential enforcement — each law traces to what the product promises, and each is verifiable by an existing instrument. Design serves the position; the position is checkable.*

## 5. Design tokens

### 5.1 The token system's place

This section populates D8 §12's architecture: the three strata (base → semantic → component), the reference-direction law, the required semantic families (D8 §12.2's list — surface, text, action, focus, space, motion, target), and the build-time-generation/custom-property-runtime delivery (D8 §12.5) are all fixed upstream — D13 defines the *families' contents and the rules governing their values*. Exact numeric values land in the token source files at M-4's build (the code-adjacent truth, same-unit-maintained — D8 GV-5); this section is the binding specification those files implement. **The theme guarantee, restated as this section's law:** components consume semantic/component tokens exclusively (D8 §12.1), so every family below is *replaceable as a binding* — dark mode, high contrast, or a future brand theme re-bind semantic values without touching one component spec (D8 §12.4's readiness, delivered by discipline here).

### 5.2 Color tokens

**Purpose:** the complete color vocabulary — every rendered color in EditFree resolves to a color token; no literal color values exist in components (D8 §12.1's lint law).
**Philosophy:** §3's restraint: one neutral ramp (the studio), one action accent, four semantic state hues, and the canvas-support colors (checkerboard transparency, canvas backdrop) — the complete MVP set. Ramps are *perceptually stepped* (each step visibly distinct at UI sizes, not mathematically pretty), and every foreground/background pairing the system permits is AA-verified at definition (DP-6's palette-level conformance — the token file carries the contrast matrix as documentation).
**Naming convention:** base: `color.neutral.{step}`, `color.accent.{step}`, `color.{state}.{step}` (state ∈ success/warn/error/info); semantic (the consumed layer): `surface.{base|raised|sunken|overlay}`, `text.{primary|secondary|muted|inverse|onAccent}`, `action.{primary|primaryHover|primaryActive|disabled}`, `border.{default|strong|focus}`, `state.{success|warn|error|info}.{surface|text|border}`, `canvas.{backdrop|checkerLight|checkerDark}`.
**Hierarchy:** semantic tokens reference base ramp steps; component tokens (per-component specs, later parts) reference semantics only — never ramps (D8's strata law).
**Usage rules:** meaning never rides color alone (AC-8 — every state hue pairs with shape/text); the accent appears exactly where primary action lives (UX-1's one-voice law — accent sprawl is the first consistency rot); neutrals carry all chrome (the studio stays quiet, §3).
**Accessibility:** the AA matrix at definition; `text.muted`'s floor is still-readable (muted ≠ decorative gray soup); focus ring contrast against *both* light surfaces and the accent (§5.16's family); forced-colors compatibility verified per D8 AC-8.
**Performance:** color tokens compile to custom properties (zero runtime cost — D8 §12.5); the ramp count is deliberately small (unused steps are deleted, not kept "just in case" — DP-5 applied to the palette itself).
**Anti-patterns:** per-component custom colors; opacity-hacked variants (use defined steps — §5.12's opacity family is for *element* transparency, not color mixing); semantic bypass (`color.neutral.3` in a component is the lint violation D8 §12.1 names).
**Extensibility:** dark mode = a second binding of the *semantic* layer (the ramps may extend; the semantics re-point — zero component changes); brand themes (suite era) re-bind `action.*`.

### 5.3 Typography tokens

**Purpose:** every text rendering resolves to a type token: family, size, weight, line-height, letter-spacing as composed styles.
**Philosophy:** §3's system-stack-first (the zero-byte default; any webfont candidate must win a founder-signed D5 §10 font-row trade); a small scale — display, title, body, label, caption class steps — with hierarchy carried by weight+size *together* (never size alone at UI scale).
**Naming:** base: `font.family.{ui|mono}`, `font.size.{step}`, `font.weight.{regular|medium|semibold}`, `font.lineHeight.{tight|normal}`, composed semantic styles: `type.{display|title|body|bodyStrong|label|caption}` — components consume `type.*` styles, not raw size/weight pairs (composition at the token layer keeps text consistent — DP-3).
**Hierarchy:** `type.*` composes base font tokens; component specs reference `type.*` only.
**Usage rules:** no ad-hoc size/weight combinations (the composed styles are the complete menu); truncation/wrapping behavior is specified per component (not a token concern); numerals in quota/countdown surfaces use tabular figures where the stack provides them (the honest-limits numbers shouldn't jitter — UX-5's calm).
**Accessibility:** minimum effective sizes per class (the caption floor respects RD-phone legibility); line-height floors for readability; user font-size scaling respected (relative units in the compiled output — the platform's zoom must work, D8 AC-1's substance).
**Performance:** system stack = zero font bytes, zero FOUT/FOIT class problems (the D5 §11 first-paint row thanks it); if a webfont ever wins its trade, subsetting + `font-display` policy ride the same token file's documentation.
**Anti-patterns:** component-local font styling; scale inflation (a new size step requires a GV-2-class token addition with justification — "it looked slightly off" is not justification).
**Extensibility:** localization (D15 §19's Hindi+ future) may extend the family stack per script — a binding-level change, planned-for now by keeping family a token.

### 5.4 Spacing tokens

**Purpose:** all whitespace — padding, gaps, margins, layout offsets — resolves to the spacing scale.
**Philosophy:** one geometric-ish scale (§3's rhythm; small steps dense at the low end for control interiors, widening for layout), consumed semantically where D8's contracts name them (`space.region` — D8 §12.2's required family — plus `space.{inline|stack|inset}.{step}` semantic aliases for common patterns).
**Naming:** base: `space.{0|1|2|3|4|5|6|7|8}` (the scale); semantic: `space.inset.{compact|default|comfortable}`, `space.stack.{tight|default|loose}`, `space.region.*` (the D8 §9 region dimensions).
**Hierarchy:** semantic spacing references scale steps; components consume semantics for their named patterns, scale steps for interior fine placement.
**Usage rules:** no literal pixel spacing anywhere (lint-caught); optical adjustments (the rare "geometry lies" case — §3's layout philosophy) are documented exceptions in the component's spec, not silent nudges.
**Accessibility:** spacing is target-adjacency's tool — adjacent interactive elements maintain the separation floor (pairs with §5.15's target family — fat-finger safety is spacing law, D8 AC-9).
**Performance:** custom-property compilation; density re-binding (D8 §12.3's scoped mechanism) uses the semantic layer (the D8 §10 device-class density values re-bind `space.inset/stack` — components unchanged).
**Anti-patterns:** margin-collapse dependence (layout composites own arrangement — D8 CR1); spacing-by-empty-elements; per-surface custom scales.
**Extensibility:** density variants (compact mode, the mobile-web rungs) are semantic re-bindings — the D8 §10.4 promise's token half.

### 5.5 Radius tokens

**Purpose/Philosophy:** the §3 radius family: few steps (`radius.{none|small|medium|round}`), softened-tool precision, fixed per component *class* in specs (all buttons share one radius; all cards share one).
**Naming/Hierarchy:** base steps consumed directly by component specs (a semantic layer adds nothing at four steps — L1 §5's proportionality inside the token system).
**Usage rules:** no per-instance radius variation; `round` reserved for genuinely circular affordances (avatar-class, toggle knobs).
**Accessibility:** radius never reduces the visible focus ring's continuity (§5.16 rings outside the radius cleanly).
**Performance:** zero-cost properties.
**Anti-patterns:** radius-as-brand-expression sprawl (one product, one curvature voice — DP-3).
**Extensibility:** a theme may re-bind the family's values (sharper/softer voice) globally.

### 5.6 Border tokens

**Purpose:** stroke widths + the border-color semantics (§5.2's `border.*`).
**Philosophy:** borders are structure's quietest tool (prefer them to shadows for separation at rest — §5.7's restraint depends on borders doing the daily work).
**Naming:** `borderWidth.{hairline|default|strong}`; colors from `border.{default|strong|focus}`.
**Usage rules:** separation strategy per surface is spec'd (border vs spacing vs elevation — never stacked redundantly); the `focus` border color belongs to the focus system exclusively (§5.16).
**Accessibility:** forced-colors mode keeps borders (D8 AC-8's floor — borders are the information that survives).
**Anti-patterns:** border-color as state signaling without the paired state semantics (§5.2's state family carries meaning).
**Extensibility:** theme re-binding.

### 5.7 Shadow tokens

**Purpose:** the elevation steps' visual rendering (§5.8's partner).
**Philosophy:** §3's minimal elevation: few, soft, functional — shadows communicate plane, never decorate; the deepest shadow in the system is "clearly floating," not "dramatically lit."
**Naming:** `shadow.{none|raised|overlay|modal}` — named by *plane*, not by size (the D8 §9 overlay order is the semantic).
**Usage rules:** shadows attach to plane changes only (a shadow on a non-floating element is decoration — DP-5's refusal); one shadow per element (no stacked shadow compositions).
**Accessibility:** shadows never carry sole meaning (planes are also structural — DOM order, focus behavior).
**Performance:** compositor-friendly values (D8 PR-2/PR-3's containment—the shadow steps are chosen to avoid repaint-heavy spreads on RD-phone).
**Anti-patterns:** brand-glow shadows; hover-shadow inflation (hover feedback is §5.2's hover semantics, not levitation).
**Extensibility:** dark-mode re-binding replaces shadow strategy (dark themes lean on borders/surface steps — the semantic layer absorbs this).

### 5.8 Elevation tokens

**Purpose:** the plane system as tokens — pairing §5.7's shadows with §5.13's z-indices per D8 §9's overlay planes.
**Philosophy:** elevation is *architecture made visible* (D8 LL4's plane order); the token family exists so plane membership is one declaration, not three coordinated properties.
**Naming:** `elevation.{base|raised|canvasOverlay|popover|dialog|toast}` — composing shadow + z-index + (where needed) backdrop treatment per plane.
**Usage rules:** components declare their elevation by plane name exclusively (the composition is the token's job); no component assembles its own shadow/z-index pair (D8 LL4's monopoly, token-enforced).
**Anti-patterns:** ad-hoc z-index or shadow outside the elevation family (the "z-index wars" D8 §9 killed stay killed).
**Extensibility:** new planes require a D8 §9 amendment first (structure), then the token (value) — the bones/skin order holding.

### 5.9 Motion tokens

**Purpose:** all animation resolves to motion tokens: what may move, how long, with what curve (composing §5.10–§5.11).
**Philosophy:** §3's feedback-only law; the family is small because legitimate motion is small: state transitions, spatial continuity, progress indication.
**Naming:** semantic motion styles: `motion.{feedback|transition|progress}` composing duration + easing; the reduced-motion variants are *part of each token's definition* (D8 AC-7's mechanism: every motion token carries its reduced binding — opacity-swap or instant).
**Usage rules:** components consume `motion.*` styles only; compositor-only properties (D8 PR-2's law — the tokens themselves only express transform/opacity motion); nothing loops ambiently.
**Accessibility:** the reduced-motion binding is non-optional per token (a motion token without its reduced variant fails review).
**Performance:** durations inside D5 §12's frame-budget reasoning (fast enough to never gate content — D8 P7's no-animation-gated-content).
**Anti-patterns:** entrance choreography; staggered reveals; duration inflation for drama.
**Extensibility:** the family grows only with new *feedback classes* (rare); themes never re-bind motion (motion is behavior, not skin — consistency across themes).

### 5.10 Duration tokens

**Purpose/Philosophy:** the time steps motion composes: `duration.{instant|fast|normal}` — three steps, deliberately few (perceptual categories, not a timeline palette).
**Usage rules:** consumed by `motion.*` compositions; direct component use only for behavioral timing that isn't motion (toast auto-dissolve — D8 §6's Success exit) where the same steps apply.
**Anti-patterns:** custom milliseconds anywhere; "slow" as a step (nothing in EditFree is designed to feel slow — a need for slow is a design smell).

### 5.11 Easing tokens

**Purpose/Philosophy:** `easing.{standard|decelerate|accelerate}` — the physical-plausibility minimum (things settle naturally); no novelty curves (bounce/elastic are performed sincerity — DP-10).
**Usage rules:** composed by `motion.*`; exit motion accelerates, entry decelerates (the standard grammar).
**Anti-patterns:** per-component custom curves.

### 5.12 Opacity tokens

**Purpose:** element-level transparency semantics: `opacity.{disabled|overlay|scrim|hint}`.
**Philosophy:** opacity carries *state* (disabled's reduction, D8 §6) and *layering* (scrims), never color mixing (§5.2's anti-pattern).
**Usage rules:** disabled state uses `opacity.disabled` + the interaction removal (opacity alone isn't disabling — the behavior is D8 §6's contract); scrims use their token with the paired elevation.
**Accessibility:** `opacity.disabled`'s floor keeps disabled text at its readable contrast bound (dimmed but legible — the reason-discovery affordance D8 §6 requires needs readable context).
**Anti-patterns:** opacity as hover feedback (hover has its color semantics); stacked opacity multiplication.

### 5.13 Z-index tokens

**Purpose:** the stacking scale behind §5.8's elevation: `z.{base|raised|canvasOverlay|popover|dialog|toast}` mirroring D8 §9's plane order exactly.
**Philosophy/Usage:** consumed *only* through elevation tokens (§5.8's monopoly); the values are widely spaced constants (insertion room without renumbering).
**Anti-patterns:** any literal z-index in component code (the lint rule's simplest catch); "z-index: 9999" archaeology (structurally impossible under the monopoly).
**Extensibility:** new planes ride D8 amendments (§5.8's rule).

### 5.14 Breakpoint tokens

**Purpose:** the D8 §10.2 structural events as tokens: `breakpoint.{inspectorCollapse|railTransform|dialogSheet}` — named for what they *do*, never device names (D8's law, tokenized).
**Philosophy:** the values derive from content thresholds (the canvas-floor math — D8 LL3) once M-4's real layouts measure them; the tokens exist from the start so no media query ever hardcodes a width.
**Usage rules:** layout-layer consumption only (D8 §4's Layout layer owns response — components below it are width-agnostic by design); the D8 §10.3 ladder's rungs are these tokens' firing order.
**Anti-patterns:** component-level media queries (a component that knows the viewport violates D8's layer law); device-name breakpoints.
**Extensibility:** the mobile-web milestone's rungs are already named; new structural events require D8 §10 amendments first.

### 5.15 Icon size tokens

**Purpose:** `iconSize.{small|default|large}` — the icon system's (§3's iconography) size steps, aligned to the type scale's optical sizes.
**Usage rules:** icons render at token sizes only (no arbitrary scaling — stroke consistency dies at odd sizes); icon-only controls pair `iconSize` with `target.minimum` (§5.16's neighbor — visual size ≠ hit size, D8 AC-9).
**Performance:** the sprite/inline decision at M-4 rides D5's chunk accounting; sizes stay few so the asset pipeline stays simple.
**Anti-patterns:** decorative icon inflation; text-adjacent icons mismatched to their type style's optical size.

### 5.16 Focus ring and target tokens

**Purpose:** the two D8-mandated a11y families, populated: `focus.ring.{width|offset|color}` (the always-visible focus rendering — D8 AC-5's law) and `target.minimum` (the hit-area floor — D8 AC-9/P10).
**Philosophy:** the focus ring is EditFree's most *principled* visual element — it renders identically on every focusable thing (DP-3 at its most literal), outside the element's radius (§5.5), at contrast verified against every surface it can appear on (§5.2's matrix includes ring-on-surface pairs).
**Usage rules:** the ring is primitive-tier rendered (D8 §5's inheritance — no component draws its own focus); `target.minimum` binds every control spec's hit geometry (padding invisibly where visual size is smaller — AC-9's mechanism); density variants never shrink targets (D8's law, token-enforced).
**Accessibility:** this family *is* accessibility infrastructure; its values are founder-signed with the a11y checklist (later parts) as their review context.
**Anti-patterns:** focus suppression anywhere (`outline: none` without the ring is the classic crime — lint-banned); target-shrinking density hacks.
**Extensibility:** high-contrast binding re-points ring color/width (D8 AC-8's readiness).

### 5.17 Integration summary

The families above complete D8 §12.2's required set (surface/text/action → §5.2; focus → §5.16; space → §5.4; motion → §5.9–11; target → §5.16) and extend it with the operational families the specs need (§5.5–§5.15) — each extension is a D8 GV-2 family addition, named here as the amendment's content (D8 §12.2 gains: border, shadow/elevation, opacity, z-index, breakpoint, iconSize as required families at D13's approval — one visible amendment, D0 §21). Every family obeys the strata law, compiles at build time, re-binds for themes at the semantic layer, and carries its byte cost in the D5 ledger (the token compilation's output size is part of the critical-path accounting — DP-5 to the last kilobyte).

## 6. Component specifications

### 6.1 Specification conventions

Every spec below follows one contract: components sit in their D8 §5 tier (Controls unless noted); consume **only** §5's tokens (component-token sets referencing semantics — D8 §12.1's law); render **all applicable D8 §6 states** (the state list per spec is exhaustive — an unlisted state is inapplicable, not unspecified); inherit a11y from their primitives (D8 AC-3 — specs state *requirements*, primitives implement them); bind `target.minimum` on every interactive surface (P10); and ride the D8 interaction/focus systems exclusively (no component-local gestures or focus logic — D8 §7–8's monopolies). **Responsive behavior** is uniform unless noted: components are width-agnostic (D8 §5.14's law — layout adapts, components don't), touch-complete from birth (UX-8), density-adaptive via scoped re-binding only (§5.4). **Performance** is uniform unless noted: token-driven styling (zero runtime style computation), compositor-only motion (§5.9), no layout-shifting state changes (D8's CLS goal). Per-component text below covers what varies.

**Taxonomy consolidations (DP-3's one-pattern law, applied to the requested set):** **Modal** is not a separate component — it is Dialog's blocking usage (all EditFree dialogs are modal per D8 §8's trap; a non-modal "dialog" is a Popover or Drawer). **Snackbar** and **Notification** are not separate components — they are the Toast family's variants (action-bearing toast; persistent-until-dismissed toast) — one transient-message system, one region, one grammar (D8 §9's toast plane monopoly). The consolidations are named so the vocabulary never forks.

### 6.2 Button

**Purpose:** the committed-action control — the carrier of UX-1's one-primary-action law.
**Philosophy:** buttons are promises: their weight signals their consequence (DP-4); exactly one primary per surface.
**Anatomy:** container + label (+ optional leading icon at `iconSize.small`); loading state adds an inline progress indicator replacing the icon slot (never the label — the promise stays readable).
**Variants:** `primary` (the accent voice — one per surface), `secondary` (neutral, bordered), `ghost` (chrome-light contexts: toolbars, cards), `danger` (destructive commitment — `state.error` semantics; always paired with UX-4's distancing).
**States:** rest · hover · focus · active · disabled (with discoverable reason — D8 §6) · loading (in-flight commitment: non-interactive, progress-indicating, label intact).
**Behavior & interaction:** commit-on-release (D8 §7.2); loading prevents double-commit (the idempotency UX — D6 §17's client-side manners); disabled never removes from tab order silently when the reason affordance needs focus reach (spec'd per instance).
**A11y & keyboard:** native `button` semantics (AC-2); Enter/Space activate; loading announces via the live region when it represents a submitted intent (AC-4).
**Tokens:** `action.*` / `surface.*` / `text.onAccent|primary` / `type.label` / `radius.small` / `space.inset.*` / `focus.ring.*` / `motion.feedback` / `target.minimum`.
**Usage:** verbs, not nouns ("Export", never "Exportation"); primary carries the surface's arrow (UX-1); danger never sits adjacent to primary (UX-4).
**Anti-patterns:** two primaries; icon-only usage (that's IconButton); link-styled buttons for real actions.
**Extensibility:** size variants (compact) via component tokens; suite-era split-button as a *new* composite, not a Button mutation.

### 6.3 Icon Button

**Purpose:** space-efficient action for icon-unambiguous intents (tool rail, chrome corners).
**Philosophy:** icon-only is earned, not defaulted (DP-2): only where the icon's meaning is conventional (close, undo) or taught-by-rail-context.
**Anatomy:** icon (`iconSize.default`) in a square hit area (`target.minimum` — visual may be smaller, hit never).
**Variants:** `ghost` (default), `toggle` (pressed state for tool selection — carries `aria-pressed`).
**States:** rest · hover · focus · active · selected (toggle variant — D8 §6's Selected) · disabled.
**Behavior:** as Button; toggle variant persists selection per the selection model (D8 §7.2).
**A11y & keyboard:** accessible name **mandatory** (the spec's hardest rule — an unnamed icon button fails review); hint popover on focus/hover carries the same name (P10's no-hover-only).
**Tokens:** as Button + `iconSize.*`; selected state uses `action.primary` semantics at reduced emphasis.
**Anti-patterns:** ambiguous icons without labels nearby; icon buttons for destructive acts (destruction deserves words — UX-4).

### 6.4 Input

**Purpose:** single-line text entry (email at sign-up, the D6 §14.3 confirm field, future search).
**Philosophy:** inputs are honest containers: their state is always visible (DP-2), their validation is preventive-first (UX-4 — constraints shown before violation).
**Anatomy:** field container + value + placeholder (supplementary, never the only label — a11y law) + label (visible; floating-label tricks refused) + optional helper/error line (one line, swapped by state — no layout shift).
**Variants:** `default`, `withAction` (trailing inline action — e.g., visibility toggle).
**States:** rest · hover · focus (ring + border shift) · filled · disabled · error (paired `state.error` border+text+icon — never color alone, AC-8) · loading (async validation, rare).
**Behavior:** validation on blur-then-live (first check at blur; once errored, live re-validation until clean — the forgiving rhythm); error text names the fix, not the failure (copy standards, later parts).
**A11y & keyboard:** native input semantics; label association; error announced via `aria-describedby`; full platform text-editing keys untouched (D8 §7.3's typing precedence).
**Tokens:** `surface.sunken` / `border.*` / `text.*` / `type.body|caption` / `radius.small` / `space.inset.default` / `focus.ring.*` / `state.error.*`.
**Anti-patterns:** placeholder-as-label; premature validation (erroring while the user still types their first attempt); character-counter theater on unbounded fields.

### 6.5 Textarea

**Purpose:** the multiline Input (feedback surfaces, future descriptive fields — minimal at MVP).
**Spec:** inherits §6.4 entirely; adds: auto-grow within min/max row bounds (no inner scrollbars until max — then internal scroll per D8 §9's ownership); manual resize disabled (layout integrity — LL-class discipline); all else identical.
**Anti-patterns:** textarea where structured input serves (a preset picker is not a textarea).

### 6.6 Dropdown (Menu)

**Purpose:** an action list under an invoker (overflow menus, context menus' pointer-invoked sibling — D8 §7.2).
**Philosophy:** menus are *action* surfaces (verbs); value-picking belongs to Select (§6.7) — the split is the DP-3 vocabulary.
**Anatomy:** invoker (Button/IconButton) + popover panel (listbox-class — D8 §8) + MenuItems (icon-optional, danger-variant-capable, disabled-capable) + optional separators/section labels.
**States (panel):** open/closed; (items): rest · hover · focus · disabled · danger.
**Behavior & interaction:** opens on invoker activation; focus moves in (D8 §8's listbox rule); roving arrows; Enter commits + closes + restores focus; Escape/light-dismiss closes without action (§7.4's abandonment); danger items follow UX-4's distancing (separated, never first).
**A11y & keyboard:** menu/menuitem semantics via the popover+roving primitives; typeahead where item count warrants.
**Tokens:** `elevation.popover` / `surface.raised` / `space.*` / `type.body` / item states via `action`/`state` semantics.
**Anti-patterns:** menus as navigation; nested submenus at MVP (depth is a redesign signal — DP-1); mixed verbs-and-values in one panel.

### 6.7 Select

**Purpose:** single-value choice from a bounded set (export preset picker's compact form, future settings).
**Philosophy:** for ≤4 visible options prefer SegmentedControl/Radio (choices visible beat choices hidden — DP-2); Select earns its place at longer lists.
**Anatomy:** trigger (current value + chevron) + listbox popover + options (selected-marked).
**States:** trigger: rest · hover · focus · disabled · error; options: rest · hover/active-descendant · selected · disabled.
**Behavior & keyboard:** full listbox grammar (open on activation/arrows; roving; typeahead; Enter commits; Escape abandons — §7.4); selected option marked non-color-only (check + weight).
**A11y:** combobox/listbox pattern via primitives; value changes announced.
**Tokens:** as Input (trigger) + Dropdown (panel).
**Anti-patterns:** Select for binary choices (Toggle/Checkbox); Select as menu (verbs go to §6.6).

### 6.8 Checkbox

**Purpose:** independent boolean opt-in/out (consent surfaces — D4 §16.2's notices; future settings).
**Anatomy:** box (checked/unchecked/indeterminate glyph states) + label (clickable, part of the target).
**States:** rest · hover · focus · checked · unchecked · indeterminate (list-parent use only) · disabled.
**Behavior & keyboard:** Space toggles; label-click toggles; never auto-submits (a checkbox is a statement, not a trigger — DP-4).
**A11y:** native semantics; indeterminate set programmatically with its ARIA state.
**Tokens:** `action.primary` (checked fill) / `border.strong` / `radius.small`'s smallest / `focus.ring.*` / `target.minimum` (the full label row is the target).
**Anti-patterns:** checkbox-as-toggle for immediate effects (§6.10 owns those); pre-checked consent (DP-10 — dark-pattern class, banned outright).

### 6.9 Radio

**Purpose:** exclusive choice among visible options (the export preset list's form, `strength` selection surfaces).
**Anatomy:** ring (selected dot) + label per option; options grouped with a group label.
**States:** per option: rest · hover · focus · selected · disabled.
**Behavior & keyboard:** roving group (one tab stop — D8's roving primitive; arrows move selection); selection follows focus per the platform convention.
**A11y:** radiogroup semantics; group label mandatory.
**Tokens:** as Checkbox with `radius.round`.
**Anti-patterns:** radios for >∼6 options (Select's territory); orphan radios without groups.

### 6.10 Toggle (Switch)

**Purpose:** immediate-effect binary state (settings that apply on flip).
**Philosophy:** the toggle's motion *is* its receipt (UX-3): the flip animates (`motion.feedback`) and the effect is instant — no save step.
**Anatomy:** track + knob + label; state also carried by track fill (never knob-position alone — AC-8).
**States:** rest · hover · focus · on · off · disabled · pending (async flip: knob holds mid-transition with subtle progress — honest in-flight, UX-5).
**Behavior & keyboard:** Space/Enter flips; pending prevents re-flip; failure reverts with a toast explaining (D9 §6.6's duties rendered).
**A11y:** switch semantics; on/off announced.
**Tokens:** `action.primary` (on-track) / `radius.round` / `motion.feedback` / `target.minimum`.
**Anti-patterns:** toggles that need a save button (that's a Checkbox in a form); ambiguous label polarity ("Disable notifications: on" — copy law: label the *positive* state).

### 6.11 Slider

**Purpose:** continuous/stepped value within a visible range — the adjustment controls' core (D7 §11's live-preview row).
**Philosophy:** the slider is EditFree's most performance-critical control: its preview rides D7 RC1's channel (gesture values never touch stores mid-drag — D9 §3's temporary state).
**Anatomy:** track (filled-to-value) + thumb + label + live value readout (tabular numerals — §5.3) + optional center-detent mark (adjustments' zero point).
**States:** rest · hover · focus · dragging (value streaming to preview) · disabled.
**Behavior & interaction:** drag via the D8 drag system (slop, cancellation — Escape reverts to gesture-start, §7.4); commit on release (the D7 §11 adjustment row's commit semantics); double-click/tap the detent resets to default (a documented convention, not a hidden trick — surfaced in the hint).
**A11y & keyboard:** slider semantics with value text; arrows step, Shift-arrows step coarse, Home/End to bounds — the full keyboard equivalence of the drag (D8 P4's paired paths; the AC-10 compensation pattern).
**Tokens:** `action.primary` (fill) / `border.*` (track) / `radius.round` (thumb) / `focus.ring.*` / `target.minimum` (thumb hit area exceeds its visual).
**Performance:** the preview channel is mandatory (a store-writing slider is a build failure by D9's law); readout updates ride the same frame as the preview.
**Anti-patterns:** sliders without keyboard steps; unlabeled ranges; slider-for-choice (three positions = SegmentedControl).

### 6.12 Progress Bar

**Purpose:** determinate progress where real fractions exist (upload bytes — D1 F3's determinate bar).
**Philosophy:** determinate only where honestly determinate (DP-10): uploads yes (bytes are real); AI jobs **no** (D6 §12.3's percentage ban — jobs use the wait scenes' staged hints, never this component).
**Anatomy:** track + fill + label + value text (percent or bytes-of-bytes).
**States:** in-progress · paused (resumable uploads — D7 §12.4) · error (paired with the retry affordance) · complete (brief Success beat, then dissolves — D8 §6).
**Behavior:** fill animates smoothly between real values (`motion.progress`) but never *invents* motion (no crawling-to-look-busy — the honesty line).
**A11y:** progressbar semantics with valuenow/valuetext; state changes announced at sensible throttle (not per-percent — AC-4's calm).
**Tokens:** `action.primary` (fill) / `surface.sunken` (track) / `state.error.*` / `type.caption`.
**Anti-patterns:** indeterminate mode (this component has none — indeterminate waits are scenes with hints, by design); progress theater.

### 6.13 Tooltip (Hint popover)

**Purpose:** the name/shortcut surface for compressed chrome (icon-only rail labels, shortcut discovery — D8 §8's hint-class).
**Philosophy:** tooltips carry *names and keys*, never essential instructions (P10's no-hover-only: everything a tooltip says is discoverable elsewhere).
**Anatomy:** text (label + optional shortcut chip) in a minimal panel; no interactive content **ever** (interactive floating content is a Popover).
**States:** hidden · shown (on hover-intent delay *and* on focus — the dual trigger is law).
**Behavior:** show on focus immediately, on hover after intent delay (`duration.fast`); hide on blur/leave/Escape; never traps, never captures.
**A11y:** described-by association; focus-triggered display is the keyboard path (P10).
**Tokens:** `elevation.popover` / `surface.overlay` (inverse scheme for contrast) / `type.caption` / `opacity.hint`-free (full opacity — legibility over subtlety).
**Anti-patterns:** tooltips as help documentation; interactive tooltips; touch-triggered tooltip dependence (touch gets the same info via long-press context or visible labels).

### 6.14 Popover

**Purpose:** the general floating-panel primitive-consumer: fine-control surfaces (future color/parameter panels), rich hints, the collapsed-inspector's overlay form (D8 §10.3).
**Philosophy:** a popover is a *temporary room*, not a dialog: light-dismissed, non-blocking, contextual (D8 §8's popover law).
**Anatomy:** anchored panel (positioning engine — flip/shift per D8 §9) + optional arrow + content (composed from lower tiers — CR2's slots).
**States:** closed · open · repositioning (viewport-driven flip — instant, non-animated; motion here reads as instability).
**Behavior & keyboard:** listbox-class popovers move focus in; panel-class keep invoker focus until user enters (D8 §8's split); Escape closes + restores (the ladder); light-dismiss preserves focus position.
**A11y:** the primitive's wiring (expanded state, controls relationship); content follows its own semantics.
**Tokens:** `elevation.popover` / `surface.raised` / `radius.medium` / `space.inset.default`.
**Anti-patterns:** popovers for confirmations (Dialog's job — blocking deserves blocking); nested popovers beyond hint-on-menu.

### 6.15 Dialog

**Purpose:** the blocking decision surface: confirmations, the deletion ceremonies (D6 §14.3), sign-up/upgrade forms (D7 §14's auth chunk surfaces). **All EditFree dialogs are modal** (the §6.1 consolidation — Modal is this component's nature, not a variant).
**Philosophy:** a dialog is an interruption and must earn it (D8 EH-C2's never-modal-unless-blocking): if the user's next act doesn't *require* the answer, it isn't a Dialog.
**Anatomy:** scrim (`opacity.scrim` + elevation.dialog) + panel (title / body slot / action row — CR2's slots) + close affordance where dismissal is safe.
**Variants:** `standard` (size classes per D8 §9's tokens), `destructive` (danger-primary action + the typed-intent field where D6 §14.3 demands), `sheet` (the small-viewport form — D8 §10.3's rung, same component).
**States:** closed · open · busy (an in-flight action disables the action row, progress-indicated — no half-committed dismissals, D9 TX2's UX face).
**Behavior & keyboard:** the full D8 §8 trap protocol (focus in, cycle, restore); Escape = cancel, never confirm; initial focus on the least-destructive control; stacking LIFO discouraged past two.
**A11y:** dialog semantics + label/description wiring; background inert (D8 §8's backgrounding); open/close announced.
**Tokens:** `elevation.dialog` / `surface.raised` / `radius.medium` / `space.inset.comfortable` / action row per Button specs.
**Anti-patterns:** dialogs for information (a toast or inline surface serves); confirm-shaming copy (DP-10 — the cancel action is always neutrally worded); unload-blocking abuse.

### 6.16 Drawer

**Purpose:** the edge-anchored panel: the collapsed inspector's slide-over (D8 §10.3 rung 1) and the mobile-web bottom sheet (rung 3) — one component, two edges.
**Philosophy:** a drawer extends the workspace temporarily; it is *modal-lite* (blocks its region, not the world) unless carrying a blocking flow (then it's a Dialog in drawer clothing — use Dialog).
**Anatomy:** panel (right-edge at desktop rungs; bottom-edge at sheet rungs) + drag-handle affordance (touch) + content slots.
**States:** closed · open · dragging (touch dismissal gesture — threshold-armed per D8 §7.2).
**Behavior & keyboard:** opens from its trigger with focus moving in; Escape closes + restores; swipe-dismiss on touch with cancellation (release under threshold reverts — §7.4).
**A11y:** complementary/dialog semantics per usage; the same trap rules when blocking.
**Tokens:** `elevation.dialog` / `surface.raised` / `motion.transition` (edge slide — the spatial-continuity exception that earns motion, §3).
**Anti-patterns:** drawers as navigation chrome (EditFree's geography is fixed — D8 §9); competing simultaneous drawers.

### 6.17 Toast

**Purpose:** the transient message system — **the one component for Snackbar and Notification intents** (§6.1's consolidation): brief confirmations (D8 §6's Success), action-bearing notices, persistent-until-dismissed system messages.
**Philosophy:** toasts are the product's quiet voice (DP-7): peripheral, non-blocking, self-effacing; anything demanding action *now* is not a toast (scene or dialog territory — D7 §16.2's routing).
**Anatomy:** panel (icon + text + optional single action + optional dismiss) in the Shell's toast region (D8 §9's plane — one region, stacked, bounded count, queue overflow).
**Variants:** `confirm` (auto-dissolve at `duration.normal`-class timing), `action` (the snackbar intent: one action, longer dwell, dismissible), `persistent` (the notification intent: dismiss-only — used sparingly: pacing notices, the D9 ST-F5 at-risk notice).
**States:** entering · resting · dismissing (motion.transition, reduced-motion-instant).
**Behavior & keyboard:** never steals focus (AC-4's live-region announcement carries the content); the action variant's control is reachable via a documented focus shortcut (the toast-region jump — registry-listed); hover/focus pauses auto-dissolve (respect for readers).
**A11y:** polite live-region announcements (one region — D8 AC-4's monopoly); status vs alert semantics per variant severity.
**Tokens:** `elevation.toast` / `surface.overlay` / `state.*` per severity / `type.body` / `motion.transition`.
**Anti-patterns:** toast storms (the queue bounds them; the *design* prevents them — batch outcomes into one message); toasts for errors that need scenes (the router decides — D7 §16); undo-critical actions with only-toast recovery windows.

### 6.18 Card

**Purpose:** the contained-object composite (D8 §5's Composite tier): project cards (D6 §13's history), future gallery objects.
**Philosophy:** a card is a *thing*, not a region: it represents one nameable object with its actions (DP-8's object-shaped UI).
**Anatomy:** container + media slot (the project thumbnail — reference-rendered) + content slot (title, the expiry line — D4 §14.2's honest clock) + action slot (CR2's composition).
**States:** rest · hover (action-reveal permitted *with* the P10 rule — revealed actions focus-reachable) · focus (the whole card as one stop where it's one action; roving-interior where multiple) · selected (list context) · loading (skeleton per D8 §6) · expired-warning (the expiry line's `state.warn` rendering as the clock nears — UX-5's honesty).
**Behavior:** primary action = open (whole-card affordance); secondary actions in the slot (delete via its ceremony — never one-tap destruction, UX-4).
**A11y:** heading-anchored structure; the expiry clock readable in full ("expires in 3 days" — never icon-only).
**Tokens:** `surface.raised` / `radius.medium` / `border.default` / `elevation.raised` / `space.inset.default`.
**Anti-patterns:** cards as layout regions (regions are D8 §9's); action overload (>2 secondary actions = the card wants a menu).

### 6.19 Badge

**Purpose:** compact status/count annotation — **the QuotaBadge's foundation** (D8 §5's feature component composes this control): remaining-edits count, rung indicators.
**Philosophy:** badges state facts, never demand attention (DP-7): no pulsing, no attention motion — the quota badge in particular is *standing honesty*, not nagging (D6 §15.1's rendering-frequency judgment).
**Anatomy:** compact container + text (count/label) + optional leading dot/icon.
**Variants:** `neutral` / `state.{success|warn|error|info}` (the quota badge shifts neutral→warn as remaining approaches zero — the honest gradient, UX-5).
**States:** static (its content changes; the component doesn't interact) · unknown (the D9 no-defaulted-unknowns placeholder rendering — a quiet dash, never a fake number).
**A11y:** text-complete meaning (the count's context in accessible text: "3 AI edits remaining today").
**Tokens:** `state.*.surface|text` / `radius.round` / `type.caption` / `space.inset.compact`.
**Anti-patterns:** badge-as-button (interactive quota surfaces are the feature component's affordance, not the badge); red-dot anxiety patterns (DP-10 — no manufactured urgency).

### 6.20 Chip

**Purpose:** compact selectable/removable tokens: the export preset picker's selected-platform form, future filter/tag surfaces.
**Philosophy:** chips are choices made visible (DP-2) — the preset chips let the creator *see* their platforms rather than recall a dropdown's state.
**Anatomy:** container + label (+ optional leading icon; + trailing remove affordance where removable — its own `target.minimum` hit).
**Variants:** `choice` (single/multi-select from a set — the preset picker), `removable` (applied-filter class).
**States:** rest · hover · focus · selected (`action.primary`-tinted with non-color marking — check/weight, AC-8) · disabled.
**Behavior & keyboard:** choice chips toggle on activation; chip sets navigate as roving groups (one stop, arrows within); remove via the trailing affordance or Delete-key on focused removable chips.
**A11y:** the set's group semantics; selection state announced; remove actions named ("Remove YouTube preset").
**Tokens:** `surface.raised|sunken` / `border.*` / `radius.round` / `type.label` / `target.minimum`.
**Anti-patterns:** chips as buttons (commitment is Button's job); unbounded chip wrapping without overflow design (the set's container owns overflow per D8 §9's rules).

### 6.21 Specification governance

These specs bind at M-4's build (D12's sequencing): each component lands with its full state coverage verified (D8 TS-2's 1:1 gate), its a11y conformance (TS-4), and its token purity (D8 §12.1's lint). Spec changes ride D8 GV-4's deprecation ladder and GV-5's same-unit documentation law; new components enter via GV-1's proposal shape (tier, reuse evidence, states, a11y inheritance, byte cost). The screen-level compositions, interaction standards, scene designs, and copy that these components serve arrive in the following parts — no component above defines a screen (the §6.1 boundary holding).

### 6.22 Remaining components — conventions and MVP admissions

§6.1's conventions govern everything below unchanged. **Admission honesty first (CR6's second-use law; GV-1's evidence bar):** several requested components have *no MVP consumer* — speculative specs would violate L1 §29 AP3, so they are specified at *admission level* (purpose + the constraints their future spec must honor) rather than full detail, with their trigger named. Full specs: Tabs, Search-as-filter, Context Menu, Empty State, Error State, Loading Skeleton, Toolbar, Inspector Panel. Admission-level: Accordion, Breadcrumb, Pagination, Table, List (as a formalized composite), Avatar, Menu Bar, Status Bar.

**Tabs.** *Purpose:* peer-view switching inside one region (settings' future sections; the inspector's future multi-panel mode). *Philosophy:* tabs switch views, never navigate (navigation is the Shell's — D8 §5); the selected tab is always visible truth (DP-2). *Anatomy:* tablist + tabs (label, optional icon) + panels. *States:* per tab: rest · hover · focus · selected · disabled. *Behavior/keyboard:* roving tablist (one stop, arrows move, selection follows focus per platform convention); panel swap is instant (no slide theater — P7). *A11y:* tabs/tabpanel semantics via primitives; selection announced. *Responsive:* tabs never wrap — overflow scrolls the tablist internally (D8 §9's ownership). *Tokens:* `type.label` / `action.primary` (selected indicator) / `border.default` / `space.*`. *Anti-patterns:* tabs as steps (wizards are flows, not tabs); nested tabs (DP-1's redesign signal). *Extensibility:* vertical variant for suite-era settings depth.

**Accordion** *(admission-level — no MVP consumer; the inspector uses Panel disclosure, D8 §5's composite).* *Purpose:* stacked exclusive/inclusive disclosure for long-form content (future help/FAQ surfaces). *Future spec must honor:* disclosure state visible (chevron + weight, never color alone); full-header targets (`target.minimum`); roving header navigation; no animation-gated content (P7). *Trigger:* the first help-center-class surface.

**Breadcrumb** *(admission-level — EditFree's geography is flat by design: shell → editor/history/settings; no hierarchy to crumb).* *Future spec must honor:* nav semantics with current-page marking; truncation-from-middle on narrow widths. *Trigger:* suite-era hierarchical content (folder-organized projects), which itself requires a Brief-level scope decision first.

**Pagination** *(admission-level — the ~5-project window needs no pages; D6 §7's cursor convention is the API's concern).* *Future spec must honor:* cursor-model alignment (next/previous, never page-number fabrication over cursor APIs); keyboard reachability; honest end-states. *Trigger:* any list whose windowed length exceeds one comfortable scroll (suite galleries).

**Table** *(admission-level — no tabular data surfaces at MVP; the project list is Cards).* *Future spec must honor:* semantic table markup (AC-2 — real `table` for real tables); sortable headers with announced sort state; row-focus model distinct from cell-focus (chosen per surface, never mixed); virtualization via PR-5's List seam if row counts demand. *Trigger:* suite-era data surfaces (asset management, team administration).

**List** *(formalized composite — the D8 PR-5 seam made explicit).* *Purpose:* the one vertical-collection composite every list-shaped surface composes (project history now; galleries later). *Anatomy:* container + items (slot-composed — CR2) + optional section headers. *States:* per item: rest · hover · focus · selected (context-dependent — §7's selection standards). *Behavior/keyboard:* roving navigation (D8's primitive); item activation = the item's primary action. *Performance:* the virtualization seam lives here (PR-5 — windowing lands in List when measurement demands, invisible to consumers). *Tokens:* `space.stack.*` / `border.default` (separators where density needs them). *Anti-patterns:* per-surface bespoke list markup (the seam's value dies).

**Search** *(scoped to MVP reality: filter-in-place for the project list's future growth; no global search exists — nothing to globally search).* *Purpose:* filter a visible collection live. *Anatomy:* Input (§6.4) with leading search icon + clear affordance + live-filtered List below + result-count line (announced — AC-4). *Behavior:* filters as-you-type (debounced within perceptual instant — UX-3); empty result renders the Empty State variant with the query named and a clear action (never a dead end — D8 §6's Empty law). *Keyboard:* Escape clears-then-blurs (two-stage, §7.4's ladder locally). *Anti-patterns:* search-as-navigation; hidden search behind icons when space allows the field (DP-2). *Extensibility:* global search is a suite-era Shell surface with its own GV-1 proposal.

**Context Menu.** *Purpose:* the pointer/long-press acceleration surface (D8 §7.2's right-click/long-press contract). *Philosophy:* pure redundancy (D8's law: every context action exists in visible UI — the menu is speed, not discovery). *Anatomy/behavior:* a Dropdown panel (§6.6's grammar entire) opened at pointer/touch position; keyboard path via the platform's menu key on the focused object (D8 §7.2). *States/tokens:* as Dropdown. *Usage:* canvas objects (node actions) and project cards; item sets stay short (≤7 — acceleration surfaces that need scrolling have failed). *Anti-patterns:* context-menu-only actions (the redundancy law is absolute); differing item order between context menu and visible UI for the same object (DP-3).

**Empty State** *(Scene tier — D8 §5).* *Purpose:* the nothing-here-yet surface as invitation (D8 §6's Empty law: emptiness teaches the next step). *Philosophy:* empty states are onboarding's quiet workers (DP-2's zero-tutorial strategy leans on them). *Anatomy:* optional minimal illustration (§3's explains-only law) + one-line headline + one-line body (optional) + the primary action (UX-1 — every empty state has exactly one). *Variants:* `first-use` (the invitation: empty history → "your saved projects will appear here" + the save-path pointer), `filtered-empty` (Search's no-results: the query named + clear action), `post-deletion` (calm confirmation of intentional emptiness — never mourning). *States:* static. *A11y:* heading-anchored; the action is a real Button. *Tokens:* `text.secondary` / `type.body|title` / `space.stack.loose`. *Anti-patterns:* dead-end emptiness (D8's ban); illustration theater (three-color mascots explaining nothing — DP-5).

**Error State** *(Scene tier — the D7 §16.2 router's rendered outputs).* *Purpose:* the failure scenes' visual standard — every router outcome renders through this component family. *Philosophy:* dignity and orientation (D15 §20's failure-with-dignity gap): what happened (plainly), work-is-safe (always stated when true — EH-C1 makes it true), what next (one action — UX-1 even in failure). *Anatomy:* state icon (`state.error|warn` paired with text — AC-8) + headline + body (the D6-code copy, later parts) + action(s): retry (primary where retryable — the `retryable` flag's rendering, D6 §16) + secondary escape (dismiss/back) + the requestId line (small, copyable — the D6 §7 support currency) where diagnostic. *Variants per router table:* inline (field/node-scoped — D7 EH-C2's in-context law), surface (cloud-action regions: the pause scene), full (boot failure only). *States:* static · retrying (the action's loading state). *A11y:* alert/status semantics per severity; announced once (no re-announcement loops). *Tokens:* `state.error|warn.*` / `type.*` / `space.*`. *Anti-patterns:* blame language; error-code soup as headline (codes live in the small print); stacked simultaneous error surfaces (the router's dedup — one failure, one scene).

**Loading Skeleton** *(Scene-tier partner — D8 §6's Loading rendering).* *Purpose:* shape-preserving load placeholders (P7's skeletons-over-spinners). *Philosophy:* skeletons promise *shape*, honestly: only where the incoming layout is known (the project list's card shapes); unknown-shape waits use the wait scenes, not fake shapes (DP-10). *Anatomy:* neutral shape blocks mirroring the target layout (text lines, media block) with a subtle shimmer (`motion.progress`'s reduced-motion variant: static — AC-7). *States:* visible → replaced (content lands in-place — zero layout shift, the CLS goal). *Tokens:* `surface.sunken` / `radius.*` matching targets / `motion.progress`. *Anti-patterns:* skeleton durations beyond honest expectation (a skeleton past its D6 budget class becomes a lie — timeout to Error State per D8 §6's Loading exits); skeletons for sub-perceptual loads (flash-of-skeleton is worse than nothing — threshold-gated appearance).

**Avatar** *(admission-level — anonymous-first design has no avatars; the account surface is an email line, D4 §11.3's minimal rung).* *Future spec must honor:* initials-fallback (no external avatar fetches by default — privacy and bytes); `radius.round`; never load-bearing for identity (the email/name text is the identity surface). *Trigger:* suite-era collaboration (presence surfaces), which arrives with its own D1 §21 planning.

**Menu Bar** *(admission-level — EditFree's geography has no menu bar: the tool rail + action bar + panels carry everything, D8 §9; a desktop-app menu bar is a pattern from a different product class).* *Future spec must honor:* if a suite-era surface ever genuinely needs command-menu density, the likelier answer is a command palette (a Dialog-class search over the shortcut registry — self-documenting via D8 §8's registry). *Trigger:* founder-signed evidence that visible chrome can't carry the command surface.

**Toolbar** *(Composite tier — the tool rail's formalization, D8 §9's region resident).* *Purpose:* the vertical tool-selection surface (rail form) and contextual horizontal action rows (canvas-overlay form — selection-attached actions). *Anatomy:* IconButton set (toggle variant for tools — one active per the selection model) + separators + overflow (collapses to a Dropdown when the region's height/width bounds — D8 §9's no-wrap law). *States:* per D8's rail contract; the active tool is Selected (§6's vocabulary). *Behavior/keyboard:* roving within the rail (one stop in the geography's tab order — D8 §8); tool switching via registry shortcuts (single-key where safe — the registry arbitrates, D8 §7.3). *Responsive:* the D8 §10.3 ladder's rungs (icon-only narrowing → bottom-bar transform) are this component's variants. *Tokens:* `surface.base` / `space.inset.compact` / rail dimensions from `space.region.*`. *Anti-patterns:* toolbar sprawl (a rail past ~8 tools is a design failure — DP-1; the MVP set is 5-class); mixed tools-and-commitments (tools toggle, commitments are the action bar's — the geography's split, D8 §9).

**Inspector Panel** *(Composite tier — D8 §9's inspector region resident).* *Purpose:* the contextual properties surface: selection-driven (P1 — appears with selection, absent without), disclosure-structured (Panel sections — §6's composite + DP-9's rungs). *Anatomy:* Panel stack (section headers + disclosure + slot content: Sliders, controls per tool) + the panel-equivalent precision paths (AC-10's compensation: numeric inputs mirroring canvas gestures). *States:* absent (nothing selected — the region yields to canvas, LL1) · present · collapsed (the D8 §10.3 rung → Drawer form). *Behavior/keyboard:* sections disclose independently; the region is one geography stop with internal roving (D8 §8). *Tokens:* `surface.base` / `space.region.*` / section chrome per Panel. *Anti-patterns:* inspector-as-junk-drawer (sections trace to the current selection's tool — orphan sections are scope creep made visible); modal behavior (the inspector never blocks the canvas — D8's regions are peers).

**Status Bar** *(admission-level — rejected for MVP with reasoning: the status information EditFree has — quota, save state, connection — already has better homes: the quota badge (top bar), the snapshot's silent protection (D7 PS1 — status bars announcing "saved" are theater when saving is continuous), and the offline scene (D9 §12.4). A bottom status strip would spend the canvas's pixels (LL1) on redundancy.* *Trigger:* a future fact with no better home — arriving via GV-1 with that evidence.

## 7. Interaction standards

The permanent interaction language — D8 §7–8's architecture experienced as law. Each standard: rule, philosophy/rationale, examples, a11y, performance, and failure cases. All tokens are Part 2A's; all mechanisms are D8's (this section adds *values and manners*, never new machinery).

### IS-1 — Hover behavior

**Rule:** hover previews affordance (§5.2's hover semantics — a shade shift, `duration.instant`); it never reveals sole-path information (P10) or shifts layout (D8 §6's law).
**Philosophy:** hover is a whisper, not an event: fine-pointer users get confirmation their target is live; touch users lose nothing.
**Examples:** control hover shades; card action-reveal (with focus-reachable equivalents); hint popovers after intent delay (§6.13).
**A11y:** every hover affordance's information has a focus/touch path (the dual-trigger law).
**Performance:** hover states are compositor-cheap (color/opacity — no shadow inflation, §5.7).
**Failure cases:** hover-dependent discovery (the P10 violation — caught at spec review); sticky hover on scrolled-under pointers (the Interaction layer clears hover on scroll — D8's system owns it).

### IS-2 — Focus behavior

**Rule:** the ring renders on every focusable, always visible when keyboard-driven (`:focus-visible` semantics — D8 AC-5), token-identical everywhere (§5.16).
**Philosophy:** focus is the keyboard user's cursor — losing it is losing the pointer (D8 §8's restoration protocol is the no-loss guarantee).
**Examples:** ring outside radius on every control; trap/restore through dialogs; the canvas's one-stop + interior vocabulary.
**A11y:** this *is* the a11y spine; §5.16's contrast matrix guarantees visibility on every surface.
**Performance:** ring via outline/box-shadow tokens (no layout).
**Failure cases:** focus lost to removed elements (the D8 restoration rule: nearest stable ancestor); ring suppressed by component styling (lint-banned — the §5.16 crime).

### IS-3 — Active behavior

**Rule:** press acknowledges at frame speed (`duration.instant` shade/scale within compositor bounds); commit happens on release (D8 §7.2's cancellation window).
**Philosophy:** the press-feedback/commit-on-release split is what makes interaction *forgiving* — acknowledgment is instant, commitment is retractable.
**Examples:** button press states; slider thumb engagement; drag-away-to-cancel on any pressed control.
**Failure cases:** commit-on-press (breaks the cancellation contract — spec violation); missing active state (the interaction feels dead — TS-2's coverage catches).

### IS-4 — Disabled behavior

**Rule:** disabled = visible + inert + explicable (D8 §6's row): `opacity.disabled` + interaction removal + the reason affordance (hint popover or inline line naming *why* and, where possible, *what unlocks it*).
**Philosophy:** disabled states are teaching moments, not dead pixels (DP-2): "Export (add a photo first)" converts frustration into orientation.
**Examples:** export disabled until exportable; submit disabled at zero quota with the reset time named (the quota selectors' truth — D9 §9.1).
**A11y:** disabled elements' reasons are focus-reachable where they gate primary flows (spec'd per instance — the D8 §6 discoverable-reason law).
**Failure cases:** silent disabling (the reason-less gray button — review-blocked); hiding instead of disabling learnable actions (D8's hidden-actions ban).

### IS-5 — Selection behavior

**Rule:** one selection model per context (D8 §7.2): canvas = single-select, click-empty deselects; lists = roving single-select; chips = declared single/multi per set. Selected state renders per §6's vocabulary (non-color-marked always).
**Philosophy:** selection is the working-set contract (D8 §6's Selected) — ambiguity about "what am I acting on?" is the editor's deadliest confusion.
**Examples:** node selection driving the inspector (P1's contextual appearance); preset chip selection; the active tool.
**A11y:** selection announced; the selected item's actions reachable from it.
**Failure cases:** selection surviving its object's deletion (the model releases — D8's system); multi-model surfaces (two selection contexts fighting on one screen — the one-per-context law).

### IS-6 — Drag & drop behavior

**Rule:** all dragging rides the D8 drag system (slop-armed, threshold per modality, cancellation always — §7.4): canvas node transforms, slider thumbs, the upload surface's file-drop, drawer swipe-dismiss.
**Philosophy:** drag is direct manipulation's core verb (D8 P4) — and every drag is abandonable mid-flight (Escape reverts, the preview channel makes reversion free — D7 RC1).
**Examples:** node move/resize via handles; file-drop with the whole-surface target highlighting on drag-enter (validity signaled before release — D8 §7.2's drop-target law); slider drags.
**A11y:** every drag outcome has its keyboard path (nudge vocabulary, numeric inputs — AC-10's compensation).
**Performance:** drag frames ride the preview channel (never stores — D9 PF7); drop targets signal via compositor-cheap states.
**Failure cases:** drops with no valid target feedback (the user releases into silence — the validity-signaling law); drag initiation swallowing clicks (the slop threshold's whole job).

### IS-7 — Resize behavior

**Rule:** one handle system for everything resizable (D8 §7.2): corner-scale with aspect-lock default on images (shift inverts), edge handles where meaningful; handles are `target.minimum`-hit regardless of visual size.
**Philosophy:** resize grammar is learned once (D15 §20's trained convention) — EditFree's handles behave like every editor the creator has used.
**Examples:** node transform handles; crop frame edges.
**A11y:** numeric size inputs in the inspector mirror every handle operation (the panel-equivalence guarantee).
**Failure cases:** handle occlusion at small object sizes (the system floats handles outside tiny bounds — spec'd in the canvas overlay's design); aspect-lock surprises (the default is *visible* in the inspector during drag — live W×H readout).

### IS-8 — Multi-selection behavior

**Rule:** **MVP has no multi-selection** (D8 §7.2's single-select decision; the model's interface anticipates it — L1 §29 AP3's seam-not-feature). The standard exists to prevent drift: no surface may improvise marquee/shift-click behaviors ahead of the model's formal extension (a D8 amendment + this section's full spec, suite-era).
**Failure case pre-empted:** partial multi-select creeping in (one surface supports shift-click, others don't — the DP-3 fracture this early standard forbids).

### IS-9 — Context menu behavior

**Rule:** §6.22's Context Menu component under D8 §7.2's contract: redundant-only actions, position-anchored, keyboard-pathed (menu key), long-press on touch (with the press-feedback timing distinguishing it from taps).
**Failure cases:** context-menu divergence from visible UI (same object, different verbs — the redundancy law); long-press fighting drag initiation (the Interaction layer's threshold arbitration — D8 §7.1's touch contract).

### IS-10 — Gesture behavior

**Rule:** the canvas gesture set is closed at MVP (D8 §7.2): wheel/pinch zoom, space-drag/two-finger pan, drag transforms — all viewport gestures routing through the editor store to the renderer (D8 §4's caption law). New gestures are D8 amendments.
**Philosophy:** a small, conventional gesture vocabulary beats a rich secret one (DP-2; D15 §20's trained grammar).
**A11y:** every gesture's outcome reachable without it (zoom controls exist as buttons + shortcuts; pan via scrollbars-on-focus alternatives — the AC-10 pattern).
**Performance:** gesture frames are preview-channel citizens (PF7); pinch-zoom renders at interaction resolution with settle-refinement (D7 §15's viewport model).
**Failure cases:** browser-default conflicts (pinch-zooming the page instead of the canvas — the canvas region's touch-action containment, spec'd in the region's design); momentum-scroll triggering actions (D8 §7.1's trackpad settle rule).

### IS-11 — Keyboard navigation

**Rule:** D8 §8 entire, experienced: geography-ordered tab stops, roving interiors, the registry's shortcuts (single-key tool switching where focus context is safe, chorded commands per convention: undo/redo/save-class), the Escape ladder, the shortcut help surface.
**Examples:** Tab: rail → canvas → inspector → action bar; arrows nudge selected nodes (fine/coarse steps); the registry help (D8 §8's self-documenting surface).
**A11y:** this is AC-6's delivery; the keyboard-only e2e (D8 TS-5) is its proof.
**Failure cases:** shortcut collisions (registration-time failure — D8's build-time collision check); focus-context leaks (a single-key shortcut firing while typing — §7.3's precedence, tested per rung).

### IS-12 — Animation rules

**Rule:** §5.9's family is the complete legal motion set: feedback (state changes), transition (spatial continuity — drawers, panel collapse), progress (honest indication). Everything else is still.
**Rationale:** DP-5 + DP-10: motion spends frames and attention; unearned motion spends trust.
**A11y:** reduced-motion bindings per token (AC-7 — non-optional).
**Performance:** compositor-only (D8 PR-2); durations never gate content (P7).
**Failure cases:** motion accumulating through composition (three nested transitions compounding — the elevation/region designs own their single transition); attention-seeking idle motion (banned outright).

### IS-13 — Transition rules

**Rule:** state transitions are instant-or-fast (`duration.instant|fast`): view swaps instant (Tabs — §6.22), spatial moves fast (`motion.transition` — the drawer's slide), scene changes instant with content-first rendering (P7's no-gating).
**Philosophy:** the product's tempo is *responsive stillness* — things happen immediately and then hold still (the calm DP-7 names).
**Failure cases:** transition queuing (rapid state changes stacking animations — transitions interrupt-and-replace, never queue); loading transitions masking measurable slowness (a slow thing made slower by its animation — the D5 budgets bind end-to-end).

### IS-14 — Cursor behavior

**Rule:** cursors state capability truthfully: pointer on interactive, grab/grabbing on pannable/panning canvas, resize cursors matching handle axes, default elsewhere — and **never** the fake-wait cursor (busy states render in the UI per D8 §6, not on the pointer; the cursor never lies about the system — DP-10 at 16×16).
**Failure cases:** pointer-on-non-interactive (the classic affordance lie); missing resize-axis cursors on handles (orientation feedback lost).

### IS-15 — Scrolling behavior

**Rule:** scroll ownership per D8 §9's region table (page never scrolls in the editor — LL2); scrollable interiors signal their scrollability (fade/border cues at clipped edges — DP-2's visibility); scroll position persists per region within a session (returning to a panel finds it where left).
**A11y:** keyboard-scrollable regions (the focus-then-arrows path); no scroll-jacking ever (momentum and speed are the platform's — DP-4).
**Performance:** passive listeners (D8 PR-9); contained repaints (PR-3).
**Failure cases:** nested-scroll traps (inner region swallowing the intent for the outer — the region table's single-owner-per-gesture answer); invisible clipped content (the signaling law).

### IS-16 — Touch interaction rules

**Rule:** D8 §7.1's touch contract experienced: tap = click, long-press = context menu, drag with touch-sized slop, pinch reserved for canvas zoom; targets at `target.minimum` everywhere; no hover dependence (P10's floor).
**Philosophy:** touch is a first-class modality *now* (UX-8) — the desktop-first MVP is a layout posture, never an input posture.
**Examples:** drawer swipe-dismiss with threshold cancellation; chip taps; canvas pinch (built pinch-ready per D8 §7.1).
**Failure cases:** long-press vs drag ambiguity (threshold arbitration — the Interaction layer's timing owns it); accidental-touch storms on palm contact (the platform's rejection + our slop thresholds).

## 8. Responsive design system

The D8 §10 strategy's design-layer completion — values, manners, and per-region behavior. The architecture is fixed upstream (structural-event breakpoints, the collapse ladder, the never-changes invariants — D8 §10); this section governs how it *looks and feels*.

- **Responsive principles.** *Rule:* adaptation is structural re-arrangement of unchanged components (D8 §10.4's law rendered): nothing gains or loses capability by width — only placement and density change. *Rationale:* capability-by-viewport is the fragmentation DP-3 forbids. *A11y:* the keyboard geography re-orders with the layout automatically (D8 §8's structural tab order). *Performance:* breakpoint transitions are re-flows, never re-mounts of the canvas (LL1's protection). *Anti-patterns:* mobile-only features; desktop-only capabilities beyond layout residency.
- **Breakpoint philosophy.** *Rule:* §5.14's tokens are the complete breakpoint vocabulary — named for their structural events, valued by the canvas-floor math at M-4's measurement. *Rationale:* D8 §10.2's content-driven law. *Anti-patterns:* device-name queries; component-level media queries (§5.14's ban).
- **Layout adaptation.** *Rule:* the D8 §10.3 ladder is the only adaptation sequence — inspector collapse → rail narrowing → rail transform → dialog sheets; each rung's visual treatment is this document's (Drawer forms, icon-only rail, sheet dialogs — §6's variants). *Rationale:* one ladder = one tested set of states (D8 TS-6). *Anti-patterns:* per-screen custom adaptation.
- **Desktop behavior.** *Rule:* the full geography (D8 §9.1) at designed density; pointer+keyboard primary, touch honored where present (touch-screen laptops are RD-laptop reality). *A11y:* the complete shortcut surface active.
- **Tablet behavior.** *Rule:* functional-by-construction (D8 §10.1's posture): the ladder's middle rungs + touch contract; no tablet-specific designs at MVP — the honest posture is "works well" not "designed for," and the AC-11-class honesty applies (no tablet-optimized claims). *Anti-patterns:* half-designed tablet flourishes.
- **Mobile behavior.** *Rule:* the mobile-web milestone (D12's deferred list) activates the ladder's bottom rungs: bottom-bar rail, sheet dialogs, sheet inspector — components arrive already touch-true (UX-8's pre-payment); until then, small viewports get the ladder's honest best, not a broken promise. *Rationale:* D8 §10.4's inheritance strategy.
- **Region collapse strategy.** *Rule:* collapse priority is fixed (inspector first, rail second — D8 §10.3); collapsed regions remain reachable (invoke-on-demand — nothing becomes unreachable, only un-resident). *A11y:* collapsed-region invocation is keyboard-reachable and announced.
- **Inspector adaptation.** *Rule:* resident → overlay Drawer (right-edge) → bottom sheet, per rung (§6.22's variants); selection still summons it at every rung (P1's law is width-independent). *Anti-patterns:* the inspector vanishing entirely at any width.
- **Toolbar adaptation.** *Rule:* full rail → icon-only (labels to hint popovers) → bottom bar, per rung (§6.22); tool count never changes by width. *A11y:* icon-only rungs keep accessible names + hints (§6.3's law).
- **Navigation adaptation.** *Rule:* EditFree's navigation surface is minimal (shell routes — D8 §5); it compresses typographically, never into hamburger patterns at MVP (three routes need no drawer menu — DP-1). *Anti-patterns:* hamburger-by-default.
- **Panel adaptation.** *Rule:* panels keep their disclosure states across rung transitions (CR7's region-lifetime law — a collapse/restore round-trip loses nothing the stores hold; ephemeral disclosure resets honestly).
- **Canvas adaptation.** *Rule:* the canvas absorbs all viewport change (LL1) and re-centers content (D7 §15's viewport model); the canvas floor (LL3's token) is the ladder's trigger math — the working surface never shrinks below usable. *Performance:* re-flows never re-render the document (the renderer's viewport is a transform, not a re-composition).
- **Touch optimization.** *Rule:* IS-16 + AC-9 everywhere, every width — touch optimization is *already done* by component design (the P10 strategy); the mobile milestone adds layouts, not touch retrofits.
- **Performance requirements.** *Rule:* every rung obeys the same D5 budgets (D8 §10.4 — the identity is device-independent); rung transitions themselves are frame-budget events (a janky collapse is a D5 §12 violation). *Anti-patterns:* mobile-excused slowness.

## 9. Accessibility standards

The permanent a11y constitution — D8 §13's architecture + this document's values, consolidated as mandatory requirements and prohibited practices.

**Mandatory requirements:** WCAG 2.x AA-substance on every solvable surface with the honestly-bounded canvas gap (D8 AC-1/AC-10 — the posture entire); complete keyboard paths for the core journey (AC-6; the D16 keyboard e2e as proof); screen-reader coherence (AC-4: one live region, trap backgrounding, announced scene changes with D13-specified wording); focus visibility always (AC-5 + §5.16's ring); semantic HTML before ARIA (AC-2), ARIA at primitive tier only (AC-3); color-independent meaning (AC-8 + §5.2's pairing law); AA contrast at token definition (§5.2's matrix — including ring-on-surface and disabled-text floors); motion accessibility (AC-7 + §5.9's per-token reduced bindings); touch accessibility (AC-9 + `target.minimum` + IS-16); error accessibility (§6.22's Error State: severity-correct semantics, announced once, fix-naming copy); form accessibility (§6.4's visible labels, described-by errors, the blur-then-live rhythm); shortcut accessibility (D8 §8's registry: collision-free, help-surfaced, typing-precedence); **reduced transparency** (scrim/overlay tokens carry opaque fallbacks where the platform signals the preference — the §5.12 family's binding, added here as the requirement's home); **localization readiness** (D15 §19's future pre-paid at the design layer: no text-in-images, layout tolerant of ±30% string length, the type stack's script extensibility §5.3, date/number rendering via the platform's locale APIs — readiness, not translation; the Hindi+ milestone is D12's deferred list).

**Prohibited practices:** focus suppression (§5.16); hover-only information (P10); color-only meaning (AC-8); ARIA in feature components (AC-3); fake progress (DP-10/§6.12); keyboard-unreachable outcomes (AC-10's compensation law — a gesture without its panel path); auto-playing motion ignoring the reduced binding; contrast-failing token pairings (structurally prevented — the matrix *is* the definition); a11y-conformance overclaiming (AC-11 — the statement says what is true, including the canvas gap).

## 10. Design governance

D8 §15's machinery governs; this section binds D13's surfaces into it — nothing enters the design system outside these paths:

**Principles enforcement:** every design decision cites its §2 principle in review (the packet's design section); a decision citing none is decoration (§1.4's disposal). **Component proposals:** D8 GV-1's shape entire (tier, reuse evidence per CR6, state coverage, a11y inheritance, byte cost) + this document's spec format (§6.1's conventions) — a component without its full spec is unproposed. **Token changes:** D8 GV-2 + §5's family rules (additions cheap with justification; renames/removals on the alias-deprecate-remove ladder; the §5.17 required-families amendment is the founding instance). **Interaction changes:** the IS-standards amend via D0 §21 with D8 §7–8 conformance shown (an interaction change that needs new *machinery* is a D8 amendment first — the bones/skin order). **Accessibility review:** the §11 a11y checklist per change touching interactive surfaces; §9's prohibited list is review-blocking. **Design review workflow:** preview-URL review (D11's surface) + the packet + founder approval on judgment surfaces (§1.4 — visual identity, new patterns, copy voice); mechanical conformance (tokens, states, a11y) gates in CI (D8 TS-family) before human review spends attention. **Breaking changes & deprecation:** D8 GV-4's ladder (alias → warn → migrate → remove); user-visible design breaks (a re-skin, a pattern change) additionally follow D12 §8.3's release honesty (announced, never silent — D15 L-6). **Versioning:** D13 versions with D0 §11's document rules; the token set's changelog (D8 §12.5) is its operational ledger. **Documentation:** specs update in the change's unit (GV-5); the screen inventory and copy standards (this document's annex-class content, arriving with M-4/M-6's builds per D12) join the same law. **Approval:** the founder signs: the visual identity (token values at their M-4 landing), new component admissions, pattern changes, copy voice — the design judgment surfaces (D11 §5's pattern).

## 11. Design quality assurance

The permanent checklists — each item pass/fail measurable; run per the D8 TS-family's cadence (CI where mechanical, review where judgment):

**Visual:** tokens only (zero literals — lint pass)? · every §5 family consumed per its rules? · figure-ground per §3 (canvas deepest, chrome lightest)? · one accent voice per surface (UX-1)? · alignment to grid (deviations documented)?
**UX:** one primary action identified per surface? · disclosure rungs complete (each finishes a job — DP-9)? · every wait honest (no fake progress)? · every limit surface shows remaining + reset (D15 O-3's data present)? · flow reads creator-first (DP-8's job language)?
**Accessibility:** axe-class clean (TS-4)? · keyboard path walked (TS-5's per-surface slice)? · announced states verified (AC-4's wording present)? · contrast matrix respected (structurally, plus spot-checks on composed surfaces)? · reduced-motion binding exercised? · §9's prohibited list clear?
**Responsive:** every ladder rung rendered and walked (TS-6)? · no capability variance by width? · canvas floor held? · touch targets verified at every rung?
**Component:** full state coverage 1:1 (TS-2)? · anatomy/slots per spec? · anti-patterns absent? · a11y inheritance correct (primitive-tier ARIA only)?
**Token:** naming per family convention? · strata direction held (no base-in-component)? · reduced/theme bindings present where the family requires? · byte cost accounted (D5's ledger line)?
**Interaction:** the IS-standard cited and conformed? · cancellation path present (§7.4)? · precedence respected (no new global listeners — PR-9)? · keyboard equivalence named?
**Performance:** compositor-only motion? · zero CLS on state changes? · render-count assertions green (PR-1)? · chunk placement per the split map (D7 §14)?
**Documentation:** spec current in the same unit? · copy strings in the voice standard (at its landing)? · screen inventory updated? · L2/L3 entries where decisions/shortcuts occurred?

## 12. Future expansion strategy

Growth without debt — every expansion path pre-routed through existing seams:

**New components** enter via GV-1 into the closed taxonomy (D8 §5 — tier-placed, never tier-creating without D8 amendment); the admission-level specs (§6.22) are worked examples of the pattern: constraints pre-written, triggers named. **New layouts** (suite workspaces) compose the existing region grammar (D8 §9) — new *regions* are D8 amendments; new *arrangements* of existing regions are designs. **New themes** (dark mode first — D12's deferred list) are semantic re-bindings (D8 §12.4 + §5's per-family theme notes): zero component changes by construction; the founder signs each theme as a visual-identity decision. **Future AI features** arrive as D3 §4.3's operations with their scenes drawn from the existing families (wait/error/limit — the scene grammar absorbs new operations mechanically; a genuinely new *interaction* class, e.g. generative-prompt surfaces, would be a GV-1 + IS-standard addition). **Collaboration features** (suite-era) get their pre-named constraints: presence via Avatar's admission spec, multi-selection via IS-8's reserved extension, live-state surfaces under UX-5's honesty law — the constitution already bounds them. **Plugin ecosystem** (D1 §21's future): plugins consume the token system and component tiers as their design SDK — the D8 §12 strata become the theming contract; plugin surfaces obey the same checklists (the governance travels with the system). **Enterprise features** inherit the same system (admin surfaces are Tables + Forms under existing specs — the admission-level components activate). **Multi-product design language:** if the suite ever spans products, the base/semantic strata split is the sharing seam (shared base scales, per-product semantic bindings) — pre-enabled, not pre-built (L1 §9 MA4's pattern, one last time). **Design stability rules:** the §2 principles, D8's structures, and the IS-standards are the permanent tier (amendment-rare); tokens' *values* and components' *specs* are the evolving tier (governed-cheap) — the same two-tier stability as D12 §1.6, applied to design.

## 13. Final conclusion

D13 completes the design half of EditFree's constitution. Its **philosophy** — ten principles binding simplicity, clarity, consistency, predictability, performance, accessibility, cognitive calm, creator-first flow, progressive disclosure, and honesty — renders the product's three identity claims (fastest, lightest, honest) as daily design law. Its **system goals** inherit D8's measures: zero pattern forks, complete state coverage, funnel-verified learnability, byte-accounted beauty. Its **UX laws** make the experience verifiable: one primary action, instant feedback, honest states, keyboard-first, recovery-first — each traceable to an instrument that can prove it. Its **accessibility commitment** is mechanism-first and honestly bounded: AA-substance delivered by palette, primitive, and protocol, with the canvas gap named rather than hidden. Its **performance commitment** makes design a budget citizen: every token, motion, and component spends inside D5's rows, and perceived speed outranks visual richness in every trade. Its **governance** ensures nothing enters by taste alone: proposals, checklists, founder-signed judgment surfaces, and the same amendment discipline as every architecture document. Its **maintainability** is structural: values in tokens, specs complete, copy voiced once, growth pre-routed through seams — the suite era inherits a system, not a pile of screens.

With Parts 1–3 complete, D13 stands as the permanent visual and interaction foundation of the EditFree ecosystem — the authoritative reference for every future UI, UX, component, interaction, and design decision, governed by D0's process, bound to D8's architecture, and accountable to the product's promises for as long as it ships.

END OF D13

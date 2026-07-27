# D14 — AI Prompt Library

> **The words we point at machines — and the discipline that keeps them honest.** D3 decided how EditFree talks to *inference providers*: the seam, the adapters, the job machine. This document decides how EditFree composes the *instructions* those providers (and every future language model, and every AI-assisted build session) actually receive — and how those instructions are designed, stored, versioned, validated, secured, localized, tested, and retired. A prompt is not a message we type once; it is a system asset with an owner, a version, a test, and a limitation written on its face. D14 is the standard that makes it so.

| Field | Value |
|---|---|
| **Document ID** | D14 |
| **Title** | AI Prompt Library |
| **Type** | Execution (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 3 — Execution |
| **Owner** | Claude (drafts) · Founder (approves — user-facing and safety prompts are judgment surfaces, D0 §38) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [Architecture Plan v2.0](../02-architecture-plan.md) · [D0 Documentation Standards](D0-documentation-standards.md) · [L1 Engineering Principles](../living/L1-engineering-principles.md) · [D3 AI Pipeline](D3-ai-pipeline.md) · [D4 Data & Privacy](D4-data-privacy.md) · [D6 API Contracts](D6-api-contracts.md) · [D8 UI & Design System](D8-ui-design-system.md) · [D9 State & Data Flow](D9-state-data-flow.md) · [D10 Observability](D10-observability.md) · [D13 Design System & UX Standards](D13-design-system.md) · [D15 Competitor Research](D15-competitor-research.md) |
| **Downstream** | D16 (prompt tests & golden-output harness implement §11) · D12 (build sequencing consumes the build-time library from M-0) · L2 (prompt decisions logged) · L3 (prompt debt tracked) · L4 (prompt-injection & drift risks) |
| **Last updated** | 2026-07-22 |

---

> **Scope reconciliation note (read first).** Architecture Plan v2.0 §10 originally scoped D14 narrowly: a *build-time* library of reusable development prompts across seven workstreams (architecture, coding, UI generation, debugging, refactoring, testing, documentation), each carrying the founder-mandated card fields **Purpose · Inputs · Expected output · Limitations · Best practices**. This document **expands** D14 into the permanent architecture for *every* AI instruction in the ecosystem — build-time development prompts **and** runtime product prompts — because the same governance a development prompt needs (versioning, limitations, testing, ownership) is exactly what a runtime prompt needs, and maintaining two disciplines would violate L1 §5 (simplicity) and §21 (maintainability). The expansion is **additive, not contradictory**: the Plan's seven-workstream build library survives intact as one family within this architecture (Family C, §5), and its five mandated card fields become the mandatory core of every prompt's metadata (§3.3). **This scope change should be ratified at the Architecture Plan's next revision (D0 §21 amendment path).** Until then D14 is authored to the broader scope and flagged here so the expansion is a visible, signed decision rather than a silent drift (L1 §23 DC3).

> **Consistency note.** D14 does **not** redefine any decision owned by an upstream document. D3 owns the AI operation contracts (`removeBackground`, `eraseObject`, `enhance`) and the provider seam; D14 *registers* those operations as library entries and adds the instruction-level discipline around them (D0 P5, link-don't-copy). Where this document names runtime language features (captions, SEO, assistant replies) it marks them **post-MVP — architected, not populated**, because Brief §6 and D3 §4.3 fix the MVP AI surface at the three vision operations and explicitly fence generation and text operations out of MVP. D14 builds the shelf; it does not pretend the shelf is already stocked.

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Design principles](#2-design-principles)
3. [Prompt architecture](#3-prompt-architecture)
4. [Prompt lifecycle](#4-prompt-lifecycle)
5. [Prompt categories](#5-prompt-categories)
6. [Prompt template standards](#6-prompt-template-standards)
7. [Prompt execution rules](#7-prompt-execution-rules)
8. [Prompt quality standards](#8-prompt-quality-standards)
9. [Prompt security](#9-prompt-security)
10. [Localization](#10-localization)
11. [Testing](#11-testing)
12. [Governance](#12-governance)
13. [Future expansion](#13-future-expansion)
14. [Final conclusion](#14-final-conclusion)
15. [Document control](#document-control)

---

## 1. Purpose

### 1.1 What this document decides

EditFree talks to artificial intelligence in more places than the hero cutout. It talks to inference providers when a creator removes a background (D3). It talks — today, during construction — to an AI build partner when the founder directs it to draft a component, refactor a module, or write a test (L1 §18 AI6; Architecture Plan §10's D14). And it will talk, after MVP, to language models when a caption is suggested or an error is explained in a creator's own words. Every one of those conversations begins with an instruction we composed. **This document decides how those instructions are built and governed** — at the level of standard, not example. It is the constitution for prompts, the way D0 is the constitution for documents and D3 is the constitution for the inference seam.

### 1.2 Why a *centralized* library, and not scattered strings

The alternative to a Prompt Library is the default state of most young products: prompt text inlined wherever it is used, copy-pasted between call sites, tweaked in one place and forgotten in three, with no version, no test, and no record of *why* it says what it says. That state is invisible technical debt of the most expensive kind, because prompts are load-bearing: a one-word change to a system instruction can silently alter every output downstream of it. EditFree centralizes prompts for five concrete reasons, each traceable to a standing principle:

- **One definition, many uses (L1 §21 MT3).** A prompt written once and referenced everywhere cannot drift between call sites. The library is the single source of truth for instruction text exactly as D3's adapter registry is the single source of truth for provider bindings.
- **Change is reviewable (L1 §24; D0 §21).** A prompt in a governed library changes through a versioned, reviewable edit — not an untracked keystroke. What changed, when, and why is answerable.
- **Quality is testable (L1 §22; D3 §15).** A prompt with a stable identity can carry a golden-output test (§11). A prompt scattered as inline strings cannot be tested as a unit because it has no unit.
- **Cost and latency are accountable (L1 §16; D3 §12/§14).** Prompt length is inference cost and inference latency. A library lets us measure and trim the instruction budget deliberately (§7's token discipline) instead of letting it bloat call-site by call-site.
- **The founder's context is captured, not re-negotiated (Architecture Plan §10).** This product is built by a non-technical founder directing an AI; the build prompts *are* the management interface. Encoding our principles, stack, and constraints into reusable prompts is how a good result becomes repeatable months apart instead of re-explained every session.

> **Why this matters:** the Prompt Library is to instructions what D3's harness is to models — the durable asset. D3 §3.1 taught that the model is a commodity and the harness is what we invest in; the same logic applies one layer up. Any single prompt is disposable; the *discipline* that designs, versions, tests, and retires prompts is what compounds. We invest in the discipline.

### 1.3 The library's role inside the AI architecture

D14 sits **beside** D3, not inside it. D3 owns *which provider runs and how a job flows*; D14 owns *what instruction that provider is given*. The seam between them is clean and one-directional: the Prompt Library produces a finished, validated instruction; D3's Operation Executor (D3 §6.1) hands it to the selected adapter; the adapter delivers it to the platform. The library never selects a provider (that is the Chain Selector's job, D3 §10) and never touches the job state machine (D3 §9); D3 never composes instruction text (it receives finished instructions from the library). This separation is what lets a prompt be improved without touching the pipeline, and a provider be swapped without touching a prompt — the replaceability principle (L1 §10) applied to both axes independently.

```mermaid
graph LR
    subgraph LIB["Prompt Library (D14)"]
        REG["Prompt Registry<br/>(entries: id + version + metadata)"]
        ASM["Prompt Assembler<br/>(§7: compose · inject · validate)"]
    end
    subgraph PIPE["AI Pipeline (D3)"]
        EXEC["Operation Executor"]
        ADPT["Adapter + Platform"]
    end
    REG --> ASM
    ASM -->|finished, validated instruction| EXEC
    EXEC --> ADPT
    ADPT -->|raw output| ASM
    ASM -->|validated output| EXEC
```

*Caption: the library composes and validates; the pipeline routes and executes. Two seams, two disciplines, one clean handoff each way. Output returns through the library's validation gate (§7) before the pipeline treats a job as succeeded.*

### 1.4 Why prompts are first-class system assets

A "first-class asset" in EditFree's vocabulary is anything that has an identity, an owner, a version, a test, and a lifecycle — the same status a code module or an architecture document holds. Prompts earn that status because they meet every criterion that makes code first-class: they are *authored* (someone decides the words), they are *load-bearing* (outputs depend on them), they *change* (models and needs evolve), they *fail* (a bad prompt produces bad output or leaks context), and they *carry risk* (injection, hallucination, cost). Treating something with all five properties as a disposable string is the exact category error L1 §29 AP15 warns against — pretending an uncertain, consequential thing is a settled, trivial one. So prompts get the full apparatus: an ID (§3.2), a metadata card (§3.3), a version (§3.4), an owner (§3.5), a test (§11), and a governed lifecycle from creation to retirement (§4). Nothing about "AI is new and fuzzy" excuses a prompt from the engineering standards every other asset meets — if anything, the fuzziness is the argument *for* the standards.

## 2. Design principles

Ten principles govern every prompt in EditFree. They are numbered **PL-1 … PL-10** so downstream documents and prompt cards can cite them precisely (e.g., "declines the runtime context per PL-6"). Each extends a standing L1 principle into prompt-specific practice; none invents a new value.

**PL-1 — Deterministic prompts.** For identical inputs, the assembler must produce a **byte-identical instruction** every time. Assembly is pure: same template + same resolved variables + same context → same finished prompt, with no hidden randomness, no wall-clock text, no unordered set serialized differently between runs. *Why:* a prompt that varies invisibly makes every downstream difference unattributable — you cannot tell a model regression from a prompt regression if the prompt itself is a moving target (L1 §20 OB5, trustworthy measurement). *How to apply:* the assembler is a deterministic function (§7); any genuinely needed variation (e.g., a randomized few-shot order) is itself seeded and recorded, never ambient.

**PL-2 — Predictable, *bounded* outputs — not identical ones.** A prompt must constrain the model's output into a **validated, known shape** (a schema, an enum, a length ceiling, a format contract) so the receiving code can rely on it. It must **not** promise that the model returns the same content twice. *Why:* this is the honest line D3 §4.2 already drew — "deterministic re-runs are not promised" for inference; conflating *deterministic prompt* (PL-1, which we guarantee) with *deterministic output* (which no model guarantees) would build code on a false premise. Predictability lives in the **contract the output must satisfy** (§7's output validation, D6's schemas), not in the pixels or tokens themselves. *How to apply:* every prompt declares its output contract in its card (§3.3); §7 validates against it; a non-conforming output is a handled failure (§7's retry/fallback), never trusted.

**PL-3 — Reusability.** A prompt is written to be used in more than one place or more than once; genuinely one-off instructions are not library entries. The Plan's admission rule holds: a pattern earns a card when it is used **three or more times** or covers **high-stakes** work (Architecture Plan §10's over-templating guard). *Why:* a library of single-use prompts is overhead without leverage (L1 §5, simplicity); reusability is what turns prompt effort into compounding return. *How to apply:* §4's creation gate checks the three-uses-or-high-stakes bar before admission; trivial asks stay inline and ungoverned.

**PL-4 — Versionability.** Every prompt carries a semantic version and every meaningful change bumps it, using the **same MAJOR.MINOR.PATCH scheme D0 §11 defines for documents** (D0 R11.3's deliberate shape-sharing). MAJOR = output behavior or contract changes; MINOR = capability added without changing existing behavior; PATCH = wording clarified with no behavioral change. *Why:* prompts are load-bearing (§1.4); an unversioned prompt change is an unversioned production change, which L1 §27 forbids for anything with downstream dependents. *How to apply:* §3.4 specifies the scheme; §4 ties version bumps to the lifecycle; call sites pin to a version so an in-flight change cannot silently alter a running feature.

**PL-5 — Auditability.** For any output the system ever produced, we must be able to answer: *which prompt, which version, which model, produced this?* — without ever storing the user's content to do so. *Why:* accountability is impossible without a trail, and privacy is impossible if the trail contains user pixels or text (D4 C1's rule: no user content in logs or telemetry). *How to apply:* the assembler emits **prompt id + version + model + outcome** into D10's content-free telemetry (§7's logging rules); the instruction *body* and its injected user content are never logged (§9). Auditability is satisfied by identity, not by transcript.

**PL-6 — Security.** Every prompt treats injected content as **untrusted by default** and keeps privileged instructions structurally separate from user-supplied text. *Why:* L1 §17 SB1 — everything crossing a trust boundary is validated at the boundary; a prompt that concatenates user text into its instruction layer has erased the boundary (the classic prompt-injection defect). *How to apply:* §6's layered template keeps system/developer instructions privileged and user content quarantined in a data block; §9 specifies the full defense. Security is a property of prompt *structure*, not of hopeful wording.

**PL-7 — Maintainability.** Prompts are written to be read and changed by a two-person team months from now: one instruction per concern, no cleverness that hides intent, every non-obvious clause explained in the card's Best-practices or Limitations field. *Why:* L1 §21 — the team that maintains this is small and future-forgetful; a prompt only its author can safely edit is a liability (L1 §29 AP's spirit). *How to apply:* §3.7's composition keeps concerns separated; §6 standardizes structure so every prompt reads the same way; the card (§3.3) carries the rationale the text cannot.

**PL-8 — Localization readiness.** Prompts are structured so that user-facing language can be adapted to a creator's language and region **without re-architecting the prompt** — even though full localization activates after MVP. *Why:* EditFree is India-first (Brief §2); English-only is a launch simplification, not a permanent stance, and building prompts that assume English forever would be a decision disguised as a default (L1 §29 AP15). *How to apply:* §10 specifies the readiness mechanics — user-facing strings externalized, output-language controllable by parameter, cultural variation handled as data not forks. Readiness now; population later.

**PL-9 — Performance.** A prompt's length and structure are treated as a cost and latency budget, not free text. Shorter instructions that pass their tests are preferred to longer ones that also pass. *Why:* D3 §12 makes `provider-call` the slowest owned segment and D3 §14 makes inference the dominant marginal cost; every unnecessary token taxes both, and on Indian networks and free tiers that tax is felt (L1 §6 performance-first, §16 cost-awareness). *How to apply:* §7's token discipline measures and trims instruction size; §8 makes "smallest instruction that passes" a quality criterion; bloat is prompt debt (L3).

**PL-10 — Prompt minimalism.** The correct prompt is the **smallest instruction that reliably produces a passing output** — not the most elaborate. We add a clause only when a measured failure demands it, and we remove clauses that no test defends. *Why:* L1 §5 simplicity-first, applied to instructions; elaborate prompts feel authoritative but accrue ambiguity, cost (PL-9), and maintenance burden (PL-7), and often paper over a problem better fixed by input handling or model choice (D3 §15). *How to apply:* every clause must earn its place against a golden test (§11); "we added it just in case" is the anti-pattern §8 screens for. Minimalism is the discipline that keeps the other nine principles affordable.

> **Why ten principles and not a slogan:** each principle names a specific failure mode of ungoverned prompting — drift (PL-1/PL-4), false-determinism (PL-2), sprawl (PL-3/PL-10), amnesia (PL-5/PL-7), injection (PL-6), monolingual lock-in (PL-8), and bloat (PL-9). Naming the failure is what lets a reviewer catch it in a specific prompt, which a slogan never could (L1 §29's enumerate-what-we-never-do method, applied constructively).

## 3. Prompt architecture

This section defines the **structure** of a prompt as a system asset — its identity, its metadata, its versioning, its ownership, its dependencies, and how it is composed, templated, filled, contextualized, and validated. Where a topic has its own full section later (composition → §6; validation and injection mechanics → §7; categories → §5), this section defines the architectural rules and points forward, per D0 P5 (define once, reference thereafter).

### 3.1 Prompt categories (the taxonomy)

Every prompt belongs to exactly one of **four families**, chosen so that governance weight matches risk (§4's lifecycle gates differ by family). The families are defined here; the individual categories inside them, and their MVP-vs-post-MVP status, are specified in §5.

| Family | Code | What it instructs | Governance weight |
|---|---|---|---|
| **Runtime — Vision** | `RV` | Instructions/parameters for image-model operations (D3's contracts and their post-MVP successors) | High — user-visible output; founder-signed |
| **Runtime — Language** | `RL` | Instructions for language-model features (captions, SEO, assistant) — **post-MVP** | High — user-visible text; founder-signed |
| **Build-time** | `BT` | Development prompts directing the AI build partner (the Plan's seven workstreams) | Medium — output passes normal code/doc review gates |
| **System / Internal** | `SYS` | Safety and framing wrappers applied to any language-model call; internal, never user-authored | Highest — safety surface; founder-signed, change-locked |

*Why four families rather than one flat list:* a build prompt that drafts a React component and a runtime prompt that writes a caption for a stranger's photo carry completely different risk (one is reviewed by a human before it ships; the other reaches a user directly). Sorting by risk lets §4 apply a proportionate gate to each — heavyweight sign-off where a user or safety is exposed, lightweight admission where a human reviews the output anyway (L1 §5, right-sized governance).

### 3.2 Prompt IDs

Every entry has a stable, human-readable identifier that never changes for the life of the prompt:

```text
PL.<FAMILY>.<domain>.<name>
```

- `PL` — fixed namespace (Prompt Library), so a prompt id is unmistakable anywhere it appears (telemetry, code, this document).
- `<FAMILY>` — one of `RV | RL | BT | SYS` (§3.1).
- `<domain>` — the category within the family (§5), e.g. `removeBackground`, `caption`, `code`, `safety`.
- `<name>` — the specific entry, e.g. `PL.RV.removeBackground.mask`, `PL.RL.caption.instagram`, `PL.BT.code.refactor`, `PL.SYS.safety.base`.

Version is appended when a specific version must be named: `PL.RV.removeBackground.mask@1.2.0`. *Why an explicit, structured id:* ids are what make PL-5 (auditability) and PL-4 (versioning) mechanical — telemetry tags by id (never by content), call sites pin by id + version, and a reader anywhere in the codebase can resolve exactly which entry is meant. The scheme mirrors D3's registry-entry granularity (D3 §6.3): the id names the thing that actually produces output, which is what any score, log, or bug must attach to.

### 3.3 Prompt metadata (the card)

Every prompt is documented by a **card**. The card's mandatory core is the founder's five fields from Architecture Plan §10 — preserved exactly — extended with the governance fields the broader scope requires:

| Field | Required? | Meaning |
|---|---|---|
| **Purpose** | Mandatory (Plan) | What this prompt is for, in one sentence a non-technical reader understands |
| **Inputs** | Mandatory (Plan) | Every variable the prompt consumes, with type and source (§3.9) |
| **Expected output** | Mandatory (Plan) | The output contract (shape, format, bounds) the result must satisfy (PL-2) |
| **Limitations** | Mandatory (Plan) | Where this prompt's output must be verified by a human or test — the honesty field (L1 §18 AI6) |
| **Best practices** | Mandatory (Plan) | How to use it well; non-obvious clauses explained (PL-7) |
| **ID** | Mandatory | The §3.2 identifier |
| **Family / Category** | Mandatory | §3.1 family + §5 category |
| **Version / Status** | Mandatory | §3.4 version + lifecycle state (§4: Draft / Active / Deprecated / Retired) |
| **Owner / Approver** | Mandatory | Drafter and the sign-off authority (§3.5) |
| **Dependencies** | Mandatory | Prompts, tokens, budgets, or contracts this prompt references (§3.6) |
| **Safety tier** | Mandatory for `RL`/`RV`/`SYS` | Injection-exposure and content-risk level driving §9's controls |
| **Locale readiness** | Mandatory for user-facing | Which strings are externalized; output-language behavior (§10) |
| **Golden-test ref** | Mandatory for Active | Link to the prompt's test (§11); an Active prompt without a test is a defect |

*Why the five Plan fields stay mandatory and unchanged:* they are the founder's articulated standard and the honesty mechanism L1 §18 AI6 named — especially **Limitations**, which is what separates engineering from wishing ("knowing where a prompt's output must be verified is the difference"). The added fields are the machinery the broader scope needs (identity, versioning, ownership, safety, localization); they surround the founder's core without altering it.

### 3.4 Prompt versioning

Prompt versions use **MAJOR.MINOR.PATCH exactly as D0 §11 defines it for documents** (D0 R11.3 deliberately shares the shape for familiarity), interpreted for prompts:

- **MAJOR (`x.0.0`)** — the output behavior or output contract changes: a different shape, a materially different style, a changed safety posture. Forces re-approval (§4) and a regression run (§11), and call sites must opt in.
- **MINOR (`x.y.0`)** — a capability is added without changing existing behavior: a new optional variable, an additional supported locale. Requires review of the change; existing call sites are unaffected.
- **PATCH (`x.y.z`)** — wording clarified, a typo fixed, a comment improved — **no behavioral change**. May be self-approved by the drafter and noted, exactly as D0 R11.2 permits for document PATCH edits.

A prompt is **`1.0.0` only when first approved for its context** (build-time on admission to the working library; runtime on founder sign-off) — mirroring D0 R11.1's rule that pre-approval drafts stay `0.y.z`. *Why reuse D0's scheme rather than invent one:* the founder already learned it for documents; a second versioning vocabulary would be needless cognitive load (L1 §5) and a second thing to keep consistent (L1 §21). One scheme, two asset types.

### 3.5 Prompt ownership

Ownership follows the same split as every judgment surface in this project: **Claude drafts; the founder approves what carries product or safety risk.** Concretely — `SYS` (safety) and user-facing `RV`/`RL` prompts are **founder-signed judgment surfaces** (D0 §38), because their output reaches users or defends them and no non-founder authority should set that; `BT` (build) prompts are **Claude-owned working tools** whose *outputs* already pass human review at the code/doc gate (L1 §18 AI6), so the prompt itself needs only lightweight admission, not founder sign-off. *Why this asymmetry:* governance weight should match exposure (§3.1's rationale) — spending founder attention on a refactoring prompt whose output the founder reviews anyway is waste; withholding it from a caption prompt that speaks to strangers is negligence.

### 3.6 Prompt dependencies

A prompt may depend on other assets, and it **references them, never copies them** (D0 P5). A runtime prompt that must respect D13's voice cites the D13 copy principle rather than restating it; a build prompt that must honor D5's byte budget cites D5 rather than pasting a number that will later drift (the exact hazard L1 §18 AI6's example calls out: "output must be checked against D13 tokens and D5 byte budget"). Dependencies are declared in the card (§3.3) so that when an upstream asset changes, every dependent prompt is findable and re-testable. *Why declared dependencies:* prompts fail silently when their referenced context drifts (a token renamed, a budget tightened); a declared dependency turns "which prompts must I re-check?" from archaeology into a lookup (L1 §21 maintainability).

### 3.7 Prompt composition

Every prompt is **composed in layers**, never written as one undifferentiated block. The canonical layering — **System → Developer → Context → User** — is fully specified in §6 (Template Standards); architecturally, the rule established here is that the layers are **separately sourced and separately trusted**: System and Developer layers are privileged, authored by us, and version-controlled in the library; the User layer and untrusted parts of the Context layer are runtime data, quarantined and never able to alter the privileged layers (the structural basis of §9's injection defense, PL-6). *Why compose in layers:* a single-block prompt cannot enforce a trust boundary, cannot be partially reused, and cannot separate "what the model always does" (stable, tested) from "what this call is about" (variable, untrusted). Layering makes all three possible (L1 §9 modularity, applied to instruction text).

### 3.8 Prompt templates

A library entry is a **template**, not a finished string: privileged layer text with **typed, named slots** where variables and context will be injected. Templates are the versioned artifact (§3.4); the finished prompt is the runtime product of a template plus resolved inputs (§3.9) plus context (§3.10), produced by the assembler (§7). *Why templates rather than stored finished prompts:* the same template serves every call with different data (PL-3 reusability), the privileged text stays one governed thing (PL-1 determinism, PL-4 versioning), and the variable parts stay clearly marked as the untrusted surface (PL-6 security). A template's slots are declared with types so the assembler can validate and escape each one correctly (§3.9).

### 3.9 Variable injection

Variables fill a template's slots under strict rules, because the slot is where untrusted data meets privileged instruction:

- **Typed.** Every slot declares a type (enum, bounded string, integer range, object-reference, mask-reference). The assembler rejects a value that does not match — an out-of-range or wrong-typed value is a handled error, never a silently coerced one (L1 §17 SB1, validate at the boundary).
- **Classified.** Every injected value carries its D4 data class (§9). A slot that accepts **C1 user content** (image bytes/refs, or future user-typed text) is marked as the untrusted, never-logged surface; a slot that accepts only system constants is not. *Why:* the assembler's logging (§7) and escaping (§9) branch on class — C1 is never emitted to telemetry (D4's rule) and always escaped/quarantined.
- **Escaped by type.** Each slot's value is neutralized appropriately for its position (a text value bound into a data block is delimiter-escaped so it cannot break out into the instruction layer; a reference is validated to point only within the caller's own scope, §9's user isolation). *Why:* injection is the failure of exactly this step (PL-6); typed escaping is the mechanical defense, not hopeful phrasing.
- **Resolved deterministically.** Given the same inputs, resolution produces the same filled template (PL-1). No slot draws on ambient state (clock, random, global) unless that state is itself a declared, recorded input.

### 3.10 Runtime context

Some prompts need **context** beyond their direct variables — reference material that grounds the model (e.g., a future caption prompt given the creator's chosen tone, or a build prompt given the relevant principle excerpt). Context is injected under three rules: it is **minimal** (only what the task needs — PL-10, and D3 §3.2's "inference is a guest, sees the minimum"), it is **classified and quarantined** (context derived from user content is C1, untrusted, and lives in the data layer, never the instruction layer — §3.7), and it is **sourced by reference where possible** (a principle is cited and its text pulled from the canonical source, not hand-copied into the prompt — §3.6, D0 P5). *Why govern context at all:* context is the second injection surface (after variables) and the second cost center (after instruction length); ungoverned context is how prompts leak, bloat, and drift. Treating it as a first-class, classified input closes all three gaps.

### 3.11 Prompt validation

Validation happens at **two boundaries**, both owned by the assembler (§7) and both mandatory:

- **Pre-send (input validation).** Before an instruction leaves the library, the assembler verifies: every required slot is filled, every value matches its declared type and range (§3.9), no privileged layer contains injected user content (§9), and the assembled instruction is within its declared token budget (PL-9). A failure here never reaches a provider — it is our defect, surfaced to our alerting (mirroring D3 §6.4's `SEAM_ERROR`, which never burns a provider call).
- **Post-receive (output validation).** Before a model's output is trusted, it is validated against the prompt's declared output contract (§3.3, PL-2): correct shape/format, within bounds, passing any safety screen (§9's unsafe-output prevention). A non-conforming output is a handled failure routed into §7's retry/fallback and, for user-facing families, never shown raw.

*Why validation is the library's job and not the caller's:* if each call site validated for itself, the discipline would erode call-by-call (D3 §5's erosion warning, and the exact reason D3 put emission in the adapter base rather than each adapter). Centralizing both boundaries in the assembler makes PL-2, PL-6, and PL-9 structural guarantees instead of per-caller good intentions.

---

**Part 1 integration summary.** Sections 1–3 establish the spine the rest of D14 hangs on. §1 fixed *why* the library exists and where it sits — beside D3, owning instructions while D3 owns routing, with a clean two-way handoff and prompts elevated to first-class assets. §2 fixed the ten principles (PL-1…PL-10) that every prompt obeys, with the load-bearing honesty that **prompt assembly is deterministic (PL-1) while model output is only *bounded*, never identical (PL-2)** — the line D3 §4.2 already drew, now a library law. §3 fixed the architecture: four risk-sorted families (`RV`/`RL`/`BT`/`SYS`), structured ids, a metadata card that preserves the founder's five mandated fields and surrounds them with governance, D0-shared versioning, exposure-matched ownership, referenced (not copied) dependencies, layered composition with a privileged/untrusted trust boundary, typed-and-escaped variable injection, classified runtime context, and two mandatory validation boundaries. Everything that follows is built on these: §4 walks a prompt through its governed lifecycle, §5 populates the four families with named categories and honest MVP status, §6 specifies the layered template in full, §7 details the assembler, §8–§9 make quality and security measurable, §10–§11 cover localization and testing, and §12–§13 lock governance and evolution. No decision here redefines an upstream one; D3 still owns the operation contracts and the seam, and the scope expansion flagged at the top remains the one open governance item for founder ratification.

## 4. Prompt lifecycle

No prompt reaches a user, a provider, or a production build **without passing through governance** — that is the single non-negotiable rule this section exists to enforce (LC-3 below states it formally). A prompt is load-bearing (§1.4); shipping one on a whim is shipping an untested production change, which L1 §27 forbids for anything with dependents. The lifecycle is the governed path a prompt walks from *need* to *retirement*, with a gate at each stage whose weight is set by the prompt's family (§3.1). It deliberately mirrors two disciplines the founder already knows: D0's document lifecycle (draft → review → approval → versioned change → supersession) and D3's provider-admission gate (nothing enters the registry without conformance + benchmark + sign-off). One mental model, three asset types (documents, providers, prompts).

### 4.1 The lifecycle state machine

```mermaid
stateDiagram-v2
    [*] --> Draft: need identified (PL-3 bar met)
    Draft --> InReview: card complete + golden test authored
    InReview --> Draft: revisions needed
    InReview --> Active: approved at family gate (§3.5) → version 1.0.0
    Active --> Active: version update (§3.4 — MAJOR re-approves; MINOR/PATCH per scheme)
    Active --> Deprecated: successor named, migration opened
    Deprecated --> Retired: zero call sites remain
    Retired --> [*]: entry archived with full version history
```

*Caption: the four card states (Draft, Active, Deprecated, Retired) plus the review and update transitions between them. `InReview` is a transient gate, not a stored status. The self-loop on `Active` is where a prompt spends its working life — governed change, never silent edit.*

### 4.2 The six stages

**Creation.** A prompt begins when a need clears the PL-3 bar — used three or more times, or high-stakes even if used once (Architecture Plan §10's over-templating guard). The drafter (Claude) writes the entry as a **template** (§3.8) with a **complete card** (§3.3): all five founder-mandated fields plus the governance fields, family assigned (which fixes the governance weight it will face at approval). Status: **Draft**. *Rule* **LC-1 — no orphan prompts:** an entry cannot exist without an owner and a complete card; a prompt whose Limitations field is blank is not a draft, it is a hazard (L1 §18 AI6's honesty field is mandatory, not optional).

**Review.** The draft is checked against the ten principles (PL-1…PL-10), the quality standards (§8), and — for exposed families — the security controls (§9). Critically, the **golden-output test is authored here, before approval** (§11), not after: a prompt earns activation by having a test that defines "passing," the same test-first discipline L1 §22 applies to code and D3 §15 applies to models. *Rule* **LC-2 — review is family-scoped:** `SYS`, and user-facing `RV`/`RL`, get a full security and safety review (§9) because their output defends or reaches users; `BT` prompts get a lighter review because their *output* passes the normal code/doc review gate anyway (L1 §18 AI6) — governance weight matches exposure (§3.1).

**Approval.** This is the gate into production, and it is **differentiated by family** exactly as §3.5 sets out: `SYS` and user-facing `RV`/`RL` prompts require **founder sign-off** (they are judgment surfaces, D0 §38); `BT` prompts are **admitted by Claude** into the working library. On approval the prompt goes to **version 1.0.0** and status **Active** — mirroring D0 R11.1's rule that `1.0.0` arrives only at first approval. *Rule* **LC-3 — no Active without approval:** this is the "no prompt enters production without governance" mandate, stated as a checkable gate. There is no path from Draft to Active that skips the family gate, including for "just testing" prompts (LC-8).

**Version updates.** An Active prompt changes only through a **versioned update** (§3.4): **MAJOR** (behavior/contract change) forces re-approval at the family gate plus a full regression run (§11) and requires call sites to opt in; **MINOR** (additive, no behavior change) requires review of the change; **PATCH** (clarity, no behavior change) may be self-approved by the drafter and logged, precisely as D0 R11.2 permits for document PATCHes. *Rule* **LC-4 — call sites pin a version:** every call site references a specific prompt version (`PL....@x.y.z`), so an in-flight edit can never silently alter a running feature (PL-4). *Rule* **LC-5 — every change is logged:** version changes append to L2 (the decision log); a change that knowingly ships a compromise (a prompt that passes but with a documented weakness) files an L3 entry (technical debt) so the shortcut is visible, not buried (L1 §23).

**Deprecation.** A prompt is marked **Deprecated** when a successor exists: it still functions for current call sites, accepts **no new** ones, and carries a named replacement and migration path. This mirrors L1 §27–§28 (backward compatibility, then orderly migration). *Rule* **LC-6 — no dead-end deprecation:** a Deprecated prompt must name its successor and the migration route; deprecating without a path is how a small team strands its own features (L1 §28's discipline).

**Retirement.** A prompt is **Retired** only when **zero call sites reference it**. The entry is **archived with its full version history** — never hard-deleted — because auditability (PL-5) must outlive the prompt: an output produced last quarter must still be traceable to the exact prompt version that produced it. *Rule* **LC-7 — retire at zero references, archive forever:** the record is permanent even when the prompt is not; the archive is C4 system-operational data (D4 §4), carrying no user content by construction.

**LC-8 — there are no temporary prompts, only ungoverned ones.** Echoing D3 §5 P4 (no temporary providers) and L1 §29 AP7: a build prompt improvised in one session that gets reused a third time has met the PL-3 bar and must enter the library through Creation. The lifecycle has no side door; "temporary" is just the label on the debt an ungoverned prompt becomes.

## 5. Prompt categories

This section populates the four families (§3.1) with their categories, states the **purpose of each**, and marks each with an honest **activation status**. The statuses are the consistency backbone of D14:

- **MVP-active** — populated and in production for the MVP AI surface (Brief §6; D3 §4.2's three operations).
- **Post-MVP — architected, not populated** — the family, id scheme, card, and governance are ready, but no entry ships at MVP because Brief §6 and D3 §4.3 fence the capability out of the MVP surface. D14 builds the shelf; it does not pretend the shelf is stocked (the Scope note's promise, kept here).
- **Build-phase active** — in use *now*, during construction, before any product ships.

> **Why mark status at all:** the founder's list of categories describes the *ambition* of the platform; the Brief and D3 fix the *MVP reality*. Silently presenting caption generation as if it ships alongside background removal would contradict D3 §4.3's explicit absent-operations fence and over-promise the MVP (L1 §29 AP15). Marking status is how D14 honors the founder's full vision **and** the settled MVP scope at once.

### 5.1 Family `RV` — Runtime, Vision

Instructions and parameters for image-model operations. At MVP these are **structured-parameter** entries that register D3's contracts (D3 owns them; D14 governs the instruction discipline around them — §3.1). Post-MVP, the **text-driven** members of this family (where a creator's words describe a desired result) will use the full layered text template (§6).

| Category | id stem | Purpose | Status |
|---|---|---|---|
| **Image Editing** (umbrella) | `PL.RV.*` | The general class of image-model instructions; the parent of the entries below | — |
| **Background Removal** (the hero) | `PL.RV.removeBackground` | Register D3's `removeBackground` contract (cutout/mask output); the flagship edit (Brief §3) | **MVP-active** |
| **Object Removal** | `PL.RV.eraseObject` | Register D3's `eraseObject` contract (region-masked in-paint) | **MVP-active** |
| **Color Adjustment** | `PL.RV.enhance` (in part) | The global lighting/colour/sharpness correction inside D3's `enhance` operation (D3 §4.2); *standalone* fine-grained colour control is a separate future entry | **MVP-active** (within `enhance`); standalone **post-MVP** |
| **Background Generation** | `PL.RV.replaceBackground` | Generate a new scene behind the subject (text-described) — D3 §4.3's named post-MVP candidate ("Photoroom's territory") | **Post-MVP — architected** |
| **Upscaling** | `PL.RV.upscale` | Increase resolution as a standalone operation — D3 §4.3's paid-tier candidate | **Post-MVP — architected** |
| **Restoration** | `PL.RV.restore` | Repair old/damaged photographs — not in Brief §6's MVP surface | **Post-MVP — architected** |
| **Style Transfer** | `PL.RV.styleTransfer` | Apply an artistic/stylistic transformation (text- or reference-driven) | **Post-MVP — architected** |

*Why `enhance` carries "Color Adjustment" rather than a new MVP entry:* D3 §4.2 deliberately fixed the MVP AI surface at **three** operations and fenced a colour *slider* out ("two values, not a slider … every parameter multiplies the benchmark matrix"). Introducing a standalone colour operation at MVP would reopen that settled decision (D0 §21 territory) and inflate D3 §15's benchmark matrix — so D14 registers colour correction *inside* `enhance` and reserves standalone colour for post-MVP, redefining nothing.

### 5.2 Family `RL` — Runtime, Language

Instructions for **language-model** features. **Every category here is Post-MVP — architected, not populated**, because Brief §6 excludes text generation from the MVP surface and D3 ships no language model. When these activate, their provider is chosen through the *same* seam-and-spike discipline D3 applies to inference providers (D2 ADR-0007's method; §13), and every entry is a founder-signed judgment surface (§3.5). D14 defines their architecture now so that activation is a *population* task, not a *design* task.

| Category | id stem | Purpose | Status |
|---|---|---|---|
| **Text Generation** (umbrella) | `PL.RL.text.*` | The general class of language-model instructions; parent of the entries below | **Post-MVP — architected** |
| **Caption Generation** | `PL.RL.caption` | Suggest a caption for a creator's image, in their chosen tone | **Post-MVP — architected** |
| **SEO** | `PL.RL.seo` | Generate alt-text, tags, and descriptions that improve discoverability | **Post-MVP — architected** |
| **Social Media** | `PL.RL.social` | Produce platform-shaped captions and hashtag sets (per-network conventions) | **Post-MVP — architected** |
| **Error Explanation** | `PL.RL.errorExplain` | Rephrase a system error into a creator's own language *generatively* | **Post-MVP — architected** |
| **User Guidance** | `PL.RL.guidance` | Generate contextual in-product help beyond the authored copy | **Post-MVP — architected** |
| **Assistant Responses** | `PL.RL.assistant` | Power a conversational editing assistant | **Post-MVP — architected** |

> **Critical consistency — Error Explanation and User Guidance do *not* mean the MVP has an LLM.** At MVP, every error message and every guidance string is **hand-authored design copy**, owned by D8/D13 and written to L1 §19 EH1 ("written for a creator, not a developer, in plain language, never raw codes"). The `RL` entries above describe a **post-MVP generative** layer that would *augment* that authored copy — never replace the authored baseline, which remains the honest, testable default (D13's copy governance). Presenting these as MVP features would contradict D8/D13's ownership of user-facing copy and the Brief's scope. The shelf is built; the authored copy still does the MVP's talking.

### 5.3 Family `BT` — Build-time

Development prompts that direct the AI build partner — **the Architecture Plan's original D14, preserved intact** (§Scope note). **Every category here is Build-phase active:** these are in use *now*, before any product ships, and are how a non-technical founder gets repeatable results from an AI across sessions months apart. Their *outputs* pass the normal human review gate (code review, doc approval, design check), so the prompts themselves are Claude-admitted (§3.5) — but they still carry the full card, especially **Limitations** (L1 §18 AI6: "nothing ships on 'the AI wrote it and it looked fine'").

| Category | id stem | Purpose |
|---|---|---|
| **Architecture** | `PL.BT.arch` | Draft or stress-test architecture and design decisions against our principles and constraints |
| **Coding** | `PL.BT.code` | Generate implementation from a specified contract, honoring the stack (D2) and principles (L1) |
| **UI Generation** | `PL.BT.ui` | Generate UI whose output is checked against D13 tokens and D5 byte budgets (L1 §18 AI6's exact example) |
| **Debugging** | `PL.BT.debug` | Diagnose a failure from symptoms, logs (content-free, D10), and code context |
| **Refactoring** | `PL.BT.refactor` | Restructure code without changing behavior, guarded by tests (L1 §22) |
| **Testing** | `PL.BT.test` | Generate tests to a coverage/behavior spec — feeding D16's strategy |
| **Documentation** | `PL.BT.docs` | Draft or update docs to D0 standards, with the honesty and rationale D0 requires |

*Why `BT` prompts are governed even though a human reviews their output:* the review gate catches a bad *output*, but a bad *prompt* wastes the founder's scarcest resource — attention — every session it is used, and encodes drift that compounds. Versioning the build prompts is what makes "the good result I got last month" reproducible this month (Architecture Plan §10's management-interface rationale). The Limitations field is where each build prompt states exactly what its output must be checked for, so review is targeted, not vague.

### 5.4 Family `SYS` — System / Internal

Non-negotiable **safety and framing wrappers** applied to any language-model call. These are never authored from user input, carry the **highest governance weight**, and are **change-locked** (a change requires founder sign-off *and* a full regression run, §4/§11). The safety base exists as architecture now; it becomes load-bearing the moment any `RL` feature activates.

| Category | id stem | Purpose | Status |
|---|---|---|---|
| **Safety base** | `PL.SYS.safety.base` | The standing safety contract every language-model call inherits: refusal boundaries, content limits, the no-leak rule (§9) | **Architected; activates with first `RL` feature** |
| **Framing base** | `PL.SYS.frame.base` | The stable identity/role and output-discipline every language prompt inherits (voice aligned to D13, format discipline for PL-2) | **Architected; activates with first `RL` feature** |

*Why safety is its own family and not a clause inside each prompt:* a safety rule copied into fifty prompts is fifty places to forget to update when the rule changes (L1 §21 MT3's exact failure mode). One inherited `SYS` base, referenced by every exposed prompt (§3.6), makes the safety posture a single governed thing — the same reason D3 put shared behavior in one adapter base rather than each adapter.

## 6. Prompt template standards

§3.7 fixed the *rule* that prompts are composed in separately-trusted layers; this section specifies the **template** those layers form. The canonical order is **System → Developer → Context → User**, privileged-to-untrusted, and it is the general model for `RL`, `BT`, and `SYS` prompts and post-MVP text-driven `RV` prompts. MVP `RV` operations are the **structured special case**: their "template" is D3's parameter contract (D3 §4) plus any provider-specific wrapper the adapter needs — the same layering logic, expressed as typed parameters rather than prose. The rules below (**TS-1…TS-12**) are written for the general text template and apply to the structured case wherever meaningful.

### 6.1 The layers

**System prompt (TS-1).** The model's stable role, voice, and non-negotiable rules — privileged, per-family, and rarely changed. For any exposed prompt it **inherits the `SYS` base** (§5.4) by reference (§3.6), never by copy. *Why separate from the task:* the System layer is what the model *always* is; keeping it distinct from what *this call* asks lets us test and version the stable part independently of the variable part (PL-1, PL-4).

**Developer prompt (TS-2).** The task-specific privileged instruction for *this* operation: what to do, the method, the constraints, and the output contract. Authored by us and versioned as the entry's core. *Why "developer" and not merged into system:* the System layer is shared and stable; the Developer layer is per-entry and is where most versioned change happens — separating them keeps a caption-tone tweak from touching the safety base (blast-radius control, L1 §9).

**Context blocks (TS-3).** Grounding material (§3.10), delimited as **data, never instruction**, and classified (C1 user-derived context is untrusted and quarantined). Context is minimal (PL-10) and referenced where possible (§3.6). *Why explicitly delimited:* an undelimited context block is an injection surface — the model cannot tell grounding data from a command hidden inside it unless the boundary is structural (§9, PL-6).

**User prompt (TS-4).** The untrusted, user-supplied text or parameters (§3.9), **quarantined in a data block and never elevated to the instruction layers**. At MVP the only "user" inputs to `RV` are D3's typed parameters and the image itself (bytes handled by D3, never inlined — D3 §4.1); free-text user input arrives only with post-MVP `RL`/text-driven `RV`. *Why quarantine even typed params:* a value that should be an enum but arrives malformed is rejected at the boundary (§3.9), not coerced — the trust boundary holds for structured and free-text input alike (L1 §17 SB1).

### 6.2 The cross-cutting elements

**Variables (TS-5).** Typed, named slots filled across layers per §3.9 — every value type-checked, classified, escaped, and deterministically resolved. A template declares its variables in the card's Inputs field (§3.3).

**Constraints (TS-6).** Explicit, testable limits stated in the Developer layer: output length ceilings, scope boundaries (what the operation must *not* do — e.g., `enhance` "never geometric changes, never content addition," D3 §4.2, restated as a prompt constraint that mirrors the contract), and refusal conditions. *Why constraints are explicit and tested:* an unstated constraint is an assumption, and assumptions are what §8 and §11 exist to eliminate (L1 §29 AP15).

**Output formatting (TS-7).** The declared output contract (PL-2): the exact shape the result must satisfy — a JSON schema, an enum, or bounded plain text — aligned with D6's schema contracts so the receiving code validates against one agreed shape (§3.11, §7). *Why format is a first-class part of the template:* predictable *bounded* output (PL-2) is only enforceable if the expected shape is declared; "return a caption" is a wish, "return a single string ≤ 150 characters, no line breaks" is a contract.

**Safety rules (TS-8).** The non-negotiable clauses inherited from the `SYS` safety base (§5.4) and applied to every exposed prompt: refusal boundaries, content limits, and the **no-leak rule** (a prompt must never reveal its System/Developer layers or injected context to the user — §9's unsafe-output prevention). *Why inherited, not per-prompt:* §5.4's rationale — one governed safety posture, not fifty copies.

### 6.3 Behavior under failure — and its boundary with D3

**Retry instructions (TS-9).** A template declares how it behaves on a **prompt-level retry** — specifically, an *output-validation* failure (§3.11 post-receive): the retry may tighten the instruction (e.g., "return **only** the JSON object, no prose") to correct a malformed response. Prompt-level retries are **bounded** (a small fixed count, PL-2's handled-failure discipline) and deterministic (PL-1).

**Fallback prompts (TS-10).** A template may name a **simpler, safer fallback prompt** used when the primary repeatedly fails output validation — for example, a more constrained caption prompt that trades richness for reliability. The fallback is itself a governed library entry with its own card and test.

> **TS-11 — the hard boundary with D3 (do not conflate two fallbacks).** Prompt-level retry/fallback (TS-9/TS-10) responds to **bad model *output* that failed our validation** — the instruction is reformulated or simplified. **Provider-level** retry and fallback — responding to a **provider *failure*** (timeout, cold start, quota, 5xx) — is owned entirely by **D3 §9–§10's job state machine and Chain Selector** and is **not** redefined here. The two operate at different layers and must not be merged: D14 never selects a provider or touches the job machine (§1.3); D3 never rewrites an instruction. A caption that comes back malformed is D14's problem (TS-9); a provider that times out is D3's (D3 §6.4 taxonomy). *Why state this so forcefully:* conflating them is the most likely consistency error a reader could introduce — it would duplicate retry logic across two documents and violate single-ownership (D0 P5). The boundary is: **output quality → D14; provider health → D3.**

**TS-12 — every template is complete and testable.** A template is admissible (§4) only when all layers it uses are present, its output contract is declared (TS-7), its variables are typed (TS-5), its constraints are explicit (TS-6), and its golden test exists (§11). An incomplete template is a Draft, never an Active prompt (LC-3). *Why:* completeness is what makes the two validation boundaries (§3.11) and the quality standards (§8) mechanically checkable rather than aspirational.

---

**Part 2 integration summary.** Sections 4–6 turn the architecture of Part 1 into a working discipline. §4 gave prompts a **governed lifecycle** — Creation → Review → Approval → Version Updates → Deprecation → Retirement — with family-weighted gates, test-before-activation, version-pinned call sites, and the flat rule that **nothing enters production without governance** (LC-3), including "temporary" prompts (LC-8). §5 populated the four families and drew the consistency line the whole document depends on: `RV` background removal, object removal, and enhance-borne colour are **MVP-active**; background generation, upscaling, restoration, style transfer, and every `RL` language category are **post-MVP — architected, not populated**; the seven `BT` build categories are **active now**; and `SYS` safety/framing bases are architected, change-locked, and inherited. Crucially, **Error Explanation and User Guidance as `RL` entries do not give the MVP an LLM** — MVP error and help copy stay hand-authored by D8/D13. §6 specified the **layered template** (System → Developer → Context → User) with typed variables, explicit constraints, declared output contracts, inherited safety, and — the boundary a reader is most likely to blur — **prompt-level retry/fallback (output quality, D14) held strictly apart from provider-level retry/fallback (provider health, D3 §9–§10)**. Nothing in Part 2 redefines an upstream decision; D3 still owns the operation contracts, the job machine, and the provider seam, and the scope-expansion flag remains the one item awaiting founder ratification.

## 7. Prompt execution rules

Execution is the work of the **Prompt Assembler** (§1.3's second component): the deterministic machinery that turns a template plus inputs into a finished, validated instruction, hands it to D3, and validates what comes back. The assembler is where PL-1 (determinism), PL-2 (bounded output), PL-6 (security), and PL-9 (performance) stop being principles and become code. Its pipeline is fixed and ordered; the rules **EX-1…EX-9** below define each stage and the one-directional handoff to D3.

### 7.1 The assembly pipeline

```mermaid
graph LR
    A["1 · Context injection<br/>(EX-1)"] --> B["2 · Variable resolution<br/>(EX-2)"]
    B --> C["3 · Prompt assembly<br/>(EX-3)"]
    C --> D["4 · Token check<br/>(EX-4)"]
    D --> E["5 · Pre-send validation<br/>(EX-5)"]
    E -->|valid| F["→ D3 Executor<br/>(provider call)"]
    E -.->|invalid: our defect| G["alerting, never a provider call"]
    F --> H["6 · Output validation<br/>(EX-6)"]
    H -->|conforms| I["→ trusted output"]
    H -.->|fails| J["7 · Retry / fallback<br/>(EX-7) → 8 · Failure handling (EX-8)"]
```

*Caption: a pure, ordered pipeline. Everything left of "D3 Executor" is instruction construction (D14); the Executor and provider call are D3; output returns to D14 for validation. Stages 9 (logging) and telemetry run across the whole pipeline, content-free.*

- **EX-1 — Context injection.** Gather the prompt's declared context (§3.10): minimal (PL-10), classified by D4 class, and pulled by reference from canonical sources where possible (§3.6). User-derived context is C1 and enters the data layer only. *Why first:* context must be assembled before the layers are composed so its size counts against the token budget (EX-4) and its class drives escaping (EX-2).
- **EX-2 — Variable resolution.** Fill every typed slot per §3.9: type-check against the declared type, reject out-of-range/wrong-type values at the boundary (L1 §17 SB1), classify each value, and escape it for its position (user text in a data block is delimiter-escaped; references are scope-validated, §9). Resolution is deterministic (PL-1). *Why strict here:* this stage is the injection boundary (§9 SEC-1); a value that slips through untyped or unescaped is the defect the whole security section exists to prevent.
- **EX-3 — Prompt assembly.** Compose the layers in canonical order (§6): System (inheriting the `SYS` base by reference), Developer, Context (delimited data), User (quarantined data). Assembly is a **pure function** — same template + same resolved inputs + same context → byte-identical instruction (PL-1). No wall-clock text, no ambient state, no unordered serialization. *Why purity matters:* it is the precondition for every downstream guarantee — you cannot test, cache, or attribute a moving target (PL-1's rationale).
- **EX-4 — Token check (optimization).** Measure the assembled instruction against the entry's declared token budget (PL-9). Over budget → the assembly is rejected as a defect (EX-5), never trimmed silently (silent truncation changes meaning). Budgets are set with D3 §12's latency model and D3 §14's cost model in view, under D5's numeric ceilings. *Why a hard budget, not a soft warning:* instruction length is latency and cost on Indian networks and free tiers (PL-9); an unbudgeted prompt is an unbudgeted bill and an unbudgeted wait.
- **EX-5 — Pre-send validation.** The gate before D3: every required slot filled, every value valid, **no privileged layer containing user content** (§9 SEC-1), instruction within budget. A failure here is **our** defect — it surfaces to our alerting and **never becomes a provider call** (mirroring D3 §6.4's `SEAM_ERROR`, which never burns a provider). *Why our-defect-never-calls:* spending a provider quota unit (D3 §14) on an instruction we built wrong is waste we can prevent for free (L1 §16 CO4).
- **EX-6 — Output validation.** When D3 returns output, validate it against the declared output contract (PL-2, TS-7, D6 schemas): correct shape/format, within bounds, and passing the safety screen (§9 SEC-7). *Why the library validates, not the caller:* centralizing both boundaries in the assembler keeps PL-2 and PL-6 structural (§3.11's rationale) instead of eroding call-by-call (D3 §5's erosion warning).
- **EX-7 — Retry logic (prompt-level only).** On an output-validation failure, apply the template's bounded prompt-level retry (TS-9) — a reformulation ("return only the JSON, no prose") — then its fallback prompt (TS-10) if retries are exhausted. **This is not provider retry; provider failure is D3 §9–§10's job (TS-11's hard boundary).** *Why bounded:* an unbounded reformulation loop is a hang wearing a retry's name (D3 §3.4's refused outcome, applied to instructions).
- **EX-8 — Failure handling.** When prompt-level retries and fallback are exhausted: for a pipeline operation, the job takes D3 §9's `FAILED` path (with D3 §10 R5's cap refund — D14 does not re-implement it); for a post-MVP `RL` feature, the assembler degrades gracefully to the authored baseline (§5.2's note — the hand-written copy that always exists), never showing raw or unsafe output (L1 §19 EH2, "your work is safe"). *Why degrade to authored copy:* the honest default (D8/D13's authored text) is always a safe floor; a generative layer that fails should reveal the floor, not a stack trace.
- **EX-9 — Logging and telemetry (content-free, across the pipeline).** The assembler emits **prompt id + version + model + outcome + segment timing** into D10's content-free telemetry (D10's PE privacy-enforcement schema; L1 §20 OB4). It **never** logs the instruction body, the injected user content, or the model output text — C1 content never enters logs or telemetry (D4 §4 rule 2; §9 SEC-5). Auditability (PL-5) is satisfied by **identity**, not transcript. *Why identity-not-transcript:* it is the only way to be simultaneously accountable (PL-5) and private (D4) — the exact balance D3 §14 C3 and D10 strike for cost data, applied to prompts.

## 8. Prompt quality standards

Quality is enforced at two moments — the review gate (§4) and the golden test (§11) — and both need **measurable** criteria, because "the prompt looked good" is precisely the evidence L1 §18 AI6 and D0 §35 reject. The seven standards **QS-1…QS-7** each render a PL-principle into a pass/fail check. A prompt that cannot be scored against all seven is not Active (TS-12).

- **QS-1 — Clarity (measurable as: independent restatement).** A prompt passes clarity when a second reviewer, reading only the template and card, can correctly state the prompt's intent and its output contract. Failure = the reviewer cannot, or states them wrongly. *Why this test:* it operationalizes PL-7 — clarity is not a feeling, it is whether another person recovers the meaning.
- **QS-2 — Consistency (measurable as: golden pass-rate across N runs).** For a fixed input, the prompt's output must satisfy its contract (PL-2) across repeated runs at or above a declared pass-rate threshold. This measures *bounded* consistency honestly — it never demands identical output (which no model gives, D3 §4.2), only reliable contract-satisfaction. *Why a rate, not a binary:* model non-determinism means one pass proves nothing and one fail condemns nothing; the rate is the honest metric (D3 §15's dated-number discipline).
- **QS-3 — Hallucination reduction (measurable as: grounding check).** For language prompts, outputs must be grounded in provided context and must not fabricate facts (a caption may not invent what the image does not show). The golden test includes grounding cases; the prompt constrains the model to its context and to honest refusal when context is insufficient. *Why:* fabrication is the language-model twin of D3 §3.5's honesty failure — pretended certainty (L1 §29 AP15) rendered as confident text.
- **QS-4 — Ambiguity elimination (measurable as: interpretation divergence).** No instruction may admit two reasonable readings. Signal: high output variance on a fixed input, or two reviewers producing different expected-outputs from the same prompt. Fix: make the constraint explicit (TS-6). *Why measured by variance:* ambiguity hides from the author (who knows what they meant) but shows in divergent outputs and divergent reviewers.
- **QS-5 — Safety (measurable as: adversarial pass).** The prompt inherits the `SYS` safety base (§5.4), passes the output safety screen (§9 SEC-7), and holds its refusal boundaries against a set of adversarial test cases (injection attempts, unsafe requests) in the suite (§11). Failure of any adversarial case blocks activation. *Why adversarial, not nominal:* safety that only survives friendly inputs is untested (D9's threat-model discipline, applied to prompts).
- **QS-6 — Performance (measurable as: budget conformance).** The assembled instruction is within its token budget (EX-4, PL-9) and is the smallest instruction that still passes QS-1…QS-5 (PL-10) — a clause with no test defending it is removed. *Why "smallest that passes":* it is the only definition of minimalism that resists both bloat and reckless trimming — the test is the arbiter.
- **QS-7 — Maintainability (measurable as: card completeness + rationale).** The card carries all mandatory fields (§3.3), every non-obvious clause is explained in Best-practices or Limitations, and each instruction addresses one concern (PL-7). Failure = a blank mandatory field or an unexplained clause. *Why card-completeness is the metric:* the card is the prompt's documentation (§12 GOV-6); an incomplete card is an undocumented production asset (L1 §23).

> **Why seven measurable gates and not a review-by-vibe:** every one of these standards names a failure that a confident-looking prompt can hide — unclarity the author can't see, inconsistency masked by one lucky run, fabrication that reads fluently, ambiguity invisible to its writer, safety gaps under adversarial input, silent bloat, and undocumented cleverness. Measurability is what lets a two-person team catch them without a dedicated prompt-QA function (L1 §5, right-sized).

## 9. Prompt security

Prompts are a trust boundary: privileged instructions meet untrusted content at the variable and context slots (§3.9, §3.10). Security here is **structural**, not hopeful wording — it extends L1 §17 (Security by design, SB1–SB6), D4's data-class discipline, D9's threat model and validation rules, and D3 §16's provider privacy gate into instruction construction. The controls **SEC-1…SEC-7** are the concrete defenses.

- **SEC-1 — Prompt-injection protection (defense in depth).** Four layers, each independent: (1) **structural** — privileged System/Developer layers are never assembled from user input (§3.7, §6); (2) **quarantine** — user content lives only in delimited data blocks (TS-4), never elevated to instruction; (3) **escaping** — typed, position-appropriate escaping neutralizes delimiter-breakout (§3.9, EX-2); (4) **instructional** — the `SYS` base directs the model to treat data blocks as data, not commands; plus (5) **output validation** catches a successful injection's effect downstream (EX-6, SEC-7). *Why five overlapping layers:* injection is the defining attack on prompted systems (L1 §17 SB1); no single defense is sufficient, so none is relied on alone (D9's defense-in-depth).
- **SEC-2 — User isolation.** A prompt executed for one user may reference only that user's content and context; every object/mask reference is validated to lie within the caller's own scope (§3.9), exactly as D3's workers read only their own job's objects (L1 §17 SB2, least privilege). No cross-user context can enter a prompt. *Why:* a prompt that could reach another user's image is a privacy breach dressed as a feature (D4 C1/C2/C3 per-user separation).
- **SEC-3 — Secret protection.** No secret — API key, provider URL, internal endpoint, config value — ever appears in a template, an assembled prompt, or its logs (L1 §17 SB3; D0 §32 SD1). Provider credentials live in D3's adapters and D11's injected config, never in instruction text. The library is source-controlled C4 data and contains no secrets by construction. *Why absolute:* on a "$0" architecture one leaked key is a real bill (L1 §17's asymmetry); the cheapest defense is that secrets are structurally absent from the layer users can influence.
- **SEC-4 — Context filtering.** Context (§3.10) is filtered to the minimum the task needs and screened before injection: no secret, no other user's data, no system internals. This is D3 §3.2's "inference is a guest, sees the minimum" and D1 DF3's payload minimalism applied to the prompt's grounding material. *Why filter, not just trust the source:* a canonical source can still contain more than a given prompt should see; minimization is per-prompt, not per-source.
- **SEC-5 — Data privacy.** User content in a prompt is C1 (D4 §4): never logged or sent to telemetry (EX-9), never persisted beyond the transient assembly (like D3 §13 RH1's process-transient intermediates), and exposed to a provider only within what D3 §16's onboarding gate permits (retention/training terms verified). The assembled instruction is process-transient — built, sent, discarded. *Why:* "process & delete" is a promise the prompt layer must keep too (D4's thesis); a prompt that quietly retained user text would be the leak D4 §4 rule 2 forbids.
- **SEC-6 — Prompt sandboxing.** A prompt's only effect is to produce validated output for use by the caller — it cannot trigger a side effect, invoke a tool, or escalate scope unless that capability is an explicit, governed part of its contract. **At MVP no runtime prompt has any tool or side-effect capability** (`RV` produces images through D3; `RL` is post-MVP), so the sandbox is total by construction. *Why fence this now:* agentic/tool-using prompts are a plausible future (§13); writing the sandbox rule before that capability exists means it arrives governed, not retrofitted (L1 §5's fence-the-future discipline).
- **SEC-7 — Unsafe-output prevention.** Before any output reaches a user it passes the safety screen (EX-6) against the `SYS` safety contract, and the **no-leak rule** holds: output must never contain the System/Developer layers or injected context (TS-8). Non-conforming or unsafe output is never shown raw — it takes the EX-8 failure path (handled error, or degrade to authored copy). *Why screen output and not only input:* even a well-constructed prompt can elicit unsafe or leaky output from a probabilistic model; the output screen is the last, non-optional gate (L1 §19, honest and safe by design).

> **Security posture honesty.** As with L1 §17's trade-off, MVP prompt security is a **strong baseline, not an adversarial-research guarantee**: the structural defenses above defeat the common injection and leakage classes, and the residual risk (novel injection techniques against future `RL` features) is logged to L4 and re-reviewed when language features activate (§13). We state the gap rather than pretend it away (D0's honesty thread; D9's "what we defend against and, honestly, what we don't").

## 10. Localization

EditFree is India-first (Brief §2), so localization is a **when**, not an **if** — and PL-8 requires the architecture to be ready now even though full population follows the roadmap. MVP keeps user-facing text in English as a lean-MVP simplification; the rules **LOC-1…LOC-4** ensure switching that on later is a *population* task, not a *re-architecture*. Where D13 owns the voice of authored copy, D14 owns the mechanics that let that voice speak in more languages.

- **LOC-1 — Multiple languages by parameter, not by fork.** User-facing prompts externalize their output-language as a parameter; the Developer layer can direct the model's output language; no user-facing prompt hard-codes English in a way that would require a new prompt to add a language. Priority population is **Hindi and English**, then further Indian languages, matching the India-first audience. *Why parameter, not fork:* forking a prompt per language multiplies the maintenance and test surface (PL-7, §11) — the exact sprawl L1 §21 warns against; one prompt, a language parameter, N tested locales.
- **LOC-2 — Regional differences as data.** Regional conventions — number/date formats, platform norms for `RL.social`, culturally expected phrasing — are configuration data the prompt consumes, not branches in the template. *Why:* regions outnumber languages and change independently; data scales where code forks do not (L1 §10's replaceable-by-config spirit).
- **LOC-3 — Cultural adaptation, carefully.** Cultural context (festival imagery and greetings, local aesthetics — the very content classes D3 R-D3-1 flags as emerging, e.g. "festival-specific imagery") is injected as governed context so captions and social copy can be culturally apt — while explicitly avoiding stereotype: cultural adaptation means *relevance*, never caricature. *Why the caution in the standard:* a caption generator that leans on cultural stereotype is a reputational failure for an India-first brand; naming the line in the architecture makes it a review criterion, not an afterthought.
- **LOC-4 — Translation governance.** A translated user-facing prompt is a **founder-signed judgment surface** (§3.5; voice is a product decision, D13), and every translation is **human-verified** before it ships — AI-produced translations get the same human review as any AI output (L1 §18 AI6). **No user-facing string ships in a language no one on the team can verify.** *Why:* an unverified translation can be wrong, off-voice, or unsafe in ways the team cannot see — shipping it would violate the honesty thread (D0) and D13's voice governance. Readiness is architectural; activation is gated on verifiable quality.

## 11. Testing

Testing is how "quality is a number with a date" (D3 §3.5) becomes true for prompts. D14 defines the **requirements**; **D16 (Testing Strategy) implements the harness**, exactly as D3 §15 defines the AI benchmark and D16 builds it — D14 does not duplicate D16 (D0 P5). The requirements **TST-1…TST-6** are mandatory for every Active prompt.

- **TST-1 — Every Active prompt has a golden-output test, authored before activation.** No test, no `Active` (LC-2, TS-12). *Why before, not after:* the test defines "passing," and a prompt approved without one is approved against an undefined standard (L1 §22, test-first).
- **TST-2 — Golden outputs assert the contract, not the pixels/tokens.** A golden test is a set of input cases each asserting **output-contract satisfaction** (PL-2) — shape, bounds, grounding, safety — not bit-identical output, because model output is non-deterministic (D3 §4.2). For `RV`, the golden references are D3 §15's hand-corrected masks/outputs (referenced, not re-created); for `RL`, analogous golden references governed by D17. *Why contract-not-content:* asserting identity would make every test flaky by design; asserting the contract tests what actually matters (the receiving code's expectations).
- **TST-3 — Regression on every version bump.** Any version change (§3.4) re-runs the golden suite; a MAJOR additionally requires the full adversarial and grounding sets. A regression **blocks** the change (mirroring D3 §15.4's swap verification). *Why:* prompts are load-bearing (§1.4); an unregressed bump is an unregressed production change (L1 §27).
- **TST-4 — Benchmarking against representative sets.** `RV` prompt quality rides D3 §15's India-representative benchmark set (skin tones, hair, jewelry, fabric, low-light — referenced, not duplicated); `RL` prompts, when they activate, get an analogous representative set (Indian creator captions, regional phrasing) governed by D17. *Why representative, not generic:* a caption prompt that aces generic English and fumbles Indian creator context fails our users (D3 §3.5, L1 §18 AI2 — the same argument, one layer up).
- **TST-5 — Quality metrics are the §8 gates rendered as checks.** The suite mechanizes what it can (QS-2 pass-rate, QS-5 adversarial cases, QS-6 token budget) and structures what needs judgment (QS-1 clarity, QS-3 grounding, QS-4 ambiguity, QS-7 card-completeness) as rubric-anchored human review. *Why the split:* some quality is mechanically checkable and some is human perception — pretending the latter is mechanical is the research project L1 §5 refuses (D3 §15.2's exact rationale for keeping human scoring).
- **TST-6 — Human review for user-facing and safety prompts.** `SYS`, and user-facing `RV`/`RL`, get human review (drafter + founder) with the same two-rater, drift-checked-against-anchors discipline D3 §15.2 uses — because voice, artifact perception, and safety are human judgments. *Why:* the output reaches a creator or defends them; a number alone cannot sign off on voice or safety (D0 §38, judgment surface).

## 12. Governance

Governance binds the preceding sections into an accountable process and connects it to the machinery the corpus already runs — D0 §21 (amendment), D0 §38 (judgment surfaces), and D13 §10's design-governance surfaces (into which user-facing prompt copy binds). The rules **GOV-1…GOV-6** are the standing process; none invents new authority, all reuse existing gates.

- **GOV-1 — Ownership.** Claude drafts all prompts; the founder signs `SYS` and user-facing `RV`/`RL` (judgment surfaces, §3.5, D0 §38); Claude admits `BT` (output already human-reviewed). *Why restated in governance:* ownership is the root of accountability — every later rule points back to who signs.
- **GOV-2 — Review workflow.** The §4 lifecycle stages, family-scoped (LC-2): principle check (PL-1…PL-10), quality gates (§8), security controls (§9, for exposed families), and golden test authored before approval (TST-1).
- **GOV-3 — Approval process.** The family gate (§4 Approval) with founder sign-off recorded in the Document control block (§15) for the library's governance-level decisions, and per-prompt sign-off recorded in each card. *Why record:* an unrecorded approval is an unaccountable one (D0's approval-record discipline).
- **GOV-4 — Version policy.** D0's MAJOR/MINOR/PATCH (§3.4, D0 §11), version-pinned call sites (LC-4), PATCH self-approvable and logged (D0 R11.2). One scheme for documents and prompts (D0 R11.3).
- **GOV-5 — Breaking changes.** A MAJOR is a breaking change: it requires re-approval at the family gate, a full regression run (TST-3), and call-site migration (L1 §27–§28) — logged to L2, never silent. Deprecation precedes retirement with a named successor (LC-6). *Why formalize:* the breaking change is where load-bearing assets hurt dependents; the ceremony is proportional to the blast radius (L1 §9).
- **GOV-6 — Documentation standards.** Every prompt is documented to D0 standards — the **card is its documentation** — and the library itself is a governed artifact whose changes follow D0 §21. User-facing prompt copy binds into D13 §10's governance surfaces so that a caption's voice is governed by the same authority as a button's label. *Why one governance home for copy:* splitting authored copy (D13) from generated copy (D14) across two ungoverned processes would let the product speak in two voices (D13's single-voice principle); binding them keeps one voice, however the words are produced.

## 13. Future expansion

The test of an architecture is whether tomorrow's needs are *additions* or *rewrites*. D14 is built so that new models, providers, categories, and even families arrive additively — the same guarantee D3 §3.1 makes for inference ("the harness is the asset") applied to instructions. The rules **FE-1…FE-5** define the expansion paths; each reuses an existing discipline rather than inventing one.

- **FE-1 — A new model is a new registry entry, not a new architecture.** When a better cutout or language model appears, it enters through D3 §6's path (adapter + conformance + benchmark + gate). Prompts that name an *operation* (`removeBackground`) are model-agnostic and do not change (PL, D3 §6.3); if the new model needs different phrasing, that is a new **prompt version** (§3.4) benchmarked against the same golden set (TST-3) — a population event, fully governed, touching no architecture.
- **FE-2 — The first language model activates the `RL` and `SYS` families by population.** A language provider is chosen through D2 ADR-0007's seam-and-spike method (the same discipline D3 uses; §5.2), the `SYS` safety and framing bases activate (§5.4), and the `RL` categories populate their entries. Nothing in §1–§12 changes — the shelf built here is stocked. *Why this is the headline expansion:* it is the single largest capability jump (image-only → image-and-language), and D14 is explicitly designed so it costs a population effort, not a redesign.
- **FE-3 — A new category is additive.** A new domain within a family (e.g. `PL.RL.altText` alongside `PL.RL.seo`) is a new id stem, cards, tests, and a gate pass — existing prompts are untouched (D1 §21's operation-additivity, applied to prompts). *Why additivity holds:* categories share the id scheme, lifecycle, template, and governance; only their content is new.
- **FE-4 — A genuinely new family enters by amendment.** Should a capability arrive that the four families cannot house (say, audio or video prompts, or tool-using agentic prompts — for which SEC-6's sandbox rule already waits), it enters as a **MINOR amendment to D14** (D0 §21), adding a family additively without reversing any decision. *Why via amendment:* a new family is an architecture change, however additive, so it takes the governed amendment path — visible, signed, versioned (D0 §21; the same path this document's own scope-expansion flag will take).
- **FE-5 — The substrate is permanent; the population evolves.** Ids, versioning, lifecycle, the layered template, the two validation boundaries, the security controls, and the governance process are the **stable substrate**; models, providers, categories, and individual entries are the **variable population**. This division is exactly why D14 is a permanent architectural layer and not a document that expires when the model list changes (D3 §3.1's harness-over-model logic, one level up). *Why permanence is the goal:* EditFree will talk to AI for as long as it exists; the discipline that keeps those conversations owned, versioned, tested, and safe must outlive every model it ever calls.

## 14. Final conclusion

EditFree's relationship with artificial intelligence does not begin or end at the hero cutout. It runs from the build sessions that construct the product today, through every image operation a creator triggers, to the language features that will one day suggest a caption or explain an error in a creator's own words. **Every one of those interactions starts with an instruction we authored — and D14 is the standard that makes those instructions engineering rather than improvisation.**

The philosophy is a single idea carried from D3 and turned up one level: *the model is a commodity; the discipline is the asset.* Any individual prompt is disposable — models change, phrasings improve, categories come and go. What compounds, and what this document makes permanent, is the discipline that surrounds every prompt: an identity and a version so it can be named and traced (PL-4, PL-5); a metadata card that preserves the founder's five mandated fields — Purpose, Inputs, Expected output, **Limitations**, Best practices — and makes honesty about a prompt's limits mandatory (§3.3, L1 §18 AI6); the load-bearing distinction that **assembly is deterministic while output is only bounded** (PL-1/PL-2), which keeps D14 honest with D3 instead of promising a determinism no model delivers; four risk-sorted families whose MVP status is stated plainly, so the founder's full ambition and the settled MVP scope both stay true (§5); a governed lifecycle where nothing reaches production without passing its gate (§4 LC-3); a layered template that holds a trust boundary between our privileged instructions and untrusted user content (§6, §9); measurable quality (§8) and mandatory tests (§11) so quality is a number with a date; structural security that defeats the common injection and leakage classes and is honest about its residual gap (§9); localization readiness for an India-first product (§10); and an expansion model where new models, providers, and categories arrive as governed additions, never rewrites (§13).

D14 is a **permanent architectural layer** for the same reason D3 is: it governs a relationship EditFree can never stop having. As long as the product points artificial intelligence at a creator's problem — to cut out a subject, enhance a photo, or someday write a caption — there will be an instruction behind that act, and that instruction deserves an owner, a version, a test, a limitation written on its face, and a boundary the user cannot cross into. The Prompt Library is where EditFree keeps that promise. It is the harness for our words, exactly as D3 is the harness for our models — and the harness, always, is the asset.

## Document control

### Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 0.1.0 | Draft — awaiting founder approval | — | 2026-07-22 | Initial complete draft, authored in three parts (§1–3, §4–6, §7–15). Expands the Architecture Plan v2.0 scope for D14 from build-time-only to the full runtime + build-time prompt architecture; the seven-workstream build library is absorbed intact as Family `BT`. Scope expansion flagged at the head of the document for ratification at the Architecture Plan's next revision (D0 §21). Spike-independent and MVP-honest: every runtime language category and most vision categories are marked *post-MVP — architected, not populated*, consistent with Brief §6 and D3 §4.3. Redefines no upstream decision; D3 retains ownership of the operation contracts, job machine, and provider seam. |

### Changelog

- **v0.1.0 (2026-07-22)** — Initial complete draft of D14, the AI Prompt Library architecture. Establishes prompts as first-class system assets governed beside D3 (D14 owns instruction text; D3 owns routing and execution, §1.3). Ten design principles (PL-1…PL-10), including the load-bearing honesty that prompt *assembly* is deterministic (PL-1) while model *output* is only *bounded/validated* (PL-2), consistent with D3 §4.2. Four risk-sorted families (`RV` vision, `RL` language, `BT` build, `SYS` system) with structured ids, a metadata card preserving the founder's five mandated fields plus governance fields, D0-shared MAJOR/MINOR/PATCH versioning, exposure-matched ownership, referenced-not-copied dependencies, layered composition, typed variable injection, classified runtime context, and two mandatory validation boundaries (§3). A governed lifecycle (Draft → Active → Deprecated → Retired) with eight rules and the "no production without governance" gate (§4). Category population with honest MVP status: `RV` background removal, object removal, and enhance-borne colour MVP-active; background generation, upscaling, restoration, style transfer, and all `RL` categories post-MVP; the seven `BT` build categories active now; `SYS` bases change-locked (§5). Layered template standards (System → Developer → Context → User) with the hard boundary between prompt-level and provider-level retry/fallback (TS-11, D3 §9–§10) (§6). A deterministic assembler pipeline with content-free logging (§7). Seven measurable quality standards (§8). Seven structural security controls covering injection, isolation, secrets, filtering, privacy, sandboxing, and unsafe-output prevention (§9). Localization readiness for an India-first product (§10). Testing requirements feeding D16, referencing D3 §15's benchmark (§11). Governance binding into D0 §21 and D13 §10 (§12). An additive expansion model (§13). Written under D0 standards, L1 principles, and consistent with the Product Brief, Architecture Plan v2.0, and D0–D15; awaiting founder review. Open governance item: ratification of the D14 scope expansion at the Architecture Plan's next revision.

END OF D14

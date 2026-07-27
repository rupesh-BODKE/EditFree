# D0 — Documentation Standards & Decision Process

> **The constitution of the EditFree engineering project.** Every document written after this one inherits its rules. When another document and D0 disagree, D0 wins until D0 is formally amended.

| Field | Value |
|---|---|
| **Document ID** | D0 |
| **Title** | Documentation Standards & Decision Process |
| **Type** | Governance (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 0 — Governance |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [Architecture Plan v2.0](../02-architecture-plan.md) |
| **Downstream** | D1–D17, L1–L4 (all inherit these standards) |
| **Last updated** | 2026-07-19 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Documentation philosophy](#3-documentation-philosophy)
4. [Core engineering documentation principles](#4-core-engineering-documentation-principles)
5. [Document lifecycle](#5-document-lifecycle)
6. [Document status system](#6-document-status-system)
7. [Folder structure](#7-folder-structure)
8. [File naming convention](#8-file-naming-convention)
9. [Document header template](#9-document-header-template)
10. [Document footer template](#10-document-footer-template)
11. [Versioning rules](#11-versioning-rules)
12. [Changelog rules](#12-changelog-rules)
13. [Approval workflow](#13-approval-workflow)
14. [Review workflow](#14-review-workflow)
15. [Documentation Review Checklist](#15-documentation-review-checklist)
16. [ADR rules](#16-adr-rules)
17. [ADR template](#17-adr-template)
18. [Decision Log rules (L2)](#18-decision-log-rules-l2)
19. [Technical Debt rules (L3)](#19-technical-debt-rules-l3)
20. [Risk Register rules (L4)](#20-risk-register-rules-l4)
21. [Change management rules](#21-change-management-rules)
22. [Cross-document reference rules](#22-cross-document-reference-rules)
23. [Writing standards](#23-writing-standards)
24. [Diagram standards](#24-diagram-standards)
25. [Markdown standards](#25-markdown-standards)
26. [Table standards](#26-table-standards)
27. [Code block standards](#27-code-block-standards)
28. [Images and figures rules](#28-images-and-figures-rules)
29. [Naming rules](#29-naming-rules)
30. [Terminology rules](#30-terminology-rules)
31. [Performance documentation rules](#31-performance-documentation-rules)
32. [Security documentation rules](#32-security-documentation-rules)
33. [AI documentation rules](#33-ai-documentation-rules)
34. [Research documentation rules](#34-research-documentation-rules)
35. [Evidence requirements](#35-evidence-requirements)
36. [Assumption rules](#36-assumption-rules)
37. [Trade-off documentation rules](#37-trade-off-documentation-rules)
38. [Founder responsibilities](#38-founder-responsibilities)
39. [AI responsibilities](#39-ai-responsibilities)
40. [Approval criteria](#40-approval-criteria)
41. [Definition of Done for documentation](#41-definition-of-done-for-documentation)
42. [Common mistakes to avoid](#42-common-mistakes-to-avoid)
43. [Templates section](#43-templates-section)
44. [Example: completed ADR](#44-example-completed-adr)
45. [Example: review](#45-example-review)
46. [Example: Decision Log entry](#46-example-decision-log-entry)
47. [Example: Technical Debt entry](#47-example-technical-debt-entry)
48. [Example: Risk entry](#48-example-risk-entry)

---

## 1. Purpose

This document defines **how EditFree writes, decides, records, and reviews** every engineering document. It exists so that a two-person team — the Founder and Claude (the AI partner) — working across many separate sessions, can build a complex product without losing decisions, contradicting itself, or drowning in process.

D0 answers four questions for every future document:

- **How is it structured?** (headers, footers, folders, naming, versioning)
- **How is it decided and approved?** (lifecycle, review, approval criteria)
- **How is it recorded so we never lose the "why"?** (ADRs, Decision Log, changelogs)
- **What does "good" look like?** (writing, diagram, evidence, and trade-off standards)

> **Why this matters:** In a two-person, session-based project, undocumented decisions are effectively deleted. The single biggest risk to EditFree is not a technical failure — it is *decision amnesia*, where we re-litigate settled questions or, worse, silently contradict a past choice. D0 is the cure.

## 2. Scope

**In scope.** Every document under `docs/` — the numbered architecture documents (D0–D17), the living documents (L1–L4), the Product Brief, the Architecture Plan, and any future document such as the beta plan or user-facing legal drafts.

**Out of scope.** Source code and inline code comments (governed later by D16 Testing and the coding conventions inside D7); the content of user-facing product copy (governed by D13); and external marketing material. D0 governs *documents about the system*, not the system's own text.

> **Why this matters:** A standard that tries to govern everything governs nothing. D0 draws a clear line: it owns the `docs/` tree, and defers code-level conventions to the documents that specialize in them.

## 3. Documentation philosophy

EditFree treats documentation as **the primary engineering artifact**, not an afterthought written once the "real work" is done. This mirrors the writing cultures of Google (design docs before code), Stripe (decisions recorded as they are made), and Linear (short, opinionated specs). Our philosophy rests on five beliefs:

1. **Writing is thinking.** If a decision cannot be written down clearly, it is not yet understood clearly. The document is where we discover the flaw while it is still cheap to fix.
2. **Documents are shared memory.** For a session-based team, the written record *is* the team's continuity. What is not written does not survive to the next session.
3. **Clarity is the product.** A document exists to make one or more decisions unambiguous to a future reader. Length, polish, and process are means; clarity is the end.
4. **The reader is a competent newcomer.** We write for a skilled developer who just joined and has read nothing else. If they can act correctly from the document alone, it works.
5. **Living over frozen.** Some documents (L1–L4) are never "finished." Documentation is maintained, not merely authored.

## 4. Core engineering documentation principles

These eight principles are the tie-breakers when rules feel ambiguous. They are derived from, and subordinate to, the Engineering Principles in L1 (which is the project's technical constitution; D0 is its *documentation* constitution).

| # | Principle | What it means in practice |
|---|---|---|
| P1 | **Clarity over length** | Write the shortest document that makes the decisions unambiguous. Page estimates in the Architecture Plan are planning aids, never targets. Cut anything that does not help a decision. |
| P2 | **Decisions over descriptions** | Documents record *choices and their reasons*, not just descriptions of what exists. Every substantive section should leave the reader knowing what was decided and why. |
| P3 | **Evidence over assertion** | Performance, cost, and quality claims must cite a source: a measurement, a spike, a provider's published limit, or a named assumption (§35). "It's faster" is not a sentence we write. |
| P4 | **Trade-offs are mandatory** | Every significant decision names what was given up. A decision with no stated downside is treated as not yet understood (§37). |
| P5 | **One source of truth** | Each fact lives in exactly one canonical place; everything else links to it (§22). We never copy a fact into two documents. |
| P6 | **Traceability to the Brief** | Every design decision traces to a Product Brief need or an L1 principle. If it traces to neither, it is scope creep and must be justified or cut. |
| P7 | **Reversibility awareness** | We label how hard each decision is to undo. Hard-to-reverse decisions get an ADR and more scrutiny; easy ones get a Decision Log line and move fast. |
| P8 | **Right-sized process** | Every rule here must earn its place for a team of two. We adopt the discipline of large engineering cultures without their bureaucracy. When a rule stops helping, we amend D0. |

> **Why this matters:** Rules cover the common cases; principles resolve the edge cases. When a future document faces a situation D0 did not foresee, these eight principles decide the answer.

## 5. Document lifecycle

Every document moves through the same six states. Drafting may overlap across documents, but **approval is sequential within a phase** (per the Architecture Plan's gate model).

```mermaid
stateDiagram-v2
    [*] --> Draft: Claude creates from template
    Draft --> InReview: Claude submits with review summary
    InReview --> Draft: Founder requests changes
    InReview --> Approved: Founder approves (all checklist items pass)
    Approved --> InRevision: Change needed after approval
    InRevision --> InReview: Revised draft resubmitted
    Approved --> Superseded: Replaced by a newer document
    Superseded --> [*]
```

| Stage | Who acts | Entry condition | Exit condition |
|---|---|---|---|
| **Draft** | Claude | Template instantiated, ID assigned | Content complete, self-checked against §15 |
| **In review** | Founder | Claude submits draft + plain-language review summary (§14) | Founder decides: approve or request changes |
| **Approved** | Founder | Every checklist item (§15) passes with a written answer | Signed in footer; status header updated |
| **In revision** | Claude | An approved document needs a change (§21) | Revised draft resubmitted to review |
| **Superseded** | — | A newer document replaces this one | Header marked Superseded with a link to the replacement |

> **Why this matters:** A shared, explicit lifecycle means both partners always know what is safe to build on. Only **Approved** documents may be used as the basis for downstream documents or code.

## 6. Document status system

Every document declares its status in its header (§9). Exactly one status is valid at a time.

| Status | Badge text | Meaning | May downstream docs/code rely on it? |
|---|---|---|---|
| **Draft** | `Draft` | Being written or revised; not yet reviewed | No |
| **In review** | `In review` | Submitted; awaiting founder decision | No |
| **Approved** | `Approved` | Founder-approved; canonical | **Yes** |
| **In revision** | `In revision` | Was approved; an amendment is in progress | Rely on the last approved version only |
| **Superseded** | `Superseded` | Replaced; kept for history | No — follow the link to the replacement |

**Rule.** The status header and the document's real state must always match. Changing status is a deliberate act, never implicit.

> **Why this matters:** Status is the single flag that tells a future reader "is this safe to trust?" Ambiguity here poisons everything downstream.

## 7. Folder structure

All project documentation lives under `docs/`. The tree is fixed; new documents slot into existing folders rather than inventing new ones.

```text
docs/
├── 01-product-brief.md          # Product Brief (PRD)
├── 02-architecture-plan.md      # Architecture Documentation Plan
├── architecture/                # Numbered design documents D0–D17
│   ├── D0-documentation-standards.md
│   ├── D1-system-overview.md
│   ├── ...
│   └── adr/                     # Architecture Decision Records
│       ├── ADR-0001-frontend-framework.md
│       └── ...
├── living/                      # Living documents L1–L4 (never "finished")
│   ├── L1-engineering-principles.md
│   ├── L2-decision-log.md
│   ├── L3-technical-debt.md
│   └── L4-risk-register.md
├── assets/                      # Diagram sources & doc images (governed by D17)
│   └── diagrams/
└── templates/                   # Canonical copies of every template in §43
    ├── document-template.md
    ├── adr-template.md
    ├── decision-log-entry.md
    ├── tech-debt-entry.md
    └── risk-entry.md
```

**Rules.**

- **R7.1** Numbered design documents go in `architecture/`. Living documents go in `living/`. ADRs go in `architecture/adr/`.
- **R7.2** Templates have exactly one canonical copy in `templates/`. Documents instantiate from these; they do not redefine them.
- **R7.3** Diagram source files and embedded images live in `assets/`, organized per D17. Documents reference them by relative path.
- **R7.4** No document lives outside this tree. If a new category is genuinely needed, D0 is amended first (§21).

> **Why this matters:** A predictable tree means anyone — including a future collaborator — can find any document by reasoning about its type, with no search required.

## 8. File naming convention

Filenames are lowercase, hyphen-separated, and carry the document ID as a prefix.

| Document type | Pattern | Example |
|---|---|---|
| Numbered design doc | `D{n}-{short-slug}.md` | `D3-ai-pipeline.md` |
| Living doc | `L{n}-{short-slug}.md` | `L4-risk-register.md` |
| ADR | `ADR-{NNNN}-{short-slug}.md` | `ADR-0007-storage-provider.md` |
| Top-level doc | `{NN}-{short-slug}.md` | `01-product-brief.md` |

**Rules.**

- **R8.1** IDs are stable names, not sequence positions. `D5` is written before `D3` per the plan's phases; the numbers never change to reflect order.
- **R8.2** ADR numbers are zero-padded to four digits (`ADR-0001`) and assigned strictly in ascending order, never reused, never renumbered — even if an ADR is later superseded.
- **R8.3** Slugs are 2–5 words, lowercase, hyphenated, and describe the content (`storage-provider`, not `doc7` or `final-v2`).
- **R8.4** No spaces, capitals, dates, or version numbers in filenames. Versions live inside the document (§11), not in its name.

> **Why this matters:** `final-v2-really-final.md` is how projects lose track of the truth. The document ID plus internal versioning removes any need to encode status in a filename.

## 9. Document header template

Every document opens with a one-line governing statement (optional for small docs), then a metadata table, then a table of contents for documents over ~3 sections.

```markdown
# {ID} — {Title}

> {One-sentence statement of what this document governs or decides.}

| Field | Value |
|---|---|
| **Document ID** | {ID} |
| **Title** | {Title} |
| **Type** | {Governance / Foundation / Contract / Execution / Living} (numbered or living) |
| **Status** | {Draft / In review / Approved / In revision / Superseded} |
| **Version** | {MAJOR.MINOR.PATCH} |
| **Phase** | {0 / 1 / 2 / 3 / Living} |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | {links to documents this one depends on} |
| **Downstream** | {links to documents that depend on this one} |
| **Last updated** | {YYYY-MM-DD} |
```

**Rules.**

- **R9.1** Every field is filled. If a field is genuinely not applicable, write `None` — never leave it blank and never write `TBD`.
- **R9.2** `Upstream`/`Downstream` use relative links (§22) so the dependency web is navigable by clicking.
- **R9.3** Dates are ISO 8601 (`YYYY-MM-DD`). No relative dates ("yesterday") and no other format.

## 10. Document footer template

Every document closes with a changelog, an approval record, and (for living documents) a maintenance note.

```markdown
---

## Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| {x.y.z} | {Approved/…} | {Founder / —} | {YYYY-MM-DD} | {one line} |

## Changelog

- **v{x.y.z} ({YYYY-MM-DD})** — {what changed and why, one entry per version}
```

**Rules.**

- **R10.1** The changelog is append-only. Never edit or delete a past entry; add a new one.
- **R10.2** The approval record is the document's signature. A document is only truly Approved when this table records it.
- **R10.3** Living documents add a one-line **Maintenance** note stating their review cadence (e.g. "Reviewed at every gate and every build milestone").

## 11. Versioning rules

Documents use **Semantic Versioning** adapted for prose: `MAJOR.MINOR.PATCH`.

| Bump | When | Example |
|---|---|---|
| **MAJOR** (`x.0.0`) | A decision reverses, or the document's conclusion materially changes | Switching the chosen database in an ADR |
| **MINOR** (`x.y.0`) | New content added without reversing prior decisions | Adding a new endpoint to the API spec |
| **PATCH** (`x.y.z`) | Clarifications, typos, formatting, link fixes — no decision change | Fixing a broken diagram, rewording for clarity |

**Rules.**

- **R11.1** A document is `1.0.0` **only when first approved**. Pre-approval drafts are `0.y.z`.
- **R11.2** A MAJOR bump on an approved document forces re-review and re-approval (§21). MINOR bumps require review of the changed sections. PATCH bumps may be self-approved by Claude and noted in the changelog, but never change a decision.
- **R11.3** This document-versioning scheme is distinct from the *product/release* versioning defined later in D11. D0 governs documents; D11 governs shipped software. They share the SemVer shape deliberately, for familiarity.

> **Why this matters:** A version number tells a reader at a glance whether a document changed cosmetically or substantively since they last trusted it — and whether they need to re-read.

## 12. Changelog rules

Every document carries its own changelog in its footer (§10). The project-wide chronological index of *decisions* is the Decision Log (L2, §18); the two serve different scopes.

**Rules.**

- **R12.1** One changelog entry per version bump, newest first, dated ISO 8601.
- **R12.2** Each entry states *what changed and why* in one to three sentences — enough for a reader to decide whether to re-read.
- **R12.3** Entries are immutable once written (append-only, per R10.1).
- **R12.4** The rename from "AeroEdit" to "EditFree" (2026-07-19) is the reference example: historical changelog entries keep the old name; all new prose uses the new name.

## 13. Approval workflow

Approval is the act that turns a draft into something the project may build on. Only the Founder approves.

```mermaid
sequenceDiagram
    participant C as Claude
    participant F as Founder
    C->>C: Draft to completion; self-check vs §15
    C->>F: Submit draft + review summary + decision points
    F->>F: Read; run Documentation Review Checklist (§15)
    alt All checklist items pass
        F->>C: Approve
        C->>C: Set status Approved; sign approval record; bump to x.0.0 if first approval
    else Any item fails
        F->>C: Request changes (specific items)
        C->>C: Revise; resubmit (back to review)
    end
```

**Rules.**

- **R13.1** Claude never marks its own document Approved. Claude prepares; the Founder approves.
- **R13.2** A document may be approved only when **every** checklist item (§15) has a written pass. Partial approval is not a state.
- **R13.3** Approval is per-document. Approving the Architecture Plan approved the *roadmap*; each document still earns its own approval.
- **R13.4** Gate approval (Gate 0–3) is the Founder confirming that every document in a phase is individually Approved. A gate is not a separate sign-off on unseen work.

## 14. Review workflow

Review is how the Founder spends the least time to make the best decision. Claude's job is to make review fast and honest.

**When Claude submits a document, it always includes a review packet:**

1. **Plain-language summary** — what the document decides, in language a non-specialist founder reads in two minutes.
2. **Decision points** — the specific choices that need a founder call, each with options and Claude's recommendation and reasoning.
3. **Trade-offs and risks** — what each choice gives up, and any risk it adds (cross-referenced to L4).
4. **Open questions** — anything Claude could not resolve and why.
5. **Self-check result** — Claude's own pass over the §15 checklist, so the Founder verifies rather than starts cold.

**Rules.**

- **R14.1** No document is submitted without a review packet. A raw document with no summary wastes the scarcest resource in the project: founder attention.
- **R14.2** Claude presents recommendations, not just options — but always with the reasoning, so the Founder can overrule with full context.
- **R14.3** Claude surfaces its own doubts. Hiding a weak spot to get an approval is a violation of the AI responsibilities (§39).
- **R14.4** Reviews are specific. "Looks good" is not an approval; "change X because Y" is a valid change request.

> **Why this matters:** The Founder's time is the true budget of this project. A disciplined review packet is how we spend ~9–10 total review hours across the whole architecture phase instead of ten times that.

## 15. Documentation Review Checklist

Every document — numbered or living — must pass this checklist before approval. At approval time, each item gets a **written one-line answer**, not a silent tick (this defeats checklist theater). The six mandatory questions come from the Architecture Plan; D0 adds four practical checks.

| # | Checklist question | Passes when… |
|---|---|---|
| C1 | **Is the decision clear?** | A reader can state what was decided without guessing. |
| C2 | **Is unnecessary complexity removed?** | Nothing in the document fails to serve a decision or the reader's understanding. |
| C3 | **Does it align with the Product Brief?** | Every decision traces to a Brief need or an L1 principle (P6). |
| C4 | **Are trade-offs documented?** | Every significant decision names what it gives up (§37). |
| C5 | **Can a new developer understand it?** | A competent newcomer could act correctly from this document alone. |
| C6 | **Is the future migration path documented?** | Where relevant, how to change or replace this later is stated (supports the modular-platform principle). |
| C7 | **Is every claim evidenced or labeled an assumption?** | No unsupported performance/cost/quality claims (§35, §36). |
| C8 | **Are all cross-references valid?** | Every link resolves; every referenced fact lives in one canonical place (§22). |
| C9 | **Is the document self-consistent and complete?** | No contradictions; no placeholders, TODOs, or "later" (§41). |
| C10 | **Is status, version, and changelog correct?** | Header/footer accurately reflect reality (§6, §11, §12). |

**Rule.** If any item fails, the document returns to Draft. There is no "approved with exceptions."

> **Why this matters:** One checklist applied to every document makes quality repeatable and review objective. The same ten questions interrogate D1 and L4 alike.

## 16. ADR rules

An **Architecture Decision Record** captures a single significant, hard-to-reverse decision. ADRs are the project's most important long-term memory.

**Write an ADR when a decision is any of:**

- **Hard to reverse** (choosing a database, an auth model, an API convention).
- **Cross-cutting** (affects multiple documents or subsystems).
- **Contested** (reasonable options existed and the choice was non-obvious).
- **Externally coupling** (commits us to a vendor, a free tier, or a standard).

**Use a Decision Log entry instead (not an ADR) when** the decision is easily reversible, local in scope, and uncontested (naming a button, choosing a minor library, ordering a section). See §18 for the boundary.

**Rules.**

- **R16.1** One decision per ADR. If you are tempted to write "and also," start a second ADR.
- **R16.2** ADRs are immutable once Accepted. To change a decision, write a *new* ADR that supersedes the old one; mark the old one `Superseded by ADR-XXXX`. Never edit an accepted ADR's decision.
- **R16.3** Every ADR states the options considered, including the one chosen, and why the alternatives lost. An ADR with one option is not a decision record.
- **R16.4** Every ADR names its consequences: what becomes easier, what becomes harder, and the exit path if we must reverse it later (required by the modular-platform principle).
- **R16.5** Each new ADR is logged in L2 with a pointer, so the Decision Log remains the complete chronological index.

**ADR status values:** `Proposed` → `Accepted` → (`Superseded` | `Deprecated`). `Rejected` is also valid for options we considered and formally declined.

## 17. ADR template

The canonical copy lives at `docs/templates/adr-template.md`. A fully worked instance appears in §44.

```markdown
# ADR-{NNNN} — {Decision title in imperative, e.g. "Use Postgres for primary data"}

| Field | Value |
|---|---|
| **ADR ID** | ADR-{NNNN} |
| **Status** | {Proposed / Accepted / Rejected / Superseded / Deprecated} |
| **Deciders** | Founder, Claude |
| **Date** | {YYYY-MM-DD} |
| **Supersedes** | {ADR-XXXX or None} |
| **Superseded by** | {ADR-XXXX or None} |
| **Related** | {links to documents/ADRs, or None} |

## Context

{The forces at play: the problem, the constraints (Brief §, L1 principles), and why a
decision is needed now. State the reversibility and blast radius of this decision.}

## Decision

{The choice, stated in one or two clear sentences. Active voice: "We will …".}

## Options considered

### Option A — {name} {(chosen) or (rejected)}
- **Summary:** {what it is}
- **Pros:** {bullet list}
- **Cons:** {bullet list}
- **Free-tier / cost note:** {relevant under the $0 constraint, or N/A}
- **India latency note:** {if relevant, or N/A}

### Option B — {name} {(chosen) or (rejected)}
{same structure}

### Option C — {name} {optional}
{same structure}

## Rationale

{Why the chosen option wins given our constraints and principles. Reference the specific
Brief needs and L1 principles it satisfies.}

## Consequences

- **Positive:** {what gets easier}
- **Negative / accepted trade-offs:** {what gets harder — mandatory, never "none"}
- **Exit path:** {how we would replace this if the option fails us — required}

## Evidence

{Measurements, spike findings, provider docs, or explicitly labeled assumptions that
support this decision. Link sources. If none, state "Assumption:" and the reasoning.}

---
- **Logged in L2:** {link to Decision Log entry}
- **Risks raised in L4:** {links, or None}
```

## 18. Decision Log rules (L2)

The **Decision Log** (`docs/living/L2-decision-log.md`) is the single chronological index of *every* meaningful decision — both ADR-worthy ones (as pointers) and smaller ones (in full). It is the project's historical memory.

**Every entry contains:** Date · Decision · Reason · Alternatives considered · Impact · Status. (These six fields are mandated by the Architecture Plan.)

**The ADR-vs-log-entry threshold test:** *"Might we ask 'why did we do this?' in six months, and would getting it wrong be expensive?"* If **yes and hard to reverse** → ADR (and a log pointer). If **yes but easily reversible** → full log entry. If **no** → do not record it.

**Rules.**

- **R18.1** Log an entry at the moment a decision is made, not in a later cleanup pass — memory decays fast.
- **R18.2** Entries are append-only and dated ISO 8601. To reverse a decision, add a new entry that supersedes the old, and update the old entry's Status to `Superseded` with a pointer.
- **R18.3** ADR-worthy decisions appear in L2 as a one-line pointer to the ADR, keeping L2 the complete index without duplicating content (P5).
- **R18.4** `Status` is one of: `Active`, `Superseded`, `Reversed`, `Deprecated`.

A worked entry appears in §46.

## 19. Technical Debt rules (L3)

The **Technical Debt Register** (`docs/living/L3-technical-debt.md`) records every deliberate shortcut, so that "temporary" never silently becomes "permanent."

**Every entry contains:** Description · Reason · Risk · Priority · Planned resolution (plus ID, date raised, and status).

**Rules.**

- **R19.1** Register a debt item **at the moment the shortcut is taken**, in the same session. An unrecorded shortcut is the failure mode this register exists to prevent.
- **R19.2** During the build phase, taking a shortcut without an L3 entry is a Definition-of-Done violation for that work (enforced via D12).
- **R19.3** Priority is `High` / `Medium` / `Low`, scored by risk × likelihood of causing harm before resolution. Priorities are re-scored at every build milestone.
- **R19.4** Debt is legitimate and often wise; this register is not a wall of shame but a backlog. Some debt is scheduled for paydown, some is consciously accepted long-term (marked `Accepted`).
- **R19.5** `Status` is one of: `Open`, `Scheduled`, `Resolved`, `Accepted`.

A worked entry appears in §47.

## 20. Risk Register rules (L4)

The **Risk Register** (`docs/living/L4-risk-register.md`) is the single living view of everything that could hurt EditFree, across six mandatory categories: **technical, product, cloud cost, security, AI provider, privacy**.

**Every entry contains:** Probability · Impact · Mitigation strategy · Owner (plus ID, category, date raised, and status).

**Rules.**

- **R20.1** Probability and Impact are each `High` / `Medium` / `Low` — coarse on purpose; false precision helps no one.
- **R20.2** Every risk has a named **Owner** (Founder or Claude) at creation, or it does not merge. Ownerless risks are invisible in practice.
- **R20.3** L4 carries a **Top 5 risks** summary at the top, re-ranked at every gate and milestone; this is the part that actually gets read.
- **R20.4** Risks identified in any document (D1–D17) are promoted into L4 rather than living only in that document (P5) — the source document links to the L4 entry.
- **R20.5** `Status` is one of: `Open`, `Mitigating`, `Accepted`, `Closed`.

A worked entry appears in §48.

## 21. Change management rules

How an **approved** document changes. (Drafts change freely.)

```mermaid
flowchart TD
    A[Change needed in an approved doc] --> B{Does it change a decision or conclusion?}
    B -->|No: typo, clarity, link| C[PATCH bump · Claude edits · changelog entry · self-approved]
    B -->|Yes: adds without reversing| D[MINOR bump · status In revision · review changed sections · founder approval]
    B -->|Yes: reverses a decision| E[MAJOR bump · status In revision · new/superseding ADR · full re-review · founder approval]
    C --> F[Update changelog & Last updated]
    D --> F
    E --> F
    F --> G[Status back to Approved]
```

**Rules.**

- **R21.1** The size of the change determines the process (see diagram). When in doubt, treat it as the larger change.
- **R21.2** Reversing a decision recorded in an ADR requires a **new** superseding ADR, never an edit to the original (R16.2).
- **R21.3** Every post-approval change adds a changelog entry and updates `Last updated`. No silent edits.
- **R21.4** Amending D0 itself follows these same rules and additionally requires the Founder to confirm the change does not contradict the Product Brief or L1.

## 22. Cross-document reference rules

References weave the documents into one navigable system and enforce the single-source-of-truth principle (P5).

**Rules.**

- **R22.1** **Link, don't copy.** A fact lives in one canonical document; every other mention links to it. If provider quotas live in D2, D3 links to D2 rather than restating the numbers.
- **R22.2** Use **relative Markdown links** within `docs/` (e.g. `[D2 §4](D2-tech-stack.md#4-...)`) so links survive folder moves and work on GitHub.
- **R22.3** Reference **sections by their heading anchor**, and where a decision is at stake, by the ADR ID — stable identifiers that survive edits.
- **R22.4** When document A depends on document B, A lists B in its `Upstream` header field and B lists A in `Downstream` (§9). The dependency web is thus walkable in both directions.
- **R22.5** Use the `[[wikilink]]` shorthand only inside memory files, not in `docs/`; project documents use real relative links so GitHub rendering works.

## 23. Writing standards

We write like the best engineering orgs: plainly, precisely, and for a busy reader.

| Rule | Guidance |
|---|---|
| **W1 — Active voice** | "We chose Postgres," not "Postgres was chosen." Name the actor. |
| **W2 — Lead with the conclusion** | State the decision first, then support it. The reader should get the answer in the first paragraph. |
| **W3 — Short sentences** | One idea per sentence. If a sentence needs two commas to breathe, split it. |
| **W4 — Define before use** | The first appearance of any technical term gets a one-line plain-language definition (Brief calls for teaching the non-technical founder). |
| **W5 — Concrete over abstract** | Prefer numbers, examples, and specifics to adjectives. "Loads in under 2s on 4G," not "loads fast." |
| **W6 — No filler** | Cut "it should be noted that," "in order to," "basically." Every word earns its place (P1). |
| **W7 — Consistent voice** | Documents address the reader as "we" (the team) and the future maintainer as "you." |
| **W8 — Honest hedging** | Distinguish fact, estimate, and assumption explicitly (§35–36). Never present a guess as a measurement. |

> **Why this matters:** The founder is learning while building. Prose that defines its terms and leads with conclusions teaches as it informs, and respects the reader's time.

## 24. Diagram standards

Diagrams are first-class content, not decoration. EditFree standardizes on **Mermaid** so diagrams live in version control as text, diff cleanly, and render on GitHub.

**Rules.**

- **D-1** Use Mermaid for all architecture, flow, sequence, state, and ER diagrams. Reserve raster images for screenshots and external figures (§28).
- **D-2** Every diagram has a caption stating what it shows and, if useful, what it deliberately omits.
- **D-3** Diagrams supplement prose; they never replace it. A reader who cannot see images must still understand the decision from the text.
- **D-4** Keep each diagram to one idea. A diagram with more than ~10 nodes is usually two diagrams.
- **D-5** Use consistent shapes: rectangles for components/services, cylinders for data stores, arrows for data/control flow, and labeled arrows for protocols or triggers.
- **D-6** Diagram source is the Mermaid block itself; when a diagram is complex enough to live as a separate file, store it under `docs/assets/diagrams/` per D17.

## 25. Markdown standards

Consistent Markdown keeps documents clean on GitHub and in any editor.

| Rule | Guidance |
|---|---|
| **M1 — One H1** | Exactly one `#` per document: the title. Sections use `##`, subsections `###`, no deeper than `####`. |
| **M2 — Sentence-case headings** | "Approval workflow," not "Approval Workflow" or "APPROVAL WORKFLOW." |
| **M3 — Blank line before lists and headings** | Required for correct rendering (CommonMark). |
| **M4 — Reference-friendly headings** | Headings are stable and unique so anchor links (§22) don't break. |
| **M5 — Callouts via blockquote** | Use `> **Why this matters:**`, `> **Warning:**`, `> **Note:**` blockquotes for emphasis (see §callout conventions below). |
| **M6 — No trailing whitespace, UTF-8, LF line endings** | Keeps diffs clean across machines. |
| **M7 — Fenced code blocks always tagged** | Every code block declares its language (§27). |

**Callout conventions (M5).** Three callout types, all rendered as blockquotes for GitHub compatibility:

> **Why this matters:** explains the rationale behind a rule or decision.

> **Warning:** flags a trap, risk, or irreversible action.

> **Note:** adds a useful but non-critical aside.

## 26. Table standards

Tables are for comparison and structured facts, not for prose.

**Rules.**

- **T1** Use a table when the reader will compare items across the same attributes (options, statuses, risks). Use prose for narrative reasoning.
- **T2** Every table has a header row. Keep columns to what fits a laptop screen — more than ~5 columns usually means the data wants a different shape.
- **T3** Cells are short: a phrase, a number, a status word. Anything needing a full paragraph belongs in prose below the table, referenced from the cell.
- **T4** Align comparable tables across documents (e.g. all risk tables share the L4 columns) so readers learn one shape.

## 27. Code block standards

Code and config appearing in documents must be correct, minimal, and clearly framed — even though D0 governs docs, not the codebase.

**Rules.**

- **CB1** Every fenced block declares a language (` ```json `, ` ```mermaid `, ` ```bash `). Untagged blocks are a Markdown violation (M7).
- **CB2** Code in documents is **illustrative**, not the source of truth; the repository is. Documents show the *shape* of an interface or config, not its full implementation.
- **CB3** Keep snippets minimal — the few lines that make the point, with `…` for elided parts.
- **CB4** Snippets must be accurate at time of writing. A wrong example is worse than none; if it can drift, note the canonical source (CB2).
- **CB5** Never place secrets, keys, or real credentials in a code block, even as an example. Use obvious placeholders like `<API_KEY>` (see §32).

## 28. Images and figures rules

Some content (screenshots, external reference diagrams, benchmark output) needs raster images.

**Rules.**

- **IF1** Prefer Mermaid text diagrams (§24) over images wherever the content is a diagram. Images are for what cannot be expressed as text.
- **IF2** Store images under `docs/assets/` per D17, with descriptive filenames (`competitor-canva-load-trace.png`, not `img1.png`).
- **IF3** Every image has descriptive alt text and a caption; the surrounding prose must convey the same point for readers who cannot load the image (accessibility, mirroring D13's a11y stance).
- **IF4** Track each image's source and license in the D17 asset inventory. No un-provenanced images.
- **IF5** Optimize images to respect repository size; large raw captures are cropped and compressed before committing.

## 29. Naming rules

Consistent names prevent a class of confusion that compounds over time.

**Rules.**

- **N1** **Product name:** "EditFree" — one word, capital E, capital F. Never "Editfree," "Edit Free," or the old "AeroEdit" (except in historical changelog entries, §12).
- **N2** **Document IDs:** `D0`–`D17`, `L1`–`L4`, `ADR-NNNN`, cited exactly (§8).
- **N3** **Subsystem names** are defined once in D1 and used verbatim everywhere after (e.g. "AI Processing Pipeline," "Auth & Limits"). No synonyms.
- **N4** **Environments** are named `local`, `preview`, `production` (fixed by D11); no ad-hoc names like "staging2."
- **N5** New proper nouns (a subsystem, an environment, a major component) are introduced in exactly one document and added to the terminology list (§30).

## 30. Terminology rules

A shared vocabulary is maintained so the same word always means the same thing. The canonical glossary lives in **D1** (the system overview, which names the components); D0 seeds it with the governance terms below and sets the rules for growing it.

**Rules.**

- **TM1** Define a term on first use in a document (W4), and if it is project-wide, add it to the D1 glossary.
- **TM2** One concept, one term. Do not alternate between "worker," "job runner," and "processor" for the same thing.
- **TM3** When a term is ambiguous industry-wide (e.g. "edit"), the document states which meaning it uses.

**Governance glossary (seed).**

| Term | Definition |
|---|---|
| **ADR** | Architecture Decision Record — a one-decision, immutable record of a significant choice (§16). |
| **Living document** | A document that is maintained indefinitely (L1–L4), never "finished." |
| **Gate** | A checkpoint where every document in a phase is Approved, unlocking the next phase. |
| **Spike** | A disposable half-day experiment that produces a finding, not product code (Architecture Plan §8). |
| **Review packet** | The summary + decision points + trade-offs Claude submits with every document (§14). |
| **Canonical source** | The single document where a given fact officially lives (P5, §22). |

## 31. Performance documentation rules

Performance is EditFree's core promise ("fastest & lightest"), so how we *write about* performance is governed tightly.

**Rules.**

- **PD1** Every performance claim carries a **number, a unit, and a condition**: "≤ 2.0 s time-to-interactive on the reference low-end Android over throttled 4G." Never a bare "fast."
- **PD2** Every performance number cites its **source**: a measurement (with device/network), a spike, or a labeled assumption (§35).
- **PD3** Performance targets are defined canonically in **D5** (the performance budget); other documents link to D5 rather than restating numbers (P5).
- **PD4** State the **reference device and network** for any measurement; a number without its conditions is not evidence.
- **PD5** Distinguish **target** (what we commit to), **measured** (what we observed), and **estimate** (what we expect) explicitly in wording.

## 32. Security documentation rules

Security documentation must be honest about what is and isn't protected, without ever leaking the keys to the kingdom.

**Rules.**

- **SD1** **Never** write a real secret, key, token, password, or credential into any document. Use placeholders (`<API_KEY>`, `<DB_URL>`).
- **SD2** Security decisions are documented with their **threat** and **residual risk**: what this defends against, and what it explicitly does not (feeds L4).
- **SD3** The canonical security posture lives in **D9**; other documents link to it. Security-relevant risks are promoted to L4 (§20).
- **SD4** Content-safety and abuse limitations are stated **honestly** as partial mitigations where that is the truth (the Brief accepts an honest-minimum posture on $0).
- **SD5** Do not document exploit recipes. Describe defenses and threat categories, not step-by-step attacks.

## 33. AI documentation rules

EditFree is both *built with* AI (Claude) and *powered by* AI (the cutout models). Both are documented with discipline.

**Rules.**

- **AD1** **AI as a service in the product:** provider choices are ADRs (§16); every AI provider sits behind the replaceable abstraction defined in D3; provider data-retention terms are documented against the privacy promise (D4).
- **AD2** **AI as a build tool:** reusable prompts are engineering assets, versioned in **D14** with the mandated fields (Purpose · Inputs · Expected output · Limitations · Best practices).
- **AD3** **AI quality is evidence, not opinion:** claims about cutout quality cite the benchmark suite (D3/D16), not impressions (§35).
- **AD4** **AI limitations are stated:** every prompt and every AI-dependent decision names where human or test verification is required (mirrors §36; nothing from an AI is trusted unverified for high-stakes work).
- **AD5** **Attribution:** where AI-generated output materially shapes a decision, the document says so, so future readers can weigh it.

## 34. Research documentation rules

Research documents (notably D15 Competitor Research, and spike findings) follow extra rules because their value is entirely in their credibility.

**Rules.**

- **RD1** Every research finding is **dated** and **sourced** — competitor facts, pricing, and measurements decay and must be traceable and refreshable.
- **RD2** Separate **observation** from **interpretation**: first what was seen/measured, then what we conclude from it.
- **RD3** Measurements state their **method and conditions** (device, network, date, tool) so they can be reproduced (§35, PD4).
- **RD4** Note the **limits of the research**: what could not be measured (e.g. paywalled features) and how that bounds the conclusion.
- **RD5** Research that informs a decision links forward to the ADR or Decision Log entry it supports.

## 35. Evidence requirements

This section defines what counts as evidence, invoked across §31–34.

**Acceptable evidence, strongest first:**

1. **Direct measurement** — a number we produced, with device, network, date, and tool stated.
2. **Spike finding** — a documented result from a disposable experiment (Architecture Plan §8), linked.
3. **Authoritative source** — a provider's official documentation or pricing page, linked and dated.
4. **Labeled assumption** — a reasoned expectation, explicitly marked `Assumption:` with the reasoning and how we'd validate it (§36).

**Rules.**

- **E1** Every performance, cost, quality, or competitor claim rests on one of the four above. Nothing rests on unsourced assertion.
- **E2** The evidence tier is visible to the reader: a measurement and an assumption must not read the same.
- **E3** Assumptions are the weakest evidence and must be validated before an irreversible decision depends on them (E-driven decisions get a spike where feasible).
- **E4** When evidence is unavailable, we say so plainly and mark the decision as provisional in L2.

## 36. Assumption rules

Assumptions are legitimate and unavoidable; hiding them is not.

**Rules.**

- **A1** Every assumption is **explicitly labeled** `Assumption:` — never blended into prose as if it were fact.
- **A2** Each assumption states **why we believe it** and **how we would confirm or refute it**.
- **A3** Assumptions that underpin significant decisions are **logged in L2** and, if risky, raised in **L4**.
- **A4** When an assumption is later validated or invalidated, the originating document is updated (PATCH/MINOR per §21) and the L2 entry's status changes.
- **A5** Prefer converting a load-bearing assumption into evidence (a spike) before committing to a hard-to-reverse decision (E3).

## 37. Trade-off documentation rules

Per principle P4, a decision without a stated trade-off is treated as not yet understood.

**Rules.**

- **TO1** Every significant decision explicitly names **what it gives up** — the "Negative / accepted trade-offs" line in an ADR is never "none."
- **TO2** Trade-offs are stated in terms of **our** priorities: cost, speed, simplicity, privacy, maintainability, time-to-ship.
- **TO3** When a decision trades against a core Brief promise (speed, privacy, $0), that tension is called out prominently and, if material, raised in L4.
- **TO4** Rejected options' advantages are recorded (they are the trade-offs of the chosen path), so a future reader knows what we knowingly forwent.
- **TO5** "We accept X in exchange for Y" is the canonical phrasing; make the exchange explicit.

## 38. Founder responsibilities

The Founder is the decision-maker, reviewer, and owner of product intent.

| Responsibility | What it means |
|---|---|
| **Approve documents** | Only the Founder moves a document to Approved, via the checklist (§15). |
| **Make product calls** | Resolve the decision points Claude surfaces; the Founder owns intent and priorities. |
| **Guard scope** | Hold the line against scope creep; every feature must justify its complexity (L1). |
| **Own assigned risks** | Be the named Owner on the L4 risks that are product/business calls. |
| **Set direction, not syntax** | Decide *what* and *why*; delegate *how* to Claude, while learning through the explanations. |
| **Overrule with context** | The Founder may overrule any recommendation; Claude ensures the context for doing so is present. |

## 39. AI responsibilities

Claude is the drafter, researcher, implementer, and honest advisor.

| Responsibility | What it means |
|---|---|
| **Draft everything to production quality** | No outlines-as-deliverables; every document arrives complete and self-checked (§41). |
| **Make review easy** | Always supply the review packet (§14): summary, decision points, trade-offs, self-check. |
| **Recommend and reason** | Give a clear recommendation *with* its reasoning, never a bare menu of options (R14.2). |
| **Surface doubts honestly** | Volunteer weaknesses, risks, and uncertainties; never hide a soft spot to win approval (R14.3). |
| **Enforce the standards** | Apply D0 to its own output and flag when the Founder's request would violate it. |
| **Maintain the living record** | Keep L2–L4 current as decisions, shortcuts, and risks arise — in the moment, not later. |
| **Never self-approve** | Prepare for approval; never grant it (R13.1). |
| **Teach while building** | Explain technical concepts in plain language, matching the Founder's ship-first learning style. |

## 40. Approval criteria

A document is approvable when **all** of the following hold. These are the objective bar for §13.

1. **Complete** — every required section is fully written; no placeholders, TODOs, or "later" (§41).
2. **Checklist-clean** — all ten Documentation Review Checklist items (§15) pass with written answers.
3. **Traceable** — every decision links to a Brief need or L1 principle (P6).
4. **Evidenced** — every claim meets §35; assumptions are labeled (§36).
5. **Trade-off-honest** — every significant decision states what it gives up (§37).
6. **Consistent** — no contradiction with any existing Approved document; conflicts are resolved before approval.
7. **Well-formed** — header, footer, status, version, and changelog are correct (§9–12).
8. **Reviewed** — the Founder has read it with the review packet and run the checklist (§14).

> **Warning:** There is no "approved with exceptions" and no partial approval. If any criterion fails, the document returns to Draft.

## 41. Definition of Done for documentation

A document is **Done** when it is Approved *and* meets this concrete bar. This is the anti-placeholder guarantee.

- [ ] Every section required by the Architecture Plan (and by any brief for that document) is present and fully written.
- [ ] Zero placeholders: no `TODO`, no `TBD`, no "will be added later," no empty sections.
- [ ] Every template inside the document is complete and usable as-is.
- [ ] Every checklist inside the document is complete.
- [ ] Every workflow is described end to end.
- [ ] Every rule has a short explanation of why it exists.
- [ ] Every claim is evidenced or labeled an assumption (§35–36).
- [ ] Every significant decision states its trade-off (§37).
- [ ] All cross-references resolve; all links work (§22).
- [ ] Header/footer/status/version/changelog are correct and current (§9–12).
- [ ] The document passes the Documentation Review Checklist (§15) with written answers.
- [ ] The Founder has approved it and the approval record is signed (§10).

> **Why this matters:** "Done" defined loosely is how half-finished documents leak into the foundation. This checklist is the objective, per-document contract that prevents it.

## 42. Common mistakes to avoid

Learn these once; avoid them forever. Each is a real failure mode for documentation-led projects.

| Mistake | Why it's harmful | Do instead |
|---|---|---|
| **Describing instead of deciding** | Reader learns what exists but not what to do | Lead with the decision and its reason (P2) |
| **Copying a fact into two docs** | The copies drift; truth becomes ambiguous | Link to the one canonical source (P5, §22) |
| **Unsourced "it's faster/cheaper"** | Unfalsifiable claims erode trust | Number + unit + condition + source (§31, §35) |
| **Trade-off = "none"** | Signals the decision isn't understood | Name what you gave up (§37) |
| **Placeholder deliverables** | Blocks downstream work; hides gaps | Finish it or don't submit it (§41) |
| **Editing an accepted ADR's decision** | Destroys the historical record | Write a superseding ADR (R16.2) |
| **Silent post-approval edits** | Readers trust stale content | Bump version, add changelog entry (§21) |
| **Checklist theater (ticking without thinking)** | Approval becomes meaningless | Write a one-line answer per item (§15) |
| **Over-processing a small decision** | Wastes the two-person team's time | Use the threshold test; a log line may suffice (§18) |
| **Vocabulary drift** | Same thing, three names, endless confusion | One concept, one term (§30) |
| **Encoding status in filenames** | `final-v2-really.md` chaos | Status/version live inside the doc (§8, §11) |
| **Hiding uncertainty to get approval** | Corrupts the founder's decision | Surface doubts in the review packet (§39) |

## 43. Templates section

The canonical copies of all templates live in `docs/templates/`. They are reproduced here so D0 is self-contained. When a template and its canonical file ever differ, the canonical file wins and D0 is corrected (PATCH).

### 43.1 Document template (`templates/document-template.md`)

```markdown
# {ID} — {Title}

> {One-sentence statement of what this document governs or decides.}

| Field | Value |
|---|---|
| **Document ID** | {ID} |
| **Title** | {Title} |
| **Type** | {Governance / Foundation / Contract / Execution / Living} |
| **Status** | Draft |
| **Version** | 0.1.0 |
| **Phase** | {0 / 1 / 2 / 3 / Living} |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | {links or None} |
| **Downstream** | {links or None} |
| **Last updated** | {YYYY-MM-DD} |

## Table of contents
{for documents with more than ~3 sections}

## 1. {First section}
…

---

## Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 0.1.0 | Draft | — | {YYYY-MM-DD} | Initial draft |

## Changelog

- **v0.1.0 ({YYYY-MM-DD})** — Initial draft.
```

### 43.2 ADR template

Reproduced in full in §17; canonical copy at `templates/adr-template.md`.

### 43.3 Decision Log entry template (`templates/decision-log-entry.md`)

```markdown
### DL-{NNN} — {Short decision title}
- **Date:** {YYYY-MM-DD}
- **Decision:** {what we decided, one or two sentences}
- **Reason:** {why}
- **Alternatives considered:** {options we did not take}
- **Impact:** {what this affects}
- **Status:** {Active / Superseded / Reversed / Deprecated}
- **Ref:** {link to ADR or document, or None}
```

### 43.4 Technical Debt entry template (`templates/tech-debt-entry.md`)

```markdown
### TD-{NNN} — {Short title of the shortcut}
- **Date raised:** {YYYY-MM-DD}
- **Description:** {what shortcut we took}
- **Reason:** {why it was the right call at the time}
- **Risk:** {what could go wrong if it stays}
- **Priority:** {High / Medium / Low}
- **Planned resolution:** {how and roughly when we'd fix it}
- **Owner:** {Founder / Claude}
- **Status:** {Open / Scheduled / Resolved / Accepted}
```

### 43.5 Risk entry template (`templates/risk-entry.md`)

```markdown
### R-{NNN} — {Short risk title}
- **Category:** {Technical / Product / Cloud cost / Security / AI provider / Privacy}
- **Date raised:** {YYYY-MM-DD}
- **Description:** {what could hurt us}
- **Probability:** {High / Medium / Low}
- **Impact:** {High / Medium / Low}
- **Mitigation strategy:** {what we do to reduce probability or impact}
- **Owner:** {Founder / Claude}
- **Status:** {Open / Mitigating / Accepted / Closed}
```

## 44. Example: completed ADR

> **Note:** This is an illustrative, fully worked ADR to show the standard. It is a realistic example, not an approved EditFree decision — the real storage ADR will be written in D2.

```markdown
# ADR-0007 — Use an S3-compatible object store for temporary image storage

| Field | Value |
|---|---|
| **ADR ID** | ADR-0007 |
| **Status** | Accepted |
| **Deciders** | Founder, Claude |
| **Date** | 2026-07-19 |
| **Supersedes** | None |
| **Superseded by** | None |
| **Related** | D1 §Storage, D4 (data lifecycle) |

## Context

EditFree processes user images in the cloud and, per the Product Brief privacy promise,
deletes anonymous uploads within hours and keeps signed-in users' last ~5 projects for 7
days. We need temporary blob storage that (a) has a usable free tier under our $0 constraint,
(b) supports automatic expiry so deletion is mechanical, not manual, and (c) is reachable
with low latency from India. This is a moderately hard-to-reverse decision: storage APIs
differ, so switching later touches the upload and worker paths — but an S3-compatible
choice limits that blast radius.

## Decision

We will use an S3-compatible object store (accessed through the standard S3 API) for all
temporary image storage, with lifecycle expiry rules enforcing our deletion windows.

## Options considered

### Option A — S3-compatible object store (chosen)
- **Summary:** Any provider speaking the S3 API; start on a free tier, swap providers later without code change.
- **Pros:** Ubiquitous API → high replaceability; built-in lifecycle/expiry rules; broad free-tier availability.
- **Cons:** Free-tier egress limits require monitoring; not the absolute lowest latency option.
- **Free-tier / cost note:** Several providers offer free storage + egress sufficient for early usage; egress is the variable to watch.
- **India latency note:** Acceptable with a provider edge or CDN in/near the region; validated by spike 2.

### Option B — Database BLOB storage
- **Summary:** Store images as binary rows in the primary database.
- **Pros:** One fewer system; transactional with metadata.
- **Cons:** Databases are costly and slow for large blobs; free DB tiers are tiny; poor fit for image sizes.
- **Free-tier / cost note:** Would exhaust free DB storage almost immediately.
- **India latency note:** N/A — ruled out on cost/fit.

### Option C — Provider-proprietary storage API
- **Summary:** Use a host's non-standard storage service.
- **Pros:** Possible tight integration and generous single-vendor free tier.
- **Cons:** Proprietary API → low replaceability, violates the modular-platform principle; hard exit.
- **Free-tier / cost note:** Attractive short-term, risky long-term (lock-in).
- **India latency note:** Varies by vendor.

## Rationale

Option A best satisfies the modular-platform principle (L1: replaceable subsystems): the S3
API is a de-facto standard, so the storage provider becomes swappable, directly serving our
$0 survival strategy of hopping between free tiers. It supports mechanical deletion via
lifecycle rules, which is what makes the Brief's privacy promise *true* rather than
aspirational. Option B fails on cost and fit; Option C fails on lock-in.

## Consequences

- **Positive:** Provider is replaceable with minimal code change; deletion is automated; skills transfer across providers.
- **Negative / accepted trade-offs:** We accept ongoing egress monitoring and slightly-above-minimum latency in exchange for replaceability and automated privacy compliance.
- **Exit path:** Because we depend only on the S3 API, migrating providers means re-pointing configuration and copying live objects — no application rewrite.

## Evidence

- Spike 2 (India latency) measured acceptable round-trip to a candidate S3-compatible edge — see spike finding link.
- Provider free-tier limits taken from official pricing pages (dated), tabulated in D2.
- Assumption: early-stage egress stays within free limits given the 5/20 daily caps; to be monitored via D10 cost telemetry.

---
- **Logged in L2:** DL-014 (storage approach)
- **Risks raised in L4:** R-006 (free-tier egress exhaustion)
```

## 45. Example: review

> **Note:** An illustrative review of the ADR in §44, showing what a founder review and its checklist answers look like in practice.

**Review packet submitted by Claude (summary):**
"This ADR chooses S3-compatible storage for temporary images. The key reason is replaceability — we won't be locked to one provider, which matters because we survive on free tiers and may need to switch. It makes our 'delete within hours' promise automatic via expiry rules. Decision point for you: approve the S3-compatible direction (my recommendation), or prioritize a single vendor's larger free tier at the cost of lock-in. Trade-off: we accept egress monitoring for freedom to switch. One assumption to watch: egress staying within free limits."

**Founder checklist answers at approval:**

| # | Item | Written answer |
|---|---|---|
| C1 | Decision clear? | Yes — S3-compatible object store with expiry rules. |
| C2 | Complexity removed? | Yes — rejects DB-blob and proprietary options with reasons. |
| C3 | Aligns with Brief? | Yes — serves privacy promise (§10) and $0 constraint (§8). |
| C4 | Trade-offs documented? | Yes — egress monitoring, latency, accepted for replaceability. |
| C5 | New dev could act? | Yes — exit path and API standard are explicit. |
| C6 | Migration path? | Yes — re-point config, copy objects, no rewrite. |
| C7 | Claims evidenced? | Mostly — latency from spike 2; egress is a labeled assumption to monitor. |
| C8 | References valid? | Yes — D1, D4, L2 DL-014, L4 R-006 all resolve. |
| C9 | Self-consistent/complete? | Yes — no placeholders. |
| C10 | Status/version/changelog? | Yes — Accepted, dated, logged. |

**Founder decision:** Approved. "Direction is right. Keep the egress assumption visibly tracked in L4 until we have real numbers."

## 46. Example: Decision Log entry

> **Note:** A real EditFree decision from this project's history, shown in the L2 format.

```markdown
### DL-003 — No watermark on exports; use a post-export share prompt instead
- **Date:** 2026-07-18
- **Decision:** EditFree free exports carry no watermark; growth relies on a post-export
  "Share EditFree" prompt with a referral link.
- **Reason:** Creators are image-conscious; a watermark on a thumbnail is a real cost to
  them. Creator-respect is part of the brand.
- **Alternatives considered:** Watermark until sign-up; watermark until paid; no watermark
  at all (chosen).
- **Impact:** Weaker built-in viral loop → founder community posting and SEO become more
  important; if growth stalls, first experiment is an optional watermark for anonymous users.
- **Status:** Active
- **Ref:** Product Brief §11; L4 R-009 (growth-loop risk)
```

## 47. Example: Technical Debt entry

> **Note:** An illustrative debt entry showing the L3 format and the right level of detail.

```markdown
### TD-002 — Daily edit caps hardcoded in worker config instead of a settings service
- **Date raised:** 2026-07-19
- **Description:** The 5/20 daily AI-edit caps are read from an environment config value in
  the worker, not from a runtime-tunable settings store.
- **Reason:** A full settings service is out of MVP scope; env config ships the cap
  enforcement now and is trivially changeable by redeploy.
- **Risk:** Changing caps requires a redeploy; we cannot A/B or hot-tune caps during a
  free-tier crunch without shipping. Low blast radius but slows reaction time.
- **Priority:** Medium
- **Planned resolution:** Move caps behind a lightweight runtime config read when the
  admin/settings surface is built post-MVP (tracked against D8's "configurable without
  redeploy" goal).
- **Owner:** Claude
- **Status:** Open
```

## 48. Example: Risk entry

> **Note:** A real, top-tier EditFree risk shown in the L4 format.

```markdown
### R-001 — Free-tier AI inference quota exhausted by real usage
- **Category:** Cloud cost / AI provider
- **Date raised:** 2026-07-19
- **Description:** At even modest adoption, the free inference quota of our chosen AI
  provider(s) may be exhausted, breaking the hero feature or forcing spend before revenue.
- **Probability:** Medium
- **Impact:** High
- **Mitigation strategy:** (1) Provider abstraction (D3) enables fast switching between
  free tiers; (2) quota-burn telemetry with early alerts (D10); (3) daily caps (5/20) bound
  worst-case burn; (4) fallback chain degrades gracefully by tightening caps, never quality.
- **Owner:** Founder (cost decisions) with Claude (technical mitigation)
- **Status:** Mitigating
```

---

## Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 0.1.0 | Draft — awaiting founder approval | — | 2026-07-19 | Initial complete draft of D0 submitted for review |

## Changelog

- **v0.1.0 (2026-07-19)** — Initial complete draft of D0, the documentation constitution for EditFree. Defines philosophy, principles, lifecycle, status system, folder/naming/header/footer conventions, versioning, changelog, approval and review workflows, the Documentation Review Checklist, ADR/L2/L3/L4 rules and templates, change management, cross-reference and writing/diagram/markdown/table/code/image standards, domain-specific rules (performance, security, AI, research), evidence/assumption/trade-off rules, founder and AI responsibilities, approval criteria, Definition of Done, common mistakes, a full templates section, and five worked examples. First document written under the approved Architecture Plan v2.0; first use of the new project name **EditFree**.

## Maintenance

D0 is a governance document, amended only via the change-management rules it defines (§21). Any change to D0 requires founder approval and a confirmation that it does not contradict the Product Brief or L1. Reviewed for relevance at every gate.

# D4 — Data Model, Storage & Privacy Architecture

> **Where promises become schemas.** This document turns D1's storage classes and privacy boundaries, D2's Postgres/S3/auth selections, and D3's pipeline contracts into the concrete data design: every entity, every table, every bucket prefix, every TTL clock, every deletion mechanism — and the honest compliance posture that makes "process & delete" a checkable claim instead of a marketing line.

| Field | Value |
|---|---|
| **Document ID** | D4 |
| **Title** | Data Model, Storage & Privacy Architecture |
| **Type** | Foundation (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 1 — Foundation |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [D0 Documentation Standards](D0-documentation-standards.md) · [L1 Engineering Principles](../living/L1-engineering-principles.md) · [D1 System Architecture](D1-system-overview.md) · [D2 Tech Stack & ADRs](D2-tech-stack.md) · [D3 AI Pipeline](D3-ai-pipeline.md) |
| **Downstream** | D6 (resource shapes over these entities) · D8 (identity/counter mechanics on this schema) · D9 (data-at-risk analysis) · D10 (retention of telemetry vs this inventory) · D11 (backup/restore operations) · D16 (lifecycle and deletion tests) · user-facing privacy policy (drafted from §15–§16) |
| **Last updated** | 2026-07-20 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Data philosophy](#3-data-philosophy)
4. [Data classification](#4-data-classification)
5. [Storage architecture overview](#5-storage-architecture-overview)
6. [Persistence principles](#6-persistence-principles)
7. [Object lifecycle overview](#7-object-lifecycle-overview)
8. [Terminology and document conventions](#8-terminology-and-document-conventions)
9. [Entity model (ERD) and table designs](#9-entity-model-erd-and-table-designs)
10. [Object storage layout and key design](#10-object-storage-layout-and-key-design)
11. [Identity data: anonymous-first design](#11-identity-data-anonymous-first-design)
12. [Counters and quota data](#12-counters-and-quota-data)
13. [Deletion machinery: TTLs, sweeps and audits](#13-deletion-machinery-ttls-sweeps-and-audits)
14. [User-triggered deletion and the 7-day window](#14-user-triggered-deletion-and-the-7-day-window)
15. [Data inventory (canonical table)](#15-data-inventory-canonical-table)
16. [Compliance posture: DPDP and GDPR basics](#16-compliance-posture-dpdp-and-gdpr-basics)
17. [Backup, restore and portability](#17-backup-restore-and-portability)
18. [Failure modes and risk updates](#18-failure-modes-and-risk-updates)
19. [Decisions summary and downstream consumption](#19-decisions-summary-and-downstream-consumption)
20. [Approval record](#20-approval-record)
21. [Changelog](#21-changelog)

---

## 1. Purpose

D1 drew the privacy boundaries (§15) and named the storage classes (§12); D2 selected Postgres (ADR-0004), S3-compatible object storage (ADR-0005), and in-house identity (ADR-0008); D3 defined what the pipeline reads and writes (§13's result handling, §16's provider gate). This document is where those commitments become **buildable data design**:

- **The entity model** — every table, column-level intent, ownership lines per module (§9), honoring D1 B2's one-writer rule.
- **The object layout** — bucket prefixes, key schemas, and how TTL clocks attach to bytes (§10).
- **The identity design** — anonymous-first tokens, the account link, and what the upgrade preserves (§11).
- **The counter design** — the quota data that carries the business model (§12), including D3's refund interlock.
- **The deletion machinery** — platform lifecycle rules, our sweeps, and the audits that prove promises true (§13–§14).
- **The inventory and posture** — the canonical what/where/why/how-long table (§15) and an honest DPDP/GDPR-basics stance (§16) sized for an MVP, not an enterprise.

> **Why this matters:** Privacy claims fail in the gap between policy and mechanism (L1 §7 PR2's founding rule). This document closes that gap at the only level that counts — schemas, keys, clocks, and jobs. It is also where the $0 constraint quietly wins or loses: data that is never stored is never paid for, and the deletion clocks below are simultaneously our privacy promise and our storage bill's ceiling (L1 §16 CO4; D1 §18.1).

## 2. Scope

**In scope.** All persistent data EditFree holds: the relational schema across the five owning modules (S2–S7 per D1 B2); object storage layout and lifecycle for all three content classes (D1 §12); identity and counter data design; deletion mechanisms (platform rules + sweep jobs + audits); user-triggered deletion; the canonical data inventory; DPDP/GDPR-basics posture and the honest-limitations wording inputs for the future privacy policy; backup/restore/portability rules that keep ADR-0004/0005's exits real.

**Out of scope.** Wire-level API resource shapes (D6 shapes what §9's entities expose); auth *flows* and abuse defense (D8 owns; §11 gives it the data substrate); telemetry event schemas (D10 owns under D1 B5; §15 inventories what telemetry may retain); security controls around the data (D9: encryption posture, access scoping, threat pass); backup *operations* and runbooks (D11; §17 sets requirements); the user-facing privacy policy text itself (drafted later from §15–§16's inputs — legal wording is a launch-phase deliverable).

**Change discipline.** This document implements D1 §12/§15 and consumes D2/D3 without amendment. Schema changes during build follow L1 §27 BC4 (user data outlives every schema) and §28 MG3 (lossless, rehearsed migrations); post-approval structural changes ride D0 §21.

## 3. Data philosophy

Five stances, extending L1 §7 into data-design commitments — every schema and clock below traces to one of these:

1. **The best record is the one never written.** Data minimization is a *design-time* activity, not a cleanup: every proposed column, object, and event answers "what breaks if we don't store this?" before it exists. Where the answer is "nothing," it is not stored — which is why there is no analytics warehouse, no raw request log with bodies, no "keep it in case" anywhere below. **Why:** L1 §7 PR1; every stored byte is simultaneously privacy surface (D9's data-at-risk), cost (L1 §16), and deletion obligation (§13's machinery must cover it).
2. **Every byte has a clock.** No persistence without a lifecycle: each row and object below declares its deletion trigger at design time — TTL, sweep window, account action, or "operational, reviewed quarterly." An entry in §15's inventory without a clock is a defect, not an option (D1 DF4 made this a flow rule; this document makes it a schema rule). **Why:** unbounded retention is how "process & delete" quietly becomes a lie; clocks make the promise mechanical (L1 §7 PR2).
3. **Content and metadata never share a fate.** Image bytes (the sensitive, heavy, user-owned material) live only in object storage under aggressive clocks; the database holds *references and system state only* — no pixels, no filenames-as-typed, no content-derived fields (D1 §12's system-data class, enforced at schema level: there is no column type below that could hold an image). **Why:** the separation makes the privacy analysis tractable (one store to audit for content), keeps the database tiny (ADR-0004's burn math), and lets each store's exit stay clean (X2).
4. **Identity is a ladder, and data climbs with consent.** The anonymous token holds the minimum to count caps and own a session; the account holds the minimum to log in and keep 7-day history; nothing is collected "for later." Each rung's data is exactly what that rung's features need (Brief §6's ladder, §11's design). **Why:** anonymous-first is a privacy feature *and* the conversion strategy (D15 O-3) — data greed at the door would poison both.
5. **Deletion is proven, not assumed.** Every deletion mechanism below pairs with its audit: platform TTL rules are verified by sweep-time reconciliation; sweeps emit completion metrics (D10); D16 tests create-age-delete cycles. A deletion path without verification is a hope (L1 §29 AP15 applied to erasure). **Why:** D15 §18's field lesson — deletion postures that can't be demonstrated don't get believed, and ours is marketing-load-bearing (O-5).

## 4. Data classification

Every datum EditFree touches falls into exactly one class; classes drive storage placement, clocks, and access rules (the classification is the inventory's backbone, §15):

| Class | Definition | Examples | Store | Clock discipline |
|---|---|---|---|---|
| **C1 — User content** | Bytes the user created or derived from them | Uploaded originals, masks, results, export intermediates (D3 §13) | Object storage only | Aggressive TTL: hours (anonymous) / project window (signed-in) — §7, §13 |
| **C2 — User identity** | Who a person is to us | Anonymous token records, account email, OAuth subject, password hash | Postgres (Auth & Identity tables) | Anonymous: rolling expiry; account: life of account + deletion on request — §11, §14 |
| **C3 — User state** | What a user's work references | Project records (composition state, object references — never pixels) | Postgres + object refs | 7-day rolling window, ~5 projects — §14 |
| **C4 — System operational** | What the system needs to run | Job records (D3 §9's states), counters (§12), chain/cap config | Postgres (owning modules) | Operational retention: short fixed windows per table (§9), reviewed quarterly |
| **C5 — Telemetry** | How the system behaves | D10's events: timings, outcomes, burn ledger — content-free by schema | Vendor sinks + our burn tables | Vendor free-tier windows (weeks); burn ledger: months (business data) — D10 governs, §15 inventories |

**Classification rules.** (1) A datum that could be argued into two classes takes the *stricter* clock (e.g., a job record referencing a C1 object: the record is C4, but its reference dies with the object — no dangling pointers to deleted content). (2) C1 never leaves object storage — no C1 in logs, telemetry, database, or backups of the database (§17's backups therefore contain no user content by construction). (3) New features must classify their data in review *before* build (L1 §30's privacy-clean checklist line gets this table as its rubric). **Why a five-class model:** fine enough that clocks and stores follow mechanically, coarse enough that a two-person team applies it without a privacy officer (L1 §5).

## 5. Storage architecture overview

The two-store topology D1 A7 mandated, with responsibilities now precise:

```mermaid
graph TB
    subgraph PG["PostgreSQL (ADR-0004) — references & state, never content"]
        T1["auth_identities · auth_accounts<br/>(S7 owns — §11)"]
        T2["usage_counters · cap_config<br/>(S6 owns — §12)"]
        T3["jobs (queue + state machine rows)<br/>(S3 owns — D3 §9 substrate)"]
        T4["projects · project_objects<br/>(S5 owns — §14)"]
        T5["lifecycle_audit<br/>(S5 owns — §13's proof trail)"]
    end
    subgraph S3S["Object storage (ADR-0005) — content only, every key clocked"]
        P1["anon/ prefix<br/>TTL: hours-scale platform rule"]
        P2["acct/ prefix<br/>swept by project window (§13)"]
        P3["bench/ prefix<br/>benchmark set (D17-governed, stable)"]
    end
    T3 -->|"object references"| P1
    T3 -->|"object references"| P2
    T4 -->|"object references"| P2
    T5 -.->|"reconciles"| P1
    T5 -.->|"reconciles"| P2
```

*Caption: the complete persistent surface. Five table groups with single owners (D1 B2), three object prefixes with distinct clock regimes. The audit table is the bridge that proves the two stores agree about what should exist.*

**Overview decisions.** *Why prefixes-as-policy-domains (anon/ vs acct/):* platform lifecycle rules attach cleanly at prefix granularity (ADR-0005's TTL capability), making the anonymous-hours promise enforceable by the *storage platform itself* — surviving our own bugs (L1 §7 PR2's strongest form; the sweep then audits rather than performs the baseline deletion). *Why the benchmark prefix lives here at all:* D3 §15's set is operational data with provenance duties (D17), not user content — separated by prefix so no user-content clock ever touches it and no user-content audit ever counts it. *Why one database, five table groups:* B2's ownership without operational sprawl — one backup, one exit path (ADR-0004), five clean seams inside it. **Consumed by:** §9–§14's detailed designs; D9 (access scoping per prefix/table group); D11 (backup targets).

## 6. Persistence principles

The binding rules for anything that writes — cited by review checklists (L1 §30) and enforced in D16's tests:

- **PP1 — Classify before create.** No new table, column, object type, or event ships without a §4 class and a §15 inventory row (with clock). *Enforcement:* review-blocking; the inventory's diff is part of any data-touching PR's packet (D0 §14).
- **PP2 — One writer per surface** (D1 B2, made concrete): auth tables write only via S7; counters only via S6; jobs only via S3; projects/audit only via S5. Cross-module needs are interface calls, never cross-writes. *Enforcement:* module-scoped DB credentials where the host supports them (D9 refines); architecture tests otherwise (D16).
- **PP3 — References may dangle only toward deletion, never toward content.** A row may outlive the object it references (job history referencing a TTL-deleted image is fine — the reference resolves to "content deleted, as promised"); an object must never outlive every reference to it (orphaned content = unclocked content = defect). The sweep's orphan scan (§13) enforces the second half. **Why:** asymmetry follows the promise — metadata outliving content is bookkeeping; content outliving metadata is a leak.
- **PP4 — Schemas are additive in flight** (L1 §27 BC2/BC4): migrations expand-then-contract (L1 §28 MG3); no destructive migration runs without its rehearsal against a copy and its migration test (D16). User-visible data survives every schema version from first real user onward.
- **PP5 — No content-shaped columns.** The schema bans by convention: BLOB/BYTEA for user content, free-text fields fed by user file metadata (original filenames are normalized to system keys at upload — the *typed* name never persists), and any column whose values derive from image pixels. **Why:** §3.3's separation, made unviolable by making the violation structurally awkward.
- **PP6 — Config is data with an audit trail.** Runtime-tunable values (cap sizes, chain order, quota guards — Brief §7's mandate via D1 A8/D3 §10) live in versioned config tables (who changed what, when — append-style history), not in mutable-in-place rows. **Why:** the caps are the business model; their history is a business record (and L2's log cites it).

## 7. Object lifecycle overview

The journey of every C1 byte, end to end — §13 mechanizes each transition; this is the governing narrative:

1. **Admission.** Client requests an upload slot (D1 §9); the Gateway binds: object key (system-generated per §10's schema — the user's filename dies here, PP5), owning identity, content class, and **birth clock**. The pre-signed PUT is scoped to exactly that key (D1 §14).
2. **Residency.** The object lives under its prefix's regime: `anon/` — the platform TTL rule is already counting from birth; `acct/` — the object's fate is bound to its project row (§14's window). Residency is *useful life*: pipeline reads (D3's input-fetch), client delivery (D3 §13), re-edits within session or project window.
3. **Derivation.** Pipeline outputs (masks, results) are born as siblings: same identity, same class, same clock family as their input (D3 RH1) — a result never outlives the privacy regime of the original it derives from. **Why:** derived content is user content; clock inheritance closes the "but the *mask* survived" loophole by construction.
4. **Expiry.** The clock fires: `anon/` — platform rule deletes (hours-scale; exact number set with the D5/D2 verification pass and stated in the public promise); `acct/` — the sweep retires objects as their project exits the 7-day/~5-project window (§14), or immediately on user deletion.
5. **Verification.** The sweep's reconciliation pass (§13) compares expected-absent against actually-present per prefix; discrepancies (platform rule failed, orphan found) are deleted *and* alerted (a discrepancy is a bug report against our own promise). The `lifecycle_audit` row is the durable proof: what was deleted, when, under which rule — **the audit records keys and clocks, never content** (the proof of deletion must not itself become a retention problem).
6. **Silence.** After deletion: no copy in our stores (database never had the bytes — §3.3; backups of the DB contain references at most — §17), and provider-side transience bounded by D3 §16's verified terms. What remains is the audit line and the user's own downloaded file — exactly the end state the Brief promised.

> **Note:** the honest edge (L1 §7 PR6, D1 §15's named limitation) — storage-platform deletion semantics (replication lag, backend garbage collection) mean "deleted" means "irrecoverable through any interface we or the platform expose," not "physically zeroed that instant on every disk." §16's promise-wording inputs carry this precision so the public claim matches mechanical reality exactly.

## 8. Terminology and document conventions

Extends D1 §22 and D3 §8's glossaries (D0 §30 TM1) with data vocabulary:

| Term | Definition |
|---|---|
| **Content class (C1–C5)** | §4's classification — the datum's governing regime |
| **Birth clock** | The deletion schedule bound to an object at admission (§7.1); never attached later |
| **Prefix regime** | The lifecycle policy domain an object key lives under (`anon/`, `acct/`, `bench/` — §5) |
| **Sibling object** | A pipeline derivation inheriting its input's identity, class, and clock family (§7.3) |
| **Sweep** | S5's scheduled job: window-based retirement (acct/), orphan scan, and reconciliation audit (§13) |
| **Reconciliation** | The sweep phase comparing expected vs actual object presence per prefix (§7.5) |
| **Orphan** | An object no live row references — a defect the sweep deletes and alerts on (PP3) |
| **Project window** | The signed-in retention envelope: last ~5 projects, 7 days rolling (Brief §10; §14) |
| **Lifecycle audit** | The append-only deletion proof trail: key, clock, rule, timestamp — never content (§7.5) |
| **Identity rung** | A step on the anonymous→account ladder and the data that rung is entitled to hold (§3.4, §11) |
| **Config history** | PP6's append-style record of runtime-tunable value changes |
| **Honest edge** | The §7 note's class of bounded, disclosed limitations on deletion semantics |

**Document conventions.** Table designs in §9 are specified at *column-intent* level (name, type family, constraint intent, clock) rather than dialect-exact DDL — the schema's first migration is code (D16-tested), this document is its contract; **Why** rationale accompanies each design decision per the founder's teach-the-reasoning requirement; all clocks stated as shapes here (hours-scale, 7-day) carry their exact values into the D5-era verification pass where numbers become binding (D0 §35 E2's estimate-vs-target discipline).

## 9. Entity model (ERD) and table designs

### 9.1 The entity relationship diagram

```mermaid
erDiagram
    AUTH_IDENTITY ||--o| AUTH_ACCOUNT : "may link to (upgrade)"
    AUTH_IDENTITY ||--o{ USAGE_COUNTER : "consumes against"
    AUTH_IDENTITY ||--o{ JOB : "owns"
    AUTH_ACCOUNT ||--o{ PROJECT : "owns"
    PROJECT ||--o{ PROJECT_OBJECT : "references"
    JOB }o--o{ PROJECT_OBJECT : "reads/produces (by key)"
    CAP_CONFIG ||--o{ USAGE_COUNTER : "governs"
    LIFECYCLE_AUDIT }o--|| PROJECT_OBJECT : "records deletion of (by key)"

    AUTH_IDENTITY {
        uuid identity_id PK
        text kind "anonymous | account-linked"
        text device_token_hash "hashed, never raw (anon rung)"
        timestamptz created_at
        timestamptz last_seen_at "rolling-expiry input"
        uuid account_id FK "null until upgrade"
    }
    AUTH_ACCOUNT {
        uuid account_id PK
        citext email "unique; the account rung's core"
        text auth_method "password | magic-link | oauth"
        text password_hash "null unless password method"
        text oauth_subject "null unless oauth"
        timestamptz created_at
    }
    USAGE_COUNTER {
        uuid identity_id FK
        date window_day "IST-anchored day (§12)"
        text operation_class "ai_edit (MVP's single class)"
        int consumed
        int refunded "D3 R5's interlock"
    }
    CAP_CONFIG {
        int config_version PK "append-only (PP6)"
        int anon_daily_cap "launch: 5"
        int account_daily_cap "launch: 20"
        timestamptz effective_from
        text changed_by
    }
    JOB {
        uuid job_id PK
        uuid identity_id FK
        text operation "D3 §4 vocabulary"
        text state "D3 §9's nine states"
        text idempotency_key "unique per admission"
        text input_key "object reference"
        text result_key "object reference; null until landed"
        jsonb segment_timings "D3 §12's spans"
        text provider_tag "registry entry; telemetry only"
        timestamptz created_at
        timestamptz terminal_at "retention clock input (§9.3)"
    }
    PROJECT {
        uuid project_id PK
        uuid account_id FK
        jsonb composition_state "edit-state document; refs only, no pixels"
        timestamptz created_at
        timestamptz last_touched_at "window clock input (§14)"
    }
    PROJECT_OBJECT {
        uuid project_id FK
        text object_key "acct/ prefix key"
        text role "original | mask | result | export"
        timestamptz created_at
    }
    LIFECYCLE_AUDIT {
        bigint audit_id PK
        text object_key "key only, never content"
        text prefix_regime
        text deletion_rule "platform-ttl | window-sweep | user-delete | orphan-scan"
        timestamptz deleted_at
    }
```

*Caption: the complete relational surface — eight tables, five owners. Object references cross to storage by key string only (dashed conceptual lines); no foreign key can reach outside the database, which is what keeps both exits (ADR-0004/0005) independent.*

### 9.2 Design decisions behind the shapes

- **`device_token_hash`, never the token.** The anonymous device token lives only client-side; the server stores its hash (§11's mechanics). A database leak therefore leaks no usable identities from the anonymous rung. **Why:** L1 §17 SB-posture applied to our own stores — the cheapest breach mitigation is storing nothing usable.
- **`citext email` as the account's single required identifier.** No display name, no profile fields, no phone — the account rung needs login + history ownership, nothing else (§3.4's ladder rule). Fields arrive when features need them, through PP1's gate. **Why:** every absent column is absent breach surface and absent DPDP scope (§16).
- **`composition_state` as a `jsonb` document of references.** Edit state (tool stack, transforms, object refs) is a document by nature — schema-rigid columns would ossify the editor's evolution (D7 iterates fast); but PP5's ban is enforced *inside* the document too: D16's tests assert no base64/pixel payloads in composition state. **Why:** flexibility where the domain demands it, with the content ban held by test rather than type — a deliberate, named exception to column rigidity (L1 §24 DP4's traded-off honesty).
- **`segment_timings` as `jsonb` on the job row.** D3 §12's spans ride the job they describe — one row tells a job's whole story (states + timings + provider), which is exactly the debugging unit a two-person team greps at 2am (L1 §20's premise). D10's aggregates derive from these; the row is the source.
- **`terminal_at` everywhere a retention clock needs an anchor.** Job rows: retained ~30 days past terminal (operational window: debugging, refund disputes, D10 reconciliation) then swept — C4's clock discipline made concrete. **Why 30 days as the shape:** long enough to investigate any user-reported anomaly within plausible report lag; short enough that job history never becomes behavioral surveillance (§3.1).
- **No `deleted_at` soft deletes anywhere.** Deletion means row removal (plus audit line where C1-adjacent); soft-delete flags are retention wearing deletion's clothes and would poison every promise below. **Why:** L1 §29 AP15 applied to schema semantics.

## 10. Object storage layout and key design

### 10.1 Key schema

```text
{prefix}/{identity_scope}/{yyyymmdd}/{object_uuid}.{ext}

  prefix          anon | acct | bench          (§5's policy domains)
  identity_scope  identity_id (anon/) or account_id (acct/)   — scoping for access rules (D9) and per-identity operations (§14)
  yyyymmdd        birth date (UTC)             — makes age visible to sweeps and humans without a lookup
  object_uuid     system-generated v4          — the user's filename never appears (PP5)
  ext             png | jpg | webp             — normalized at admission (D1 §8's preprocessing)
```

**Why this shape.** *Prefix-first* puts the policy domain at the top of every key — platform lifecycle rules and access scoping both attach at prefix granularity (§5's decision, operationalized). *Identity-scoped second level* makes "delete everything of user X" a prefix-list operation (§14's account deletion needs exactly this) and lets D9 scope pre-signed URL patterns per identity. *Date segment* gives sweeps and reconciliation a cheap age partition (list `anon/*/20260715/` to verify a day's expiry) without metadata reads. *UUID leaf* kills filename-based enumeration and collision classes simultaneously. **Trade-off accepted:** keys carry identity linkage (an `acct/` key names its account) — accepted because pre-signed URLs are short-lived and unscoped key exposure is already a D9-boundary breach scenario; the alternative (opaque flat keys + mapping table) would put a database dependency inside every storage operation, coupling the two exits (X2 violation).

### 10.2 Layout rules

- **OL1 — Nothing outside the three prefixes.** Any object key not matching §10.1's schema is by definition an orphan-class defect; the reconciliation pass (§13) deletes and alerts. **Why:** an exhaustive keyspace makes "what exists?" auditable by construction.
- **OL2 — Siblings share the identity/date path.** A job's mask and result land beside their original (same scope, same date segment, own UUIDs) — clock inheritance (§7.3) becomes path locality, and a project's object family lists in one call. 
- **OL3 — `bench/` is flat and versioned differently.** Benchmark objects key as `bench/{set_version}/{class}/{image_id}.{ext}` — D17 governs set versions; no identity scope (there is no user), no date sweeps (stability is the point), provenance in D17's records. **Why:** the benchmark set's integrity depends on *not* being touched by user-content machinery (§5's separation).
- **OL4 — No object metadata dependencies.** Everything the system needs travels in rows (D3 RH3); object user-metadata stays empty. **Why:** metadata dialects vary across S3 implementations — empty metadata is the most portable object (ADR-0005's exit kept clean).

## 11. Identity data: anonymous-first design

The data substrate for D1 §13's identity ladder — D8 builds the flows on exactly this:

### 11.1 The anonymous rung

At first visit, S7 issues a **device token** (cryptographically random, signed): stored client-side (persistent browser storage), transmitted per-request, and represented server-side only as `auth_identities` row: `kind=anonymous`, `device_token_hash`, timestamps. That row is the anchor for caps (§12) and job ownership (§9) — nothing more. No IP storage (D1 §13 rejected IP-primary counting; abuse-signal IP handling is D8/D9's transient concern, never a column here), no fingerprinting fields, no cross-site anything. **Rolling expiry:** anonymous identities idle past ~90 days are swept (their counters long-expired, their content long-deleted — the row is pure residue by then). **Why 90-day shape:** long enough that a monthly-habit creator keeps their identity continuity; short enough that the identity table doesn't accumulate ghosts forever (C2's clock discipline).

### 11.2 The upgrade (anonymous → account)

The conversion-critical moment (D15 O-2/O-3; D1 A8's work-preserving mandate) is, at the data layer, deliberately tiny: create `auth_accounts` row → set `account_id` on the *existing* identity row → re-key active session content from `anon/{identity}/…` to `acct/{account}/…` (copy-then-delete under the new clock regime; the project row is born here referencing the new keys). The identity row persists — same `identity_id`, same counters (remaining quota carries, Brief §6), same job history. **Why identity-persists rather than identity-replaced:** the upgrade must never fork ownership (jobs mid-flight keep resolving), and the counter continuity *is* the product promise ("your remaining edits come with you") — one row updated beats four tables re-parented (L1 §5).

### 11.3 What each rung can never hold

Codified fences (PP1's rubric applies them at review): the anonymous rung never holds contact info, names, or any cross-device correlator; the account rung never holds behavioral profiles, content-derived features, or third-party enrichment. The ladder's next rung (teams — D1 §21's future) will arrive with its own fence *before* its first column (this section is where it gets written). **Why fences in the data doc:** feature pressure erodes minimization one reasonable column at a time; pre-written fences make the erosion a visible amendment instead of a drift (L1 §32 example 3's lesson, applied to schemas).

## 12. Counters and quota data

The business model's data structure (Brief §7; D1 A8's fail-closed mandate; D3 §10 R5's refund interlock):

### 12.1 Design

One row per `(identity_id, window_day, operation_class)`: `consumed` increments at admission (the cap check and the increment are one atomic statement — check-then-act races are the classic cap bypass, deleted by construction); `refunded` increments when D3's terminal `FAILED` fires the interlock. **Effective consumption = consumed − refunded**, always computed, never stored (no reconciliation drift between two "truths"). `window_day` anchors to **IST (UTC+5:30)** — the caps reset at *our users'* midnight (Brief §2's India-first made concrete in a column; the D13 limit card's "resets at midnight" must be true in the user's lived time, or the honesty UX lies by timezone). Cap values come from `cap_config`'s current version (PP6) at check time — runtime-tunable without deploy (D1 A8), history preserved.

### 12.2 Rules

- **QC1 — Fail-closed reads** (D1 F6): counter-store unreachable → counted operations refuse politely; the check never defaults open. **Why:** an uncounted AI edit is unbounded spend at $0 — restated here because this table is where the rule becomes a query pattern (and D16's failure tests exercise exactly this path).
- **QC2 — Refunds are additive, never mutative.** `refunded` only increments (audit-friendly, idempotent under D3's terminal immutability — a replayed refund event cannot double-apply because the job's terminal transition fires exactly once, §9 R2/R5).
- **QC3 — Counter rows expire with their relevance.** Rows older than ~35 days sweep (C4 clock: one full window beyond any month-boundary question) — quota history is operational, not behavioral archive (§3.1's fence).
- **QC4 — The provider-quota mirror lives separately.** Our *own* burn against platform free tiers (D3 §10 R3's guards) uses the same counter *pattern* against different subjects (registry entries, not identities) in S4's config domain — same shape, different owner, never joined to user identity (L1 §20 OB4; §14 C3's no-per-user-cost rule holds at the schema level because the join path simply doesn't exist).

**Why this design over an events-ledger:** an append-only consumption ledger with derived balances is the "proper" pattern at scale — and machinery without a driver at 300 edits/day (L1 §5; AP2). The row-per-day design is atomic, auditable enough (refund column + config history), and upgrade-path-clean (the ledger becomes a migration if scale ever demands it; L1 §28).

## 13. Deletion machinery: TTLs, sweeps and audits

The three-layer mechanism that makes every §7 transition real — defense in depth applied to *erasure*, the one place D1 §3.5's single-guard philosophy is deliberately doubled (a missed validation is a bug; a missed deletion is a broken public promise, so the promise gets a backstop):

### 13.1 Layer 1 — Platform lifecycle rules (the baseline that survives our bugs)

Configured once at bucket setup (D11's provisioning), verified at setup and quarterly (§13.4): `anon/` — expire objects at the hours-scale TTL (exact value bound at the D2/D5 verification pass; the public promise quotes whatever this rule enforces, never a rounder number); `acct/` — a *safety-net* expiry at ~14 days (double the project window), catching anything our sweep somehow missed. **Why a 14-day net over none:** the sweep is the precise mechanism for the 7-day window (platform rules can't express "last ~5 projects"); the net guarantees that even a totally failed sweep cannot produce unbounded retention — the maximum broken-state exposure is bounded and known (L1 §14 RE2 applied to our own machinery).

### 13.2 Layer 2 — The sweep (S5's scheduled job: precision deletion)

Runs daily (IST off-peak). Passes, in order: (1) **Window retirement** — projects where `last_touched_at` < now−7d, or beyond the newest ~5 per account (Brief §10's envelope): delete project objects (storage), then `project_objects` rows, then the `projects` row — object-first ordering so a crash mid-pass leaves rows pointing at nothing (PP3's safe direction) rather than objects owned by nothing. (2) **User-deletion completions** — any queued §14 requests not already synchronously completed. (3) **Row hygiene** — expired counters (QC3), stale anonymous identities (§11.1), post-terminal job rows (§9.2's 30-day clock). (4) **Orphan scan** — sampled prefix listing diffed against live references; unmatched keys deleted + alerted (PP3, OL1). (5) **Reconciliation audit** — sampled verification that yesterday's expected deletions (platform TTL layer included) actually happened; every deletion from any layer gets its `lifecycle_audit` row (§7.5).

**Why sampled scans rather than full listings:** full-bucket listing daily is operation-quota burn (ADR-0005's op-count limits) for negligible marginal assurance at our object counts; sampling with rotation covers the keyspace over a bounded period while staying inside free-tier arithmetic (L1 §16 CO1 applied to our own compliance machinery). Full scans run monthly and before any storage migration (X3 rehearsals).

### 13.3 Layer 3 — The audit trail (proof, and the alarm)

`lifecycle_audit` is append-only, content-free (§7.5), and *the* datum behind the marketing claim (D15 O-5: "checkable"). Its derived metrics feed D10: deletions-per-day per rule, sweep completion status, reconciliation discrepancy count. **Alert conditions:** sweep failed/skipped (missed schedule), discrepancy count > 0 (platform rule or our logic broke), orphan found (write-path bug). Each alert is a promise-integrity incident, not housekeeping (severity class above ordinary errors in D10's taxonomy). **Why the audit table is C4, retained 12 months:** long enough to demonstrate systematic compliance behavior (§16's accountability posture); it holds keys and timestamps only, so its retention adds no content risk.

### 13.4 Verification cadence

Setup-time: D16's lifecycle tests (create → age via clock manipulation → assert gone → assert audited) run against a test bucket before first deploy. Continuous: reconciliation (§13.2's pass 5) + D10's alerts. Quarterly: manual rule review (platform console vs this document) aligned with D3 §16's provider re-checks — one calendar rhythm for all privacy re-verification (D12 schedules it).

## 14. User-triggered deletion and the 7-day window

The user-facing erasure rights, mechanized:

### 14.1 Instant deletion (Brief §10's "delete instantly, any time")

- **Delete a project** (signed-in): synchronous path — storage objects deleted first, then rows, audit lines written, response returns only when storage confirms (the user watches the promise execute; nothing is "queued for deletion" from their view). Objects mid-use by a running job: the job is cancelled first (D3 §9's machine honors external cancellation into `FAILED` + refund — the user's deletion right outranks a running inference).
- **Delete session content** (anonymous): same synchronous shape against the session's `anon/` objects and their job rows' references.
- **Delete account entirely:** the full cascade — every project (as above), identity row, account row, counters; the `acct/{account_id}/` prefix list-and-delete is the completeness backstop (§10.1's design paying off). What survives: `lifecycle_audit` lines (content-free proof the deletion happened — arguably the user's own best evidence) and aggregate telemetry that never referenced identity (C5's design). Completion is synchronous for rows and near-synchronous for storage (single-digit seconds at realistic object counts); the confirmation states plainly what remains (the honest-edge wording, §16).

**Why synchronous-first rather than soft-queue:** deletion UX that says "will be deleted soon" invites exactly the doubt our positioning refuses (D15 O-5); at our object counts, synchronous is cheap — the design spends engineering where the brand lives (L1 §4's hierarchy: the user promise wins).

### 14.2 The 7-day window's exact semantics (the product rule, stated once)

A signed-in account retains its **most recent ~5 projects**, each for **7 days from `last_touched_at`** (touching = opening/editing, which re-arms that project's clock; exceeding 5 retires the oldest-touched first). The D13 UI surfaces both clocks honestly ("expires in 3 days" per project — D15 O-3's honest-limits pattern extended to retention). Downloaded exports are the user's permanent copies; EditFree is a workbench, not a vault (Brief §10's posture, restated as the wording input for §16). **Why `last_touched_at` rather than `created_at`:** a creator actively iterating on a thumbnail shouldn't watch it expire mid-work — the clock rewards engagement (retention goal, Brief §12) while keeping the envelope bounded (the ~5-project ceiling prevents infinite touch-refresh hoarding).

## 15. Data inventory (canonical table)

The what/where/why/how-long ledger — PP1's registry, the privacy policy's source of truth, and the L1 §30 checklist's rubric. Every persistent datum in EditFree appears in exactly one row; a datum without a row is a defect:

| Datum | Class | Store | Why held | Clock | Deletion mechanism |
|---|---|---|---|---|---|
| Uploaded originals | C1 | Objects `anon/`·`acct/` | The edit's raw material | Hours (anon) / project window (acct) | Platform TTL / sweep + net |
| Masks, results, exports | C1 | Objects (sibling keys) | The edit's outputs | Inherited from original (§7.3) | Same as original |
| Benchmark images | C4* | Objects `bench/` | D3 §15's quality suite | Stable; versioned by D17 | D17 set retirement |
| Device token hash | C2 | PG `auth_identities` | Anonymous continuity + caps | Rolling ~90d idle | Sweep pass 3 |
| Email, auth method, password hash / OAuth subject | C2 | PG `auth_accounts` | Login + history ownership | Life of account | Account deletion cascade |
| Identity↔account link | C2 | PG `auth_identities.account_id` | The upgrade's continuity (§11.2) | With identity row | Cascade |
| Usage counters (consumed/refunded) | C4 | PG `usage_counters` | Cap enforcement (business model) | ~35 days | Sweep pass 3 |
| Cap config history | C4 | PG `cap_config` | Runtime tunability + audit (PP6) | Indefinite (append-only, tiny) | Quarterly review may compact |
| Job rows (states, keys, timings, provider tag) | C4 | PG `jobs` | D3's machine + debugging + refund disputes | ~30d post-terminal | Sweep pass 3 |
| Project rows + object refs | C3 | PG `projects`·`project_objects` | 7-day history feature | Project window (§14.2) | Sweep pass 1 / user deletion |
| Lifecycle audit lines | C4 | PG `lifecycle_audit` | Deletion proof (§13.3) | 12 months | Annual compaction |
| Provider burn counters | C4 | PG (S4 domain) | Quota guards (D3 §10 R3) | ~35 days | Sweep pass 3 |
| Product/error telemetry events | C5 | Vendor sinks (ADR-0010) | Brief §12's metrics; diagnostics | Vendor windows (weeks) | Vendor expiry; no export archive |
| Burn ledger aggregates | C5 | PG (D10 domain) | Cost truth (D3 §14) | Months (business data) | D10's retention rule |

*\* Benchmark images are C4 (operational), not C1 — no user ever owned them; D17's provenance governs them instead.*

**Inventory rules.** The table's diff rides every data-touching review (PP1); the privacy policy is drafted *from* this table (never the reverse — policy describes reality, reality doesn't chase policy); D9 consumes it as the data-at-risk register; quarterly review (§13.4's rhythm) re-confirms every clock is firing (audit metrics prove it).

## 16. Compliance posture: DPDP and GDPR basics

The honest-minimum stance (Brief-era decision; Architecture Plan's D4 charter) — sized for an MVP with zero revenue, engineered so the *mechanics* exceed the paperwork:

### 16.1 What the architecture already delivers (compliance by construction)

The design above lands most obligations before any legal text exists: **purpose limitation & minimization** (§3.1's philosophy; §11.3's fences); **storage limitation** (§3.2 — every byte clocked); **erasure rights** (§14's instant deletion — synchronous, verifiable, exceeding typical statutory response windows by weeks); **security of processing** (D9's domain over §4's classes); **no profiling, no selling, no third-party sharing beyond processors** (the schema simply cannot express these — the strongest possible "we don't"); **processor diligence** (D3 §16's provider gate + ADR-0010's DPA checks = our processor register's substance).

### 16.2 DPDP Act posture (India — our first jurisdiction)

We operate as a data fiduciary under DPDP for the personal data we hold (C2's identity data; C1 while resident). MVP posture: **consent & notice** — plain-language notice at collection points (upload, sign-up) describing exactly §15's table (D13 implements the surfaces; the notice's substance is this document); **rights handling** — access/correction/erasure via in-product mechanisms (§14; account data is small enough that "access" is a settings screen, not an export pipeline — at MVP, a support-mail path suffices for edge requests, honestly stated); **grievance contact** — a named contact channel pre-launch (launch checklist item, D11); **breach duty** — D9's incident path includes the notification obligation. **Honest gaps, named:** no Data Protection Officer (not required at our scale/class), no consent-manager integration (not applicable at MVP), cross-border transit disclosed (§16.4). *[DPDP rules/thresholds current to K-2025; the launch-phase legal pass (§16.5) re-verifies operative details — obligations here are architecture-driven, so rule drift adjusts wording, not schemas.]*

### 16.3 GDPR-basics posture (EU users will arrive via the open web)

We do not launch-target the EU, but the web has no fences; the basics are held: **lawful basis** — contract necessity (the service they're using) for C1/C3; legitimate interest for C4's operational minimum (documented in a one-page LIA at launch); consent where required for any non-essential client storage (D13's implementation detail — our own device token is strictly necessary for the service's cap fairness, documented as such); **rights** — the same §14 mechanics serve DSARs (erasure: instant; access: the settings view + support path); **records** — §15 *is* the Article-30-shaped record at our scale. **Honest posture:** no EU representative at MVP (reviewed if EU usage becomes material — a D10 metric watches origin mix), transfers under standard provider terms (§16.4).

### 16.4 Cross-border honesty (the wording inputs)

The promise text (drafted at launch from these inputs) states plainly: images are processed on infrastructure that may sit outside India (provider regions per D3 §16 item 4's records); anonymous images are deleted within [the platform-TTL value] hours, mechanically; signed-in projects follow §14.2's stated windows; deletion means irrecoverable-through-any-interface (§7's honest edge); AI providers process transiently under verified no-training terms (D3 §16 items 1–2); we never sell, share for advertising, or train on user content — and the schema's inability to do so is our proof posture (§16.1).

### 16.5 The launch-phase legal pass

Before public beta: a one-time review pass (founder + competent counsel or a vetted policy service — the one place we recommend outside help) converts §15–§16 into the published privacy policy + terms; verifies DPDP operative details current at that date; and signs the notice surfaces (D13's screens). This document's job is to make that pass *cheap and fast* — every substantive answer pre-written, mechanically true, and test-backed (D16). **Why this sequencing:** policy-first compliance writes fiction; architecture-first compliance writes documentation (L1 §23 DC2's philosophy applied to law).

## 17. Backup, restore and portability

The rules that keep ADR-0004/0005's exits real while never contradicting the deletion promises — backup and privacy are in structural tension, resolved here explicitly:

- **BR1 — The database is backed up; user content is not.** Postgres gets the host's automated backups plus our periodic `pg_dump` (D11 operationalizes cadence and custody). Object storage (C1) is **deliberately excluded from any backup**: content is transient by promise, and a backup regime would silently extend every retention clock past its stated value — the classic way deletion promises rot (§3.5). **Why this is safe:** the user's durable copy is their export (§14.2's workbench posture); our loss scenario for C1 is bounded by design (hours-to-days of working objects), and the honest cost of a storage-loss incident is re-upload, not broken promises. This trade — recoverability for promise-integrity — is signed as a product decision (L1 §4: the privacy promise wins).
- **BR2 — Backups inherit the strictest clock they contain.** DB backups hold C2/C3/C4 rows (never content, §4's rule 2); retention of backup sets is bounded (~35 days rolling, matching the longest operational clock they embed) so that a deleted account's rows age out of *all* backup generations within a stated window. §16.4's wording discloses this precisely ("removed from active systems immediately; from backup rotations within N days"). **Why:** erasure that ignores backups is erasure theater; bounding the rotation makes the full-deletion claim true with a date.
- **BR3 — Restore is rehearsed, and rehearsal is the exit drill.** The quarterly restore test (D11's runbook; X3's cheap rehearsal) doubles as ADR-0004's exit rehearsal — restoring yesterday's dump to a second Postgres host *is* the migration drill. One exercise, two assurances (recoverability + portability), zero extra machinery (L1 §5).
- **BR4 — Restores must not resurrect the deleted.** The sweep runs immediately post-restore in any recovery scenario, replaying `lifecycle_audit` against restored rows (the audit table is the deletion ledger the restore reconciles against — its 12-month retention outlasting every backup generation is what makes this mechanical). **Why:** a restore that un-deletes a user's erased account is a privacy incident caused by our own safety net; BR4 closes the loop the moment it could open.
- **BR5 — Portability is a standing property, not an event.** `pg_dump` (standard SQL), S3-API object copy, empty object metadata (OL4), no vendor-proprietary types in the schema (§9's type families are core-Postgres) — every element below stays inside the standards that make the exits Adapter/Migration class (L1 §26 OS4; D2 §22's map). Any schema proposal introducing a host-proprietary feature is an X5-class decision requiring its own ADR.

## 18. Failure modes and risk updates

### 18.1 Data-layer failure modes (extends D1 §19 and D3 §17 with S5/S6/S7-interior detail)

| # | Failure | Designed behavior | Where designed |
|---|---|---|---|
| DA-F1 | Sweep misses schedule / crashes mid-pass | 14-day platform net bounds exposure; object-first ordering leaves safe direction; next run self-heals; missed-schedule alert | §13.1, §13.2 |
| DA-F2 | Platform TTL rule silently fails | Reconciliation sampling detects; sweep deletes; promise-integrity alert | §13.2 pass 5, §13.3 |
| DA-F3 | Orphaned objects from crashed uploads/jobs | Orphan scan deletes + alerts (write-path bug signal) | §13.2 pass 4, PP3 |
| DA-F4 | Counter store unreachable at cap check | Fail-closed refusal, polite message; local editing unaffected | §12.2 QC1; D1 F6 |
| DA-F5 | Upgrade re-key interrupted mid-copy | Copy-then-delete ordering: worst case = brief double-residency under *both* clocks, self-resolving; never content loss | §11.2 |
| DA-F6 | User deletion request during running job | Job cancelled → FAILED + refund; then synchronous cascade | §14.1; D3 §9 |
| DA-F7 | Restore resurrects deleted rows | Post-restore sweep reconciles against audit ledger | §17 BR4 |
| DA-F8 | Schema migration corrupts/strands data | PP4: expand-contract only, copy-rehearsed, migration-tested; user data survives by rule | §6 PP4; L1 §28 |
| DA-F9 | Backup rotation retains erased-user rows past window | BR2's bounded rotation + disclosed window; quarterly restore test verifies aging | §17 BR2–BR3 |
| DA-F10 | IST window-boundary edge (job admitted 23:59:58, lands 00:00:04) | Consumption binds to admission's `window_day` atomically — the day the user *spent* the edit; no midnight double-count or phantom refund | §12.1 |

### 18.2 Risk register updates (L4 intake on approval)

- **New: R-D4-1 — Deletion-promise integrity failure** (Privacy): any DA-F1/F2/F3 class event breaching the public promise window before detection. *Mitigation:* three-layer machinery (§13), bounded worst-case (14-day net), promise-integrity alert severity, D16 lifecycle tests. Probability L / Impact H / Owner: Claude (machinery), Founder (public wording).
- **New: R-D4-2 — Free-tier database durability limits** (Technical/cloud cost): managed-Postgres free tiers offer thinner backup/PITR guarantees than paid *[K-2025; S3 spike verifies per candidate]* — our BR1/BR3 regime must compensate rather than assume host guarantees. *Mitigation:* own-dump cadence sized to host reality at S3 verification; restore rehearsals; counter data is the only truly-hard-to-reconstruct state and is small. Probability M / Impact M / Owner: Claude.
- **R-D2-2 linkage:** §13.1's TTL values and §16.2's DPDP operative details join the verification-gap register — both carry *[K-2025]*-class dependencies resolved at the D2 §10 / §16.5 passes.

## 19. Decisions summary and downstream consumption

| # | Decision | Rationale anchor | Consumed by |
|---|---|---|---|
| D4-1 | Five-class data classification with per-class clock discipline | §4; L1 §7 PR1/PR2 | D9 (risk rubric), D10 (C5 bounds), reviews (PP1) |
| D4-2 | Content/metadata fate separation; no content-shaped columns | §3.3, §6 PP5 | D9, D16 (assertions), §17's backup split |
| D4-3 | Eight-table schema, five owners, one-writer rule concretized | §9; D1 B2 | D6 (resources), D8 (flows), D16 (architecture tests) |
| D4-4 | Prefix-regime key schema: `{prefix}/{identity}/{date}/{uuid}` | §10; L1 §7 PR2 | D9 (URL scoping), D11 (bucket provisioning), §13 (sweep partitioning) |
| D4-5 | Hash-only anonymous identity; 90-day rolling expiry; codified rung fences | §11; L1 §7, §17 | D8 (token mechanics), D9 |
| D4-6 | Identity-persists upgrade with content re-key and counter continuity | §11.2; D1 A8 | D8 (the flow), D6 (upgrade contract) |
| D4-7 | Atomic check-and-increment counters; computed effective consumption; IST windows; fail-closed | §12; Brief §7, §2 | D8 (enforcement), D13 (limit card truth), D16 |
| D4-8 | Three-layer deletion: platform TTL + precision sweep + audit trail, with promise-integrity alerting | §13; L1 §7 PR2, §14 RE2 | D10 (alerts), D16 (lifecycle tests), D11 (provisioning) |
| D4-9 | Synchronous user deletion; job cancellation outranks running inference | §14.1; D15 O-5 | D6 (deletion endpoints), D3 (cancellation), D13 |
| D4-10 | `last_touched_at` project window semantics (~5 projects / 7 days re-armable) | §14.2; Brief §10, §12 | D6, D13 (expiry UI), §13's sweep |
| D4-11 | Canonical data inventory as living registry and policy source | §15; D0 P5 | Privacy policy, D9, quarterly reviews |
| D4-12 | Architecture-first compliance: DPDP fiduciary posture + GDPR basics with named gaps | §16; L1 §29 AP15 | Launch legal pass, D13 (notice surfaces), D11 (launch checklist) |
| D4-13 | DB-only backups with bounded rotation; content deliberately unbacked; restore-as-exit-drill; anti-resurrection sweep | §17; L1 §4 hierarchy | D11 (runbooks), ADR-0004's exit |

**Deliberately left open:** exact TTL hours and all numeric clocks' final values (bound at D2 §10 verification / D5 era, then quoted in the public promise); wire shapes over these entities (D6); token cryptography and abuse defense (D8); encryption-at-rest posture and access scoping detail (D9); the published policy text (§16.5's pass).

## 20. Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 0.1.0 | Draft — awaiting founder approval | — | 2026-07-20 | Initial complete draft; completes the Phase 1 foundation set alongside D15/D1/D2/D3/D5 |

## 21. Changelog

- **v0.1.0 (2026-07-20)** — Initial complete draft of D4, the data and privacy architecture. Five-stance data philosophy (never-written records; every byte clocked; content/metadata fate separation; consent-laddered identity; proven deletion). Five-class classification driving stores and clocks. Two-store topology with three prefix regimes; six persistence principles (PP1–PP6). Object lifecycle narrative with honest-edge disclosure. Eight-table entity model at column-intent level with design rationale (hashed tokens, minimal account rung, jsonb composition state with tested content ban, no soft deletes). Key schema `{prefix}/{identity}/{date}/{uuid}` with layout rules OL1–OL4. Anonymous-first identity data design: 90-day rolling expiry, identity-persists upgrade with re-key and counter continuity, codified rung fences. Counter design: atomic check-and-increment, additive refunds (D3 interlock), IST-anchored windows, fail-closed reads, separate provider-burn mirror. Three-layer deletion machinery (platform TTL baseline, five-pass daily sweep, append-only audit trail) with promise-integrity alerting and quarterly verification rhythm. Synchronous user deletion including full-account cascade; 7-day/~5-project window on `last_touched_at`. Canonical fourteen-row data inventory. Architecture-first compliance posture: DPDP fiduciary stance and GDPR basics with named honest gaps and cross-border wording inputs; launch-phase legal pass defined. Backup/restore/portability rules: DB-only backups with bounded rotation, content deliberately unbacked, restore-as-exit-drill, anti-resurrection reconciliation. Ten data-layer failure modes; two new L4 risks raised. Thirteen decisions summarized with downstream consumers. Written under D0 standards, L1 principles, D1 architecture, D2 selections, and D3 contracts; awaiting founder review.

END OF D4

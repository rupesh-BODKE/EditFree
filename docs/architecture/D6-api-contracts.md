# D6 — Backend API & Service Contracts

> **The seam made precise.** This document turns D1's Gateway boundary, D3's job machine, D4's entities, and D5's clocks into the contracts every consumer implements identically: resources, endpoints, error catalog, async-job semantics, idempotency, quota surfaces, and versioning. The client is the first consumer, never a privileged one.

| Field | Value |
|---|---|
| **Document ID** | D6 |
| **Title** | Backend API & Service Contracts |
| **Type** | Contract (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 2 — Contracts |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [D0 Documentation Standards](D0-documentation-standards.md) · [L1 Engineering Principles](../living/L1-engineering-principles.md) · [D1 System Architecture](D1-system-overview.md) · [D2 Tech Stack & ADRs](D2-tech-stack.md) · [D3 AI Pipeline](D3-ai-pipeline.md) · [D4 Data & Privacy](D4-data-privacy.md) · [D5 Performance Budgets](D5-performance-budgets.md) |
| **Downstream** | D7 (client consumes every contract) · D8 (auth/limit semantics ride these shapes) · D9 (validation surface per endpoint) · D13 (error/limit UX renders these payloads) · D16 (contract tests pin this spec) · future public API (exposure decision over this foundation) |
| **Last updated** | 2026-07-20 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [API design philosophy](#3-api-design-philosophy)
4. [Architectural position](#4-architectural-position)
5. [Contract principles](#5-contract-principles)
6. [Versioning strategy](#6-versioning-strategy)
7. [Common API conventions](#7-common-api-conventions)
8. [Terminology](#8-terminology)
9. [Resource model](#9-resource-model)
10. [Identity and session contract](#10-identity-and-session-contract)
11. [Upload contract](#11-upload-contract)
12. [Job contract (the async pattern)](#12-job-contract-the-async-pattern)
13. [Project and history contract](#13-project-and-history-contract)
14. [Deletion contract](#14-deletion-contract)
15. [Quota and limits surface](#15-quota-and-limits-surface)
16. [Error catalog](#16-error-catalog)
17. [Idempotency and retry semantics](#17-idempotency-and-retry-semantics)
18. [Contract testing and conformance](#18-contract-testing-and-conformance)
19. [Failure modes and risk updates](#19-failure-modes-and-risk-updates)
20. [Decisions summary and downstream consumption](#20-decisions-summary-and-downstream-consumption)
21. [Approval record](#21-approval-record)
22. [Changelog](#22-changelog)

---

## 1. Purpose

Every prior document ends at the seam: D1 placed the Gateway as the single door (A5), D3 defined what jobs *are* (§9's machine), D4 defined what entities *exist* (§9's tables), D5 defined how fast everything must *answer* (§14's clocks). This document defines the seam itself — the exact shapes that cross it:

- **The resource model** (§9): how D4's entities appear to consumers — which fields exist at the seam, which never cross it.
- **The flow contracts** (§10–§14): identity, upload, jobs, projects, deletion — every D1 §9 arrow given its request/response shape.
- **The quota surface** (§15): how caps, remaining counts, and reset clocks travel in-band — the honest-limits UX's data supply (D15 O-3).
- **The error catalog** (§16): one closed vocabulary of failure, mapped from D3 §6.4's taxonomy to consumer-facing codes.
- **The reliability semantics** (§17): idempotency keys, retry rules, and safe-repeat guarantees that make jittery-network clients correct by construction (D15 L-7).
- **The conformance machinery** (§18): how D16 pins this spec so drift is caught at merge time.

> **Why this matters:** With one engineer building both sides of the seam (L1 §11's premise), the contract is what keeps client and server honestly decoupled instead of co-evolving into a tangle. It is also the future's foundation: mobile web, suite modules, and any eventual public API consume *this* surface (D1 A2's consumer rule) — conventions retrofitted onto a live API are among the most expensive migrations in software (L1 §11 AF4), so they are done once, correctly, here.

## 2. Scope

**In scope.** The complete MVP API surface: every endpoint the Web Client needs for Brief §6's features, specified at contract level — resources, methods, request/response shapes (field names, types, optionality, semantics), status codes, error payloads, idempotency behavior, pagination where applicable, and the versioning regime. Plus the internal contract *style* rules that future endpoints must follow (the conventions are public-grade even while the surface is internal-only, L1 §11 AF4).

**Out of scope.** Implementation (D7 client-side, the Gateway's code — this document defines behavior, never code); auth token mechanics and abuse defenses (D8 owns; §10 defines the *contract* those mechanics must honor); wire-level OpenAPI file generation (a build artifact derived *from* this document at implementation time — the spec here is canonical, the YAML is generated, never hand-drifted; D0 P5); storage's pre-signed URL internals (D4 §10 owns keys; §11 defines only what the API promises about them); webhook/push channels (deliberately absent at MVP per D1 §9's polling decision — a future MINOR addition).

**Change discipline.** Post-approval changes follow the compatibility regime this document itself defines (§6) plus D0 §21: additive changes ride MINOR bumps freely (L1 §27 BC2); breaking changes require the full deprecation path — which, pre-launch, is cheap (L1 §27 BC1's freedom), and post-beta is deliberately expensive.

## 3. API design philosophy

Five commitments, extending L1 §11 into contract-level rules:

1. **The contract is the product's nervous system, designed for its worst day.** Shapes below are chosen for behavior under failure: every response carries what the client needs to *recover* (quota state, retry hints, stable error codes), not just what it needs to succeed. A contract designed only for the happy path abandons the client exactly when the user most needs the product to behave (L1 §14 RE2, §19 EH3). **Why:** our clients live on jittery 4G (D15 L-7) — the contract is where network reality is either absorbed or amplified.
2. **One consumer class, no favorites.** The Web Client consumes exactly what any future consumer would (D1 A2/B3): no private fields, no undocumented endpoints, no "the client knows to..." folklore. If the client needs it, it is in this contract; if it is in this contract, it is designed for strangers. **Why:** privileged-client APIs rot into unreplicable tangles — the suite modules and public API of Brief §13's future inherit whatever discipline we hold now (L1 §11 AF2).
3. **Small surface, complete semantics.** Fewer endpoints, each fully specified, beats many endpoints loosely sketched. Every field has a stated type, optionality, and meaning; every state is reachable and named; "the server may also return..." is banned phrasing (D0 §35's evidence discipline applied to our own promises). **Why:** an under-specified contract is specified by its implementation — which is the tangle L1 §11 AF1 exists to prevent; and a two-person team cannot afford a large surface's maintenance (L1 §5).
4. **Server truth, client rendering.** The API returns *facts* (quota remaining, reset time, job state, error code); the client renders *meaning* (the friendly limit card, the progress scene, the retry button). No user-facing strings cross the seam — messages are D13's domain, driven by codes. **Why:** strings-in-API couple copy changes to deploys, break future localization (D15 §19's Hindi+ roadmap), and tempt clients to parse prose (L1 §19 EH3's string-matching bug factory).
5. **The seam carries meaning, never bytes.** Image content moves exclusively on the storage path (D1 A6/DF1); the API moves references, states, and metadata. Any design that would route content bytes through an API endpoint is refused at review (D1's decision, restated as contract law because upload endpoints are where this erosion classically begins). **Why:** the byte path's economics and latency (D5 §13's segments) depend on this separation absolutely.

## 4. Architectural position

Where this contract sits and what enforces it:

```mermaid
graph LR
    subgraph Consumers
        WC["Web Client (S1)<br/>first consumer"]
        FUT["Future consumers<br/>(mobile web · suite modules · public API)"]
    end
    subgraph Seam["THE CONTRACT (this document)"]
        API["/v1 HTTP+JSON surface<br/>§9–§17's shapes"]
    end
    subgraph Backend["Behind the seam (D1's modules)"]
        GW["Gateway (S2)<br/>implements the contract"]
        UL["Usage & Limits (S6)"]
        JO["Job Orchestrator (S3)"]
        AU["Auth & Identity (S7)"]
        SL["Storage Lifecycle (S5)"]
    end
    ST[("Object storage<br/>(pre-signed byte path — D1 A6)")]

    WC -->|"HTTPS + JSON"| API
    FUT -.->|"same surface, later"| API
    API --> GW
    GW --> UL & JO & AU & SL
    WC <-->|"bytes only, never through API"| ST
```

*Caption: the contract's position. One surface, implemented once (Gateway), consumed identically by all. The byte path bypasses the API by design — the two arrows from the client are different kinds of traffic (§3.5).*

**Position rules.** (1) The Gateway is the contract's *only* implementation home (D1 §5's decision) — module interfaces behind it are internal (D1 B1) and never leak their shapes into responses (a D4 table column reaches a response only by deliberate mapping in §9, never by serialization default — the classic ORM-leak that turns schemas into accidental APIs). (2) Transport is HTTPS + JSON on web-standard semantics (ADR-0003's Hono foundation aligns; L1 §26 OS3) — no custom binary protocols, no GraphQL (a query language's flexibility is machinery without a driver for a three-flow product; L1 §5 S3), no gRPC (browser-hostile without proxy machinery). (3) D5's clocks bind at this seam: every endpoint below carries its D5 §14 budget class, and contract tests assert response-shape *and* the server-time envelope (D16). **Why the position is drawn this hard:** seams erode from both sides — implementation leaking out (ORM-serialization) and consumers reaching in (private fields); the rules above name both erosions as review-blocking defects (D1 B3/B4's enforcement pattern).

## 5. Contract principles

The binding rules every endpoint in §9–§17 obeys — and every future endpoint must (cited as "C-rules" in reviews):

- **C1 — Resource-oriented, verb-honest.** URLs name resources (nouns, plural: `/v1/jobs`, `/v1/projects`); HTTP methods carry the verb semantics they promise: GET is safe and cacheable, PUT is idempotent, POST creates or triggers, DELETE removes. No `/v1/doThing` RPC-isms. **Why:** web semantics are the one API convention every future consumer, tool, and cache already understands (L1 §26 OS3) — inventing our own verb grammar spends novelty budget on nothing (L1 §5 S1).
- **C2 — Every response is an envelope with stable geography.** Success: the resource (or collection) at top level with reserved metadata keys (`quota`, `request_id`); failure: the §16 error envelope, always the same shape. A consumer can parse any response knowing only its status-code class. **Why:** uniform geography is what lets D7 write one response handler and D16 write one conformance checker (L1 §21 MT3's one-pattern rule at the seam).
- **C3 — Fields are camelCase, times are ISO-8601 UTC with explicit reset-clock exception.** All timestamps UTC (`endedAt`); the *one* deliberate exception: quota reset times additionally carry the IST-anchored local semantics they enforce (D4 §12.1's window) as both an instant and a human-safe field (§15). **Why:** UTC-everywhere kills timezone bug classes; the quota exception exists because the reset clock's *meaning* is IST-lived (the D13 limit card must never lie by timezone — D4's decision surfaced honestly at the seam).
- **C4 — Nothing optional is ambiguous.** Every field is exactly one of: required (always present), optional (may be absent — absence has stated meaning), or nullable (present, may be null — null has stated meaning). Absence and null are never synonyms. **Why:** the absence/null ambiguity is the top JSON contract-drift generator; naming the distinction deletes the bug class (L1 §21's memoryless-maintainer premise — the contract must be unambiguous *cold*).
- **C5 — Identifiers are opaque strings.** `jobId`, `projectId`, `uploadKey` are opaque tokens to consumers — no client may parse structure out of them (D4 §10.1's key internals are *not* contract; a storage-layout change must never break a client). **Why:** ID-parsing clients weld the seam to D4's internals, degrading two exit classes at once (X5's erosion, contract edition).
- **C6 — The contract never requires client trust.** Every server-enforced fact (caps, ownership, validation) is enforced server-side regardless of what the client sends (D1 §14's untrusted-client rule); client-supplied values the server *uses* (idempotency keys, preprocessing claims) are bounded and re-verified (§11, §17). **Why:** L1 §17 SB1 — the contract is a public door, whatever we intend.
- **C7 — Additive evolution is the default shape.** New capabilities arrive as new optional fields, new endpoints, new enum values *only where the contract declared the enum open* (§6.3's rule) — never as repurposed meanings (L1 §27 BC2). Consumers must ignore unknown fields (stated as a conformance requirement, §18). **Why:** this single pair of rules (server adds freely / client ignores freely) is what makes MINOR evolution safe for years.

## 6. Versioning strategy

The regime that keeps promises survivable (L1 §27's scopes, applied):

### 6.1 The version surface

One URL-path major version: `/v1/...`. It changes only on breaking change (the D11 §versioning policy's API dimension; L1 §27 BC3) — expected lifespan: years. No per-endpoint versions, no header-negotiated versions, no date-pinned versions. **Why path-major over alternatives:** visible in every log line and curl reproduction (diagnosability), trivially routable, and the boring industry default (L1 §25 TS5); header/date schemes are elegant machinery for API-first *companies* — surface count we refuse (L1 §5).

### 6.2 What binds when (the compatibility ladder)

Pre-beta: the contract may break freely with same-session client fixes (L1 §27 BC1's freedom) — but every break still updates this document first (D0's docs-lead-code, always). From public beta: `/v1` freezes into the binding regime — breaking changes require `/v2` with a parallel-running deprecation window (both versions served; window length set at the first such event, founder-signed — expected: months). User-data promises bind from the first real user regardless of API version (L1 §27 BC4 outranks API convenience). **Why the beta line:** versioning ceremony before any external consumer exists is process theater (L1 §29 AP-adjacent); the ladder puts the discipline exactly where dependents appear.

### 6.3 Breaking vs additive (the operational test)

**Breaking** (requires `/v2`): removing/renaming a field or endpoint; changing a field's type or semantics; adding a *required* request field; narrowing accepted inputs; changing an error code's meaning; adding values to an enum the contract declared **closed** (job states are closed — D3 §9 R1's machine is the complete list; error codes are closed per catalog version). **Additive** (MINOR, free): new endpoints; new optional request fields; new response fields; new values in enums declared **open** (export preset names, operation parameters' future values). Every enum in §9–§16 carries its open/closed declaration. **Why enums get explicit declarations:** "can this list grow?" is the single most common silent-break vector; declaring it per-enum converts the ambiguity into contract text (C4's philosophy applied to sets).

## 7. Common API conventions

The cross-cutting mechanics every endpoint shares (specified once, inherited everywhere — D0 P5):

- **Base URL and content type.** `https://api.{domain}/v1`; requests and responses are `application/json; charset=utf-8` exclusively (the byte path is not the API, §3.5). Unknown content types → `UNSUPPORTED_MEDIA_TYPE` (§16).
- **Authentication carriage.** Every request carries identity via the `Authorization: Bearer {token}` header — anonymous device token or account session token alike (one carriage mechanism for the whole ladder; D8 defines token internals, §10 defines the contract). Absent/invalid → `AUTH_REQUIRED`/`AUTH_INVALID` (§16). **Why one header for both rungs:** the anonymous→account upgrade (D4 §11.2) must not change the *transport shape* of a single subsequent request — the ladder climbs invisibly at this layer.
- **Request IDs.** Every response carries `requestId` (server-generated, opaque); clients include it in error reports; it joins D10's traces (content-free — L1 §20 OB4). **Why:** the two-person team's 2am debugging currency (L1 §20's premise) — one string connects a user report to its telemetry.
- **Quota echo.** Every response to a *counted* operation — and any response where quota state changed — carries the `quota` envelope block (§15's shape). Uncounted reads may omit it (absence = "unchanged"; C4's stated-meaning rule). **Why in-band rather than a separate endpoint only:** the honest-limits UX (D15 O-3) must never render stale numbers; piggybacking truth on every counted response makes staleness structurally rare while `GET /v1/quota` (§15) covers cold starts.
- **Pagination.** Collections (`/v1/projects` is MVP's only one) use cursor pagination: `?cursor=&limit=` in, `items[]` + `nextCursor` (nullable — null means end) out. No offset pagination anywhere. **Why cursors even at ~5 projects:** the *convention* is set once for every future collection (suite-era lists will be real); offset pagination's page-drift bugs are a known tax we refuse at the convention layer (L1 §21 MT3).
- **Rate-limit signaling.** Requests refused for rate (not quota) reasons return `RATE_LIMITED` with `retryAfterMs` (D8's defense layer surfacing honestly — the client backs off by contract, not by guessing; L1 §19 EH4 applied to abuse defense).
- **Clock discipline.** Every endpoint declares its D5 §14 budget class inline in §9–§15's tables; poll endpoints additionally declare the §14 cadence contract (`minPollIntervalMs` served in job responses — the server *tells* the client the current floor, making cadence tunable without client redeploys; D5 §14's adaptive rule as contract).

## 8. Terminology

Extends D1 §22, D3 §8, D4 §8 glossaries (D0 §30 TM1) with contract vocabulary:

| Term | Definition |
|---|---|
| **Envelope** | C2's stable response geography: resource + reserved metadata keys, or the error shape |
| **Quota echo** | The in-band `quota` block riding counted-operation responses (§7, §15) |
| **Counted operation** | An API action that consumes (or refunds) a cap unit — exactly the D3 §4 operations' submissions |
| **Open/closed enum** | §6.3's declaration: whether new values may arrive additively (open) or only via major version (closed) |
| **Opaque identifier** | C5's rule: an ID whose internal structure is explicitly non-contract |
| **Upload slot** | §11's grant: key + pre-signed PUT + constraints, bound to a future job admission |
| **Poll floor** | The server-served `minPollIntervalMs` — the current minimum wait between job polls (§7, §12) |
| **Deprecation window** | §6.2's parallel-serving period between major versions |
| **Conformance requirement** | A contract rule binding *consumers* (e.g., ignore-unknown-fields), tested in D16 |
| **Contract test** | D16's executable pin of a §9–§17 shape — the drift alarm (§18) |

**Document conventions.** Endpoint specifications in §9–§15 state: method + path, purpose, auth requirement, request shape, response shape, error codes (from §16's catalog only), idempotency class (§17), and D5 budget class — in compact table+prose form rather than exhaustive JSON examples for every case (one canonical example per flow; variants specified by field rules — clarity over bulk, D0 P1). The OpenAPI artifact is generated from this document at build time and CI-diffed against it (§18) — this document remains the single source of truth (D0 P5).

## 9. Resource model

The seam-side view of D4's entities — what exists to consumers, deliberately narrower than what exists in storage (§4's anti-ORM-leak rule):

### 9.1 The resources

| Resource | Backed by (D4) | Seam-visible fields | Never crosses the seam |
|---|---|---|---|
| **Session** | `auth_identities` (+`auth_accounts` when linked) | `identityKind` (`anonymous`\|`account` — closed enum), `accountEmail` (optional: present iff account), `createdAt` | `device_token_hash`, `password_hash`, `oauth_subject`, internal IDs of the other rung |
| **UploadSlot** | Object key allocation (D4 §10.1) | `uploadKey` (opaque, C5), `putUrl`, `putExpiresAt`, `constraints{maxBytes, acceptedTypes[]}` | Key structure, bucket names, prefix semantics |
| **Job** | `jobs` table (D3 §9's machine) | `jobId`, `operation` (open enum: D3 §4's vocabulary), `state` (closed enum: the nine states), `createdAt`, `terminalAt` (nullable), `resultUrl` (optional: present iff `SUCCEEDED`), `progressHint` (optional — §12.3), `minPollIntervalMs`, `error` (optional: present iff `FAILED`, §16's shape) | `idempotency_key` (echoed only at submission), `provider_tag`, `segment_timings`, raw storage keys |
| **Project** | `projects` + `project_objects` | `projectId`, `createdAt`, `lastTouchedAt`, `expiresAt` (computed: the §13.2 window truth), `objects[]{role, getUrl, getExpiresAt}` | `composition_state` internals beyond what the client stored, account internals |
| **Quota** | `usage_counters` + `cap_config` (computed) | §15's shape | Raw counter rows, config history |

**Model rules.** (1) `resultUrl`/`getUrl` are short-lived pre-signed GETs minted at response time (D1 §14's scoping) — clients treat them as ephemeral (re-fetch the resource for a fresh URL; stated conformance requirement). **Why:** URLs-as-capabilities keeps the byte path off the API (§3.5) while the API stays the sole authority on *who may mint them*. (2) `expiresAt` on projects is served, never client-computed — the D13 expiry UI renders server truth (D4 §14.2's honesty extended to the seam; a client computing windows would drift from IST semantics). (3) `progressHint` exists for D3 W3's cold-start honesty (§12.3) — optional because absence must be safe (C4). (4) The `operation` enum is **open** (D1 §21's additivity: future operations arrive additively); the `state` enum is **closed** (D3 §9 R1: a new state is a breaking change by definition — it means the machine changed).

### 9.2 What is deliberately not a resource

No `/v1/users` (the Session *is* the identity surface — there is no user directory to expose or enumerate; D4 §11.3's fences made structural). No `/v1/files` or `/v1/images` (bytes are not API resources — §3.5; the UploadSlot and pre-signed GETs are the only byte-adjacent contract). No `/v1/providers` or admin surfaces (operator concerns are config and console, not public contract — surface minimization, L1 §17). **Why stated:** absent resources are decisions, not oversights (D3 §4.3's absent-list pattern applied to the API).

## 10. Identity and session contract

The ladder's seam (D1 §13, D4 §11) — D8 implements the mechanics; these shapes bind both sides:

### 10.1 `POST /v1/sessions/anonymous` — mint the anonymous rung

| Aspect | Contract |
|---|---|
| Purpose | First-contact identity: issues the device token that makes caps countable and work ownable — the zero-friction door (D15 §20's instant-access convention) |
| Auth | None (this is the bootstrap) |
| Request | `{}` (empty body; no fingerprinting fields accepted — D4 §11.1's fences are contract, not just schema) |
| Response `201` | `{token, session{identityKind:"anonymous", createdAt}, quota}` — token carried thereafter per §7's carriage |
| Errors | `RATE_LIMITED` (bot-mint defense, D8) |
| Idempotency | Naturally non-idempotent (each call mints a fresh identity) — clients call once and persist (conformance requirement; accidental re-mint orphans quota history, so the client rule is part of the contract) |
| D5 class | API-interactive (steady p95 ≤ 400 ms server time) |

**Why a POST, not implicit minting on first request:** an explicit mint gives the client one moment to persist the token durably before any counted operation exists — implicit minting under a flaky first request creates identity churn that pollutes cap fairness (D8's abuse ledger would read noise).

### 10.2 `POST /v1/sessions/account` — sign-up / sign-in (the upgrade's seam)

| Aspect | Contract |
|---|---|
| Purpose | Account creation or login, *linking* the presenting anonymous identity when one is presented — the work-preserving upgrade (D4 §11.2) as one endpoint |
| Auth | Bearer (anonymous token) → upgrade path; none → plain sign-in (returning user, new device) |
| Request | `{method: "password"\|"magic-link"\|"oauth" (closed enum per auth surface), email, credential}` — credential semantics per method (D8 details; the *shape* is fixed here) |
| Response `200/201` | `{token (account session), session{identityKind:"account", accountEmail, createdAt}, quota, upgraded: boolean}` — `upgraded:true` iff an anonymous identity was linked; quota echo shows carried-over remaining (the Brief §6 promise, verifiable in the payload) |
| Errors | `AUTH_INVALID` (bad credential), `VALIDATION_FAILED` (malformed email), `CONFLICT` (email exists with different method — resolution flow per D8), `RATE_LIMITED` |
| Idempotency | Safe-repeat by construction: re-linking an already-linked identity is a no-op returning current state (§17's natural-idempotency class) |
| D5 class | API-interactive |

**Why upgrade-and-signin share one endpoint:** they are one user intention ("become/be my account self") differing only in what the bearer presents — splitting them would force the client to diagnose identity state before calling, duplicating server truth client-side (C6's spirit inverted). The `upgraded` flag gives D13 its "your work came with you" moment without a second round-trip.

### 10.3 `GET /v1/sessions/current` — who am I

| Aspect | Contract |
|---|---|
| Purpose | Session + quota bootstrap on app load (the client's cold-start truth fetch) |
| Auth | Bearer (either rung) |
| Response `200` | `{session, quota}` |
| Errors | `AUTH_REQUIRED`, `AUTH_INVALID` (expired/revoked → client re-bootstraps per D8's rules) |
| Idempotency | Safe (GET) |
| D5 class | API-interactive |

**Why this exists at all** (the client holds the token): the token proves *possession*, not *state* — rung, email, and quota are server facts that change without the client's knowledge (upgrade on another tab, cap reset at midnight, config change). One bootstrap call replaces a class of stale-state bugs.

## 11. Upload contract

The byte path's control plane (D1 §9's front half; §3.5's separation lived):

### 11.1 `POST /v1/uploads` — request an upload slot

| Aspect | Contract |
|---|---|
| Purpose | Grants a scoped, expiring PUT destination for exactly one image — the API's only byte-adjacent act |
| Auth | Bearer (either rung) |
| Request | `{contentType ("image/png"\|"image/jpeg"\|"image/webp" — closed enum at MVP), contentBytes (int — client's post-preprocessing size claim)}` |
| Response `201` | `{uploadKey, putUrl, putExpiresAt, constraints{maxBytes, acceptedTypes[]}}` |
| Errors | `VALIDATION_FAILED` (type not accepted, claimed size over ceiling), `RATE_LIMITED` |
| Idempotency | Non-idempotent by design (each call = fresh slot); slots are cheap and expire unused — no cleanup burden on the client (unused slots die by `putExpiresAt`, and no object means no orphan; D4 §13's scan covers the residue class) |
| D5 class | API-interactive |

**Why slot-then-PUT, not one-shot upload:** restated as contract (D1 §9's decision): the API stays light (no bytes through Node), the PUT is direct-to-storage (D5 §13's segment economics), and the slot's constraints echo lets the client pre-validate honestly (fail fast client-side, C6's re-verification still guarding server-side — the size claim is checked against the actual object at job admission). **Why `contentBytes` is requested at all:** it lets the server refuse over-budget uploads *before* bytes move (saving the user's data plan — L1 §16 CO4 for the *user's* wallet), while remaining untrusted (§17's re-verification).

### 11.2 The PUT itself (contract-adjacent, not an API endpoint)

The client PUTs bytes to `putUrl` with the declared `contentType`. Success/failure semantics are the storage platform's HTTP responses; the API learns of completion only at job submission (§12.1's `uploadKey` reference). Resumability on jittery links is the client's behavior (D7's retry logic against the same slot until expiry — D1 F3's design). **Why the API doesn't confirm uploads:** an upload-confirm endpoint would add a round-trip (D5's segment tax) to learn what job admission must verify anyway (the object's existence and size at §12.1) — one verification, at the moment of consequence (L1 §5 S4's deletion instinct applied to round-trips).

## 12. Job contract (the async pattern)

The hero flow's seam — D3 §9's machine, exposed. This is the pattern every future async operation inherits (L1 §11 AF4's do-it-once).

### 12.1 `POST /v1/jobs` — submit a counted operation

| Aspect | Contract |
|---|---|
| Purpose | Admission (D3 §7 phase 1): cap check-and-consume + job creation, atomically |
| Auth | Bearer (either rung) |
| Request | `{operation ("removeBackground"\|"eraseObject"\|"enhance" — open enum), inputKey (the uploadKey), params (per-operation object: D3 §4.2's parameters, validated per operation), idempotencyKey (client-generated, required — §17's rules)}` |
| Response `202` | `{job (the §9.1 resource, state:"ACCEPTED"→"QUEUED"), quota (the echo: consumed unit visible immediately)}` |
| Errors | `QUOTA_EXCEEDED` (the friendly-limit moment — §15/§16's most designed error), `VALIDATION_FAILED` (unknown operation, bad params, missing upload), `UPLOAD_NOT_FOUND` (key references nothing — PUT never completed or slot expired), `UPLOAD_TOO_LARGE` (actual object exceeds the claim/ceiling — C6's re-verification firing), `RATE_LIMITED` |
| Idempotency | **Keyed** (§17): same `idempotencyKey` within its window returns the original job — never a second admission, never a second cap unit |
| D5 class | API-interactive (the admission segment of D5 §13's tree) |

**Why `202` with the full job resource:** the client's next act is always polling — returning the pollable resource immediately saves the first status round-trip and hands the client its `minPollIntervalMs` floor at birth (D5 §14's cadence contract, seeded at submission).

### 12.2 `GET /v1/jobs/{jobId}` — poll

| Aspect | Contract |
|---|---|
| Purpose | The D1 §9 polling arrow: state + progress + result access |
| Auth | Bearer; job must belong to the presenting identity (else `NOT_FOUND` — not `FORBIDDEN`: existence of others' jobs is not disclosed; D9's enumeration posture) |
| Response `200` | `{job}` — with `resultUrl` present iff `SUCCEEDED`, `error` present iff `FAILED` (refund already applied per D3 R5 — the quota echo rides this response showing it) |
| Errors | `AUTH_REQUIRED`, `NOT_FOUND` |
| Idempotency | Safe (GET) |
| D5 class | API-poll (steady p95 ≤ 200 ms server time — D5 §14's cheap-poll bound) |

**Why polling serves the terminal payload directly** (rather than a separate result endpoint): the poll that discovers `SUCCEEDED` is the moment of need — a second fetch for the URL would tax exactly the D5 delivery segment the mask-first design economizes (D3 RH2). One resource, complete at every state (§3.3's complete-semantics rule).

### 12.3 Progress semantics (`progressHint`)

Optional field, open enum: `"queued"`, `"starting"`, `"processing"`, `"warming"` — a *hint for scene selection* (D13's wait design; D3 W3's cold-start honesty rides `"warming"`), never a percentage (inference doesn't yield honest percentages; a fake progress bar violates L1 §19 EH4). Clients must render sensibly when absent (C4). **Why hints, not stages-as-states:** the state machine (closed enum) is contract-stable truth; hints are UX texture that may evolve additively (open enum) — separating them lets the wait experience improve without breaking changes (§6.3's discipline paying rent).

### 12.4 `POST /v1/jobs/{jobId}/cancel` — user cancellation

| Aspect | Contract |
|---|---|
| Purpose | The user's abort right (D4 §14.1's deletion-outranks-inference, and plain changed-my-mind) |
| Auth | Bearer; owner only (else `NOT_FOUND`, per §12.2's posture) |
| Request | `{}` |
| Response `200` | `{job}` — terminal `FAILED` with `error.code:"CANCELLED"` + refund in the quota echo (cancellation is a refunded failure, not a charged success; L1 §19 EH4's meter honesty) |
| Errors | `NOT_FOUND`, `CONFLICT` (already terminal — response includes current job; safe to race) |
| Idempotency | Safe-repeat (cancelling a cancelled job returns its terminal state) |
| D5 class | API-interactive |

**Why cancel is POST-on-subresource, not DELETE on the job:** the job *record* persists (D4's 30-day operational window — the user aborted the work, not the bookkeeping); DELETE would promise record erasure the contract doesn't perform (verb honesty, C1).

## 13. Project and history contract

The 7-day window's seam (Brief §10; D4 §14.2's semantics served as truth) — account rung only:

### 13.1 `POST /v1/projects` — save the session's work as a project

| Aspect | Contract |
|---|---|
| Purpose | Persists the current edit session into the history window (the sign-in reward, Brief §6) |
| Auth | Bearer (account rung only — anonymous callers get `ACCOUNT_REQUIRED`, the upsell-honest error) |
| Request | `{composition (the client's edit-state document — opaque to the server beyond D4's no-pixels assertion), objectKeys[] (the session's working objects to adopt into `acct/`)}` |
| Response `201` | `{project}` — with `expiresAt` served (the window truth from birth) |
| Errors | `ACCOUNT_REQUIRED`, `VALIDATION_FAILED` (composition too large — bounded document; pixels detected → refused per D4 PP5's tested ban), `UPLOAD_NOT_FOUND` (an objectKey references nothing live), `RATE_LIMITED` |
| Idempotency | Non-idempotent (each save = a project); the client's save UX debounces (D7) — server-side, the ~5-project window makes accidental doubles self-healing (oldest retires) |
| D5 class | API-interactive |

**Why explicit save, not auto-persist:** the anonymous rung's process-and-delete promise (Brief §10) means persistence must be a *chosen* act — auto-persisting a signed-in user's every session would quietly convert the workbench into the vault we promised not to be (D4 §14.2's posture; consent-shaped persistence, L1 §7's ladder).

### 13.2 `GET /v1/projects` — list the window

| Aspect | Contract |
|---|---|
| Purpose | The history view's data: what's saved, what expires when |
| Auth | Bearer (account) |
| Request | Cursor pagination per §7 (`?cursor=&limit=`, default limit covers the whole ~5-project window in one page) |
| Response `200` | `{items[] (project resources, newest-touched first), nextCursor (nullable)}` |
| Errors | `ACCOUNT_REQUIRED` |
| Idempotency | Safe (GET) |
| D5 class | API-interactive |

### 13.3 `GET /v1/projects/{projectId}` — open a project

| Aspect | Contract |
|---|---|
| Purpose | Re-open saved work: composition + fresh object URLs |
| Auth | Bearer (account); owner only (`NOT_FOUND` posture per §12.2) |
| Response `200` | `{project (full: composition + objects[] with fresh getUrls)}` — **opening touches the window**: `lastTouchedAt` updates, `expiresAt` re-arms (D4 §14.2's re-armable clock — the served `expiresAt` reflects it immediately) |
| Errors | `ACCOUNT_REQUIRED`, `NOT_FOUND` (including expired-and-swept — gone is gone, honestly; the error's meaning covers both never-existed and promise-kept-deletion) |
| Idempotency | Safe-with-side-effect (the touch) — deliberately: reading your work *is* using it; a separate touch endpoint would be ceremony (L1 §5) |
| D5 class | API-interactive |

**Why open-touches-the-clock is contract, not implementation detail:** the client renders `expiresAt` (D13's expiry UI); if touching were invisible, the UI would show stale doom on every open — the side effect is the *feature* (D4 §14.2's engagement-rewarding clock), so the contract names it.

## 14. Deletion contract

The erasure rights' seam (D4 §14's machinery, invoked) — synchronous semantics as promised:

### 14.1 `DELETE /v1/projects/{projectId}` — delete one project

| Aspect | Contract |
|---|---|
| Purpose | Instant single-project erasure (Brief §10's "delete instantly") |
| Auth | Bearer (account); owner only (`NOT_FOUND` posture) |
| Response `204` | Empty — returned only after storage confirms (D4 §14.1's synchronous promise: the `204` *is* the receipt) |
| Errors | `ACCOUNT_REQUIRED`, `NOT_FOUND` (already gone = promise already kept — deleting the deleted is success-shaped, but the honest code says it wasn't found) |
| Idempotency | Safe-repeat (second DELETE → `NOT_FOUND`, no harm — §17's class) |
| D5 class | API-deletion (p95 ≤ 2 s server time — the synchronous-storage allowance, D5 §14's dedicated row) |

### 14.2 `DELETE /v1/sessions/current/content` — anonymous session erasure

| Aspect | Contract |
|---|---|
| Purpose | The anonymous rung's instant-delete right (D4 §14.1) — everything this identity uploaded, now |
| Auth | Bearer (anonymous or account — works for both; for accounts it clears *session* content, not saved projects) |
| Response `204` | After storage confirms; running jobs for those objects are cancelled first (D3's cancellation, refunds applied) |
| Errors | `AUTH_REQUIRED` |
| Idempotency | Safe-repeat (nothing left → still `204`; emptiness is the goal state, not an error) |
| D5 class | API-deletion |

### 14.3 `DELETE /v1/accounts/current` — the full cascade

| Aspect | Contract |
|---|---|
| Purpose | Account erasure: D4 §14.1's complete cascade (projects, identity, counters, account row) |
| Auth | Bearer (account) + `{confirmEmail}` in body matching the account (a deliberate second factor of *intent* — irreversibility deserves one typed confirmation; D13 designs the ceremony) |
| Response `200` | `{deleted: true, retained: ["auditLines", "aggregateTelemetry"]}` — the honest-remainder statement (D4 §14.1's "what survives," served as data so D13's confirmation screen states it exactly) |
| Errors | `ACCOUNT_REQUIRED`, `VALIDATION_FAILED` (confirmEmail mismatch), `RATE_LIMITED` |
| Idempotency | Terminal (the bearer dies with the account — a repeat presents an invalid token: `AUTH_INVALID`) |
| D5 class | API-deletion |

**Why the `retained` field exists:** the deletion promise's honest edge (D4 §16.4) belongs *in the receipt*, not buried in policy prose — a user who deletes everything is told, in the response, precisely what content-free residue remains (L1 §29 AP15 as API design; D15 O-5's checkable-promise positioning delivered at the moment of maximum scrutiny).

## 15. Quota and limits surface

The honest-limits data supply (D15 O-3; Brief §7's ladder) — the shape that rides every counted response (§7's echo) and stands alone:

### 15.1 The `quota` shape (the echo block and the resource)

```json
{
  "quota": {
    "capPerDay": 5,
    "consumedToday": 3,
    "remainingToday": 2,
    "resetsAt": "2026-07-20T18:30:00Z",
    "resetsAtLocal": "midnight IST",
    "identityKind": "anonymous",
    "upgradeCapPerDay": 20
  }
}
```

Field rules: `capPerDay`/`remainingToday` are the *current config truth* (D4 §12.1's config-at-check semantics — a cap change mid-day surfaces on the next echo, never silently); `resetsAt` is the UTC instant of the IST midnight boundary (C3's exception: both machine-precise and meaning-honest); `resetsAtLocal` is the *one* human-safe string in the API — a fixed vocabulary token (`"midnight IST"` — closed enum, not free prose; §3.4's no-strings rule bent exactly this far because the reset clock's lived meaning is the product's honesty centerpiece, and letting clients derive it re-opens the timezone lie); `upgradeCapPerDay` is present iff `identityKind:"anonymous"` (the ladder's next rung, visible at every echo — the conversion surface as data, D15 O-3, never as nagging: rendering frequency is D13's judgment).

### 15.2 `GET /v1/quota` — standalone quota read

| Aspect | Contract |
|---|---|
| Purpose | Cold-start and pre-flight truth (app load renders the limit UI before any counted call) |
| Auth | Bearer (either rung) |
| Response `200` | `{quota}` |
| Errors | `AUTH_REQUIRED` |
| Idempotency | Safe (GET) |
| D5 class | API-poll (cheap by design — the client may refresh it on visibility changes) |

**Why both echo and endpoint:** the echo keeps truth fresh through activity (no polling burden during use); the endpoint covers the idle-open-tab crossing midnight and the cold load — two staleness classes, each closed by the cheaper mechanism (D5's poll economics; L1 §5's one-job-each shapes).

## 16. Error catalog

The closed vocabulary (§6.3: closed enum per catalog version — additions are MINOR *only* because consumers must treat unknown codes as `INTERNAL`-class per §18's conformance rule; semantic changes to existing codes are breaking). The envelope, always:

```json
{
  "error": {
    "code": "QUOTA_EXCEEDED",
    "requestId": "req_...",
    "retryable": false,
    "retryAfterMs": null,
    "details": { "quota": { } }
  }
}
```

`code`: the catalog key (machine truth); `retryable` + `retryAfterMs`: the client's programmatic instruction (no client ever *decides* retryability — it reads it; L1 §19 EH3's policy-not-string-matching, delivered as data); `details`: per-code structured payload (stated per row below; never prose). No `message` field exists — D13 owns all human words (§3.4).

| Code | HTTP | Meaning | User-facing intent (D13 renders) | Retry policy | Why it exists |
|---|---|---|---|---|---|
| `AUTH_REQUIRED` | 401 | No bearer presented | Silent re-bootstrap (mint/login), never an error scene | Retryable after re-auth | The bootstrap signal — distinct from rejection so clients self-heal without alarming users |
| `AUTH_INVALID` | 401 | Bearer expired/revoked/malformed | Session-renewal flow; account rung: re-login invitation | Retryable after re-auth | Expiry is routine, not exceptional — its own code keeps renewal logic clean (D8's rotation rides this) |
| `ACCOUNT_REQUIRED` | 403 | Anonymous rung called an account-only surface | The honest upsell card (projects need an account — Brief §6's ladder, stated plainly) | Not retryable (until upgrade) | The ladder's boundary as a *designed moment*, not a generic 403 — D15 O-3's conversion honesty |
| `QUOTA_EXCEEDED` | 429 | Daily cap consumed (D4 §12's counter truth) | **The friendly limit card**: count, reset clock, upgrade path (D1 F7's scene) — the most designed non-error in the product | Not retryable until `details.quota.resetsAt` | The business model's boundary, shaped as help not punishment (Brief §7; D15 §17's demand-a-tool-not-a-demo) |
| `RATE_LIMITED` | 429 | Request *rate* defense tripped (D8) — distinct from quota | Invisible where possible: client backs off per `retryAfterMs`; persistent → gentle "slow down" | Retryable after `retryAfterMs` | Abuse defense must never masquerade as the quota moment — conflating them would make the limit card lie (two 429s, two codes, deliberately) |
| `VALIDATION_FAILED` | 400 | Request shape/content invalid | Field-level correction UX; `details.fields[]{path, rule}` names each violation | Not retryable unchanged | One code for all input rejection keeps the catalog small; the structured `fields` carries the specificity (C4's precision without code proliferation) |
| `UPLOAD_NOT_FOUND` | 404 | `inputKey` resolves to no live object | Re-upload invitation ("that image didn't finish uploading") | Retryable after re-upload | Distinct from generic 404: the *fix* differs (re-PUT, not re-fetch) — codes exist to select recovery paths (§3.1) |
| `UPLOAD_TOO_LARGE` | 413 | Actual object exceeds ceiling (C6's re-verification) | Preprocessing hint ("try a smaller image") — D7's downscale should prevent this; its appearance signals a client bug or bypass | Not retryable unchanged | The trust-but-verify boundary made visible; its telemetry rate is a client-health metric (D10) |
| `NOT_FOUND` | 404 | Resource absent *or* not yours (§12.2's posture) | Context-appropriate gone-ness (expired project: the promise-kept framing, D13) | Not retryable | One code for absent-and-unauthorized starves enumeration attacks (D9) while staying honest — "not found *for you*" is true in both cases |
| `CONFLICT` | 409 | State precludes the act (already-terminal cancel; email-exists variant per §10.2) | Flow-specific resolution (the current state rides `details`) | Not retryable unchanged | Race-safety's honest surface: concurrent tabs and double-taps deserve designed outcomes, not 500s (L1 §14) |
| `UNSUPPORTED_MEDIA_TYPE` | 415 | Non-JSON request body (§7) | Should never surface to users (client bug class) | Not retryable | The contract's own hygiene boundary; its rate is a client-defect alarm |
| `SERVICE_BUSY` | 503 | Fail-closed states: counter store down (D1 F6), queue refusing (D1 §17's backpressure) | The honest-pause scene: "AI edits are briefly unavailable — your work is safe" (D1 F6's designed UX; local editing continues) | Retryable after `retryAfterMs` (server-set, backoff-shaped) | Fail-closed needs a *calm* surface distinct from failure — this is degradation-by-design speaking (L1 §14 RE3), not an incident leaking |
| `INTERNAL` | 500 | Unmapped server fault | Generic safe-failure scene + `requestId` for report | Retryable (bounded, jittered) | The honest residual — everything unforeseen lands here *visibly* (Sentry-alarmed, D10) rather than leaking stack traces (D9) |

**Catalog rules.** (1) Thirteen codes, complete — a new failure mode either maps to an existing code's semantics or justifies a MINOR addition (with the unknown-code conformance rule protecting old clients). **Why small:** every code is a D13 scene, a D16 test, and a D7 handler — the catalog's size is a triple-surface budget (L1 §5). (2) `QUOTA_EXCEEDED` vs `RATE_LIMITED` vs `SERVICE_BUSY` — three 4xx/5xx siblings kept strictly distinct because they drive *opposite* UX: celebrate-the-ladder, back-off-silently, reassure-and-pause. Collapsing them is the classic API sin this catalog exists to prevent (§3.1's worst-day design). (3) Every code's `details` shape is contract (stated above where non-empty) — details are data for scenes, never overflow prose (§3.4).

## 17. Idempotency and retry semantics

The reliability layer that makes jittery-network clients correct by construction (D15 L-7's duty; D1 DF5's flow rule, now precise):

### 17.1 The three idempotency classes

Every endpoint above declares exactly one:

| Class | Meaning | Endpoints |
|---|---|---|
| **Safe** | No state change; repeat freely (HTTP-semantic GETs) | §10.3, §12.2, §13.2, §13.3*, §15.2 |
| **Safe-repeat** | State-changing, but repetition converges to the same outcome without side-effect accumulation | §10.2 (re-link no-op), §12.4 (cancel-the-cancelled), §14.1/§14.2 (delete-the-deleted) |
| **Keyed** | Repetition is deduplicated by client-supplied `idempotencyKey` — the strongest guarantee, for the operations where accidental repetition costs money or meaning | §12.1 (job submission — the counted operation) |

*§13.3's window-touch side effect repeats benignly (re-touching re-arms the same clock — convergent by design).

Non-idempotent endpoints (§10.1's mint, §11.1's slot, §13.1's save) each carry their stated client rule and their harmlessness argument — non-idempotency is permitted only where repetition is either client-prevented or self-healing (the §13.1 window, the §11.1 expiry). **Why classes, not per-endpoint prose:** retry logic is written once in D7 against the class, not thirteen times against endpoints (L1 §21 MT3) — and D16 tests the class contract generically.

### 17.2 Keyed idempotency mechanics (§12.1's contract)

- **Key format:** client-generated opaque string, 16–128 chars (UUID recommended, not required); scope: per identity (two users' identical keys never collide — the key joins the identity in the uniqueness constraint, D4 §9's `idempotency_key` column semantics).
- **Window:** 24 hours from first submission (covers any plausible retry storm including overnight tab resurrections; expired keys are forgotten — a re-submission after 24 h is honestly a new job).
- **Match behavior:** same key within window → `202` with the *original* job resource (whatever its current state — a retry of a submission whose job already `SUCCEEDED` returns the succeeded job; the client's retry loop self-heals into the result). No cap unit is consumed on match (D3 R3's admission-uniqueness, delivered).
- **Mismatch behavior:** same key, *different* request body → `CONFLICT` (the key names an intention; changing the intention under the same key is a client defect surfaced honestly, never silently honored either way).
- **Why client-generated keys:** only the client knows what constitutes "the same intention retried" versus "a new intention" (two taps on Remove Background *are* two intentions; one tap with three network retries is one) — the entity that owns intention owns the key (the industry-settled pattern, L1 §25 TS5).

### 17.3 Retry rules (the client's contract-side obligations)

Conformance requirements (§18 tests them): (1) Retries follow `retryable`/`retryAfterMs` from §16's envelope — never client-invented policy per code. (2) Retryable-class retries use jittered exponential backoff with a bounded attempt count (D7 implements; the *bound* is the conformance point — unbounded retry loops are a self-DDoS; L1 §14 RE5). (3) `POST /v1/jobs` retries reuse the original `idempotencyKey` (the entire point of §17.2); all other POST retries follow their class rules. (4) Poll cadence honors `minPollIntervalMs` (D5 §14's floor as consumer duty). **Why client obligations live in a server contract:** the seam has two sides — a contract that only binds the server invites clients that defeat its guarantees (retry storms, poll floods); naming consumer duties makes D16's conformance suite two-sided (§18).

## 18. Contract testing and conformance

How this document stays true (L1 §22 TE4's contracts-are-tested; the drift alarm):

- **CT1 — The spec pins the server.** D16's contract suite exercises every endpoint above: shape assertions (fields, types, optionality per C4's tri-state), status codes, error envelope geometry, enum closure (a response containing an undeclared `state` value fails the suite), quota-echo presence rules, and idempotency-class behavior (keyed dedup, safe-repeat convergence, mismatch `CONFLICT`). The suite runs on every merge (D11's pipeline) — a server change that drifts from this document fails CI before it ships (L1 §11 AF3's enforcement arm).
- **CT2 — The spec pins the client.** Consumer-conformance tests (D7's suite, D16-specified): unknown-field tolerance (C7), unknown-error-code fallback (§16's rule), retry discipline (§17.3's bounds and floors), ephemeral-URL handling (§9.1's re-fetch rule), token persistence (§10.1's client rule). **Why both sides:** a contract tested one-sided drifts from the untested side — the suite is the seam's mirror, both faces polished (§17.3's rationale).
- **CT3 — The generated artifact is diffed, never trusted.** The OpenAPI file (§2's build artifact) is regenerated in CI and diffed against the committed version — an uncommitted drift (someone changed shapes in code without changing this document first) fails the build. **Why this direction:** docs-lead-code is D0's constitution (DC1); CT3 is its mechanical enforcement at the seam where drift is most tempting.
- **CT4 — Budget classes are asserted.** Each endpoint's D5 class rides the contract tests as a server-time assertion under test conditions (steady-state envelope, not cold — D5 §14's regime discipline); breaches surface as perf-stage failures, not contract failures (routed to D5 §18's machinery). **Why here at all:** the clock is part of the promise (§4's position rule 3) — a contract honored slowly is half-honored.
- **CT5 — The catalog is exercised, not just declared.** Every §16 code has at least one test that *induces* it (including `SERVICE_BUSY` via fail-closed simulation and `INTERNAL` via fault injection) and asserts its envelope, `retryable` flag, and details shape. **Why:** error paths untested are error paths undesigned (L1 §22 TE3) — and the catalog is the UX's foundation (D13 renders what these tests prove exists).

## 19. Failure modes and risk updates

### 19.1 Contract-layer failure modes

| # | Failure | Designed behavior | Where designed |
|---|---|---|---|
| C-F1 | Client retries a submission after network loss mid-response | Keyed idempotency returns the original job; no double admission, no double charge | §17.2; D4 §12's atomic counter |
| C-F2 | Two tabs race the same action (cancel, delete, save) | Safe-repeat convergence or `CONFLICT` with current state — every race has a designed outcome | §17.1; §12.4/§14's classes |
| C-F3 | Poll storm (buggy client, impatient loop) | `minPollIntervalMs` floor + `RATE_LIMITED` backpressure; poll endpoint's cheapness bounds damage | §7, §12.2; D8's limiter |
| C-F4 | Stale quota rendering (idle tab crosses midnight) | Echo-on-activity + standalone endpoint on visibility; server truth always wins on next contact | §15's dual mechanism |
| C-F5 | Client parses an ID's structure and breaks on layout change | C5's opacity rule + CT2's conformance tests catch the parse dependency in *our* client; external future consumers inherit the documented rule | §5 C5, §18 CT2 |
| C-F6 | Server adds a field old clients don't know | C7's ignore-unknown conformance — additive evolution is safe by tested rule | §5 C7, §18 CT2 |
| C-F7 | Unknown error code reaches an old client | §16's fallback rule: render as `INTERNAL`-class safe scene; never crash, never blank | §16, §18 CT2 |
| C-F8 | Expired pre-signed URL used (slow client, backgrounded tab) | Storage's 4xx → client re-fetches the resource for a fresh URL (§9.1's ephemerality rule); one designed recovery, no API change | §9.1; D7's handler |
| C-F9 | Contract drift between doc and code | CT3's CI diff fails the merge — drift cannot ship | §18 CT3 |
| C-F10 | Breaking change needed post-beta | §6.2's ladder: `/v2` + deprecation window + parallel serving — expensive by design, never silent | §6 |

### 19.2 Risk register updates (L4 intake on approval)

- **New: R-D6-1 — Contract-test coverage lag** (Technical): the suite (CT1–CT5) is the seam's entire safety net; build-phase pressure to ship endpoints before their tests would convert the contract into prose. *Mitigation:* D12's definition-of-done makes contract tests part of every endpoint's completion (L1 §31's tested-clause); CT3's diff gate catches the doc-code seam even when tests lag. Probability M / Impact M / Owner: Claude.
- **R-D5-1 linkage:** §12's poll and admission budget classes inherit the provider-floor risk — if S1/S2 spikes force D5 §13 loosening, the `minPollIntervalMs` seeding and `SERVICE_BUSY` thresholds adjust via config, not contract change (the contract's clock-independence holding as designed).

## 20. Decisions summary and downstream consumption

| # | Decision | Rationale anchor | Consumed by |
|---|---|---|---|
| D6-1 | One `/v1` path-major version; beta-line compatibility ladder; per-enum open/closed declarations | §6; L1 §27 | D7, D11 (versioning policy), future consumers |
| D6-2 | Envelope geography with in-band quota echo; no user-facing strings in API | §5 C2, §7, §15; D15 O-3 | D7 (one handler), D13 (renders codes) |
| D6-3 | Five-resource model with anti-leak field mapping; deliberate non-resources | §9; D1 B3/B4 | D7, D9 (surface inventory), D16 |
| D6-4 | One-endpoint identity ladder (`sessions/account` handles upgrade + sign-in); explicit anonymous mint | §10; D4 §11.2 | D8 (implements), D13 (upgrade moment) |
| D6-5 | Slot-then-PUT upload with untrusted-claim re-verification; no upload-confirm round-trip | §11; D1 A6, C6 | D7 (upload logic), D9 (validation), D5 (segments) |
| D6-6 | Job pattern: 202-with-resource, poll-serves-result, hints-not-percentages, cancel-as-refunded-failure | §12; D3 §9 | D7, D13 (wait scenes), D16 |
| D6-7 | Explicit save (no auto-persist); open-touches-clock as named contract | §13; D4 §14.2 | D7, D13 (expiry UI) |
| D6-8 | Synchronous deletion receipts; `retained` field as honest-remainder statement | §14; D4 §14.1, L1 §29 AP15 | D13 (ceremonies), privacy policy |
| D6-9 | Thirteen-code closed catalog with `retryable`-as-data; three-sibling 429/503 distinction | §16; L1 §19 | D13 (every scene), D7 (one retry engine), D16 CT5 |
| D6-10 | Three idempotency classes; client-generated keys, 24 h window, mismatch-`CONFLICT` | §17; D1 DF5 | D7, D16, D4 (key column) |
| D6-11 | Two-sided conformance testing + doc-code CI diff | §18; L1 §22 TE4 | D16 (suites), D11 (gates) |

**Deliberately left open:** token internals, rotation, and abuse thresholds (D8); per-endpoint validation depth (D9's specs); all human-facing copy for every code and scene (D13); the OpenAPI artifact's tooling (implementation-time, CT3-governed); push/webhook channels (future MINOR per D1 §9's polling decision).

## 21. Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 0.1.0 | Draft — awaiting founder approval | — | 2026-07-20 | Initial complete draft; first Phase 2 contract document |

## 22. Changelog

- **v0.1.0 (2026-07-20)** — Initial complete draft of D6, the API contract. Five-commitment philosophy (worst-day design; no privileged consumers; small-surface complete-semantics; server truth/client rendering; meaning-not-bytes). Architectural position with anti-leak rules and transport decisions (HTTP+JSON, no GraphQL/gRPC). Seven contract principles C1–C7 (verb honesty, envelope geography, tri-state field discipline, opaque IDs, zero client trust, additive-default evolution). Versioning: path-major `/v1`, beta-line compatibility ladder, operational breaking-vs-additive test with per-enum open/closed declarations. Common conventions: bearer carriage across the identity ladder, request IDs, in-band quota echo, cursor pagination, rate signaling, served poll floors. Five-resource model with deliberate non-resources. Full endpoint contracts: identity (anonymous mint, one-endpoint upgrade/sign-in with `upgraded` flag, session bootstrap), upload (slot-then-PUT, claim re-verification), jobs (keyed-idempotent submission, poll-serves-result, honest progress hints, cancel-as-refunded-failure), projects (explicit save, window listing, open-touches-clock), deletion (synchronous receipts, honest-remainder field, full cascade with intent confirmation), quota (echo shape with IST-honest reset semantics + standalone read). Thirteen-code closed error catalog with retryability-as-data and the three-sibling 429/503 distinction. Three idempotency classes with keyed mechanics (24 h window, per-identity scope, mismatch-CONFLICT) and client-side retry obligations. Two-sided conformance machinery (CT1–CT5) including the doc-code CI diff. Ten contract-layer failure modes; one new L4 risk. Eleven decisions summarized with downstream consumers. Written under D0 standards, L1 principles, and D1–D5's architecture; awaiting founder review.

END OF D6

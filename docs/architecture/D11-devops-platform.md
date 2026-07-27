# D11 — Development & Operations Platform

> **How code becomes a running promise.** This document defines EditFree's complete development and operations platform: environments, configuration, the CI/CD pipeline with its budget gates, deployment and rollback, release versioning, secrets custody, and the runbooks that make a two-person team's operations boring. Boring deploys are the goal — every rule below exists to make shipping uneventful.

| Field | Value |
|---|---|
| **Document ID** | D11 |
| **Title** | Development & Operations Platform |
| **Type** | Execution (numbered) |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 3 — Execution |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [D0 Documentation Standards](D0-documentation-standards.md) · [L1 Engineering Principles](../living/L1-engineering-principles.md) · [D1 System Architecture](D1-system-overview.md) · [D2 Tech Stack & ADRs](D2-tech-stack.md) (esp. ADR-0009, ADR-0011) · [D4 Data & Privacy](D4-data-privacy.md) · [D5 Performance Budgets](D5-performance-budgets.md) · [D6 API Contracts](D6-api-contracts.md) · [D9 State & Data Flow](D9-state-data-flow.md) · [D10 Observability](D10-observability.md) |
| **Downstream** | D12 (milestones ride this pipeline) · D16 (tests execute in these stages) · D13 (preview deploys are the design-review surface) · L3/L4 (ops debt and risk intake) |
| **Last updated** | 2026-07-20 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [DevOps philosophy](#2-devops-philosophy)
3. [Environment model](#3-environment-model)
4. [Configuration architecture](#4-configuration-architecture)
5. [Environment ownership](#5-environment-ownership)

*(Table of contents extends as subsequent parts of this document are drafted.)*

---

## 1. Purpose

### 1.1 Why D11 exists

Every document before this one designs *what runs*; D11 designs *how it gets there and stays healthy*. For a two-person team, operations is the discipline most likely to be improvised — and improvised operations is how solo projects die embarrassing deaths: the Friday deploy that broke production with no rollback, the secret pasted into a repo, the config drift that made "works locally" a lie, the manual step forgotten in week six (the Architecture Plan named manual-deploy error the most common self-inflicted outage in small teams). D11 exists to make every one of those a structural impossibility rather than a discipline hope: automated pipelines with blocking gates (D5 §18.1's enforcement home), immutable builds promoted across environments, one-command rollback, and config/secrets custody with exactly one door. It is also the founder's operational window: preview deployments are the review workflow (ADR-0009's decision — the founder reviews by clicking a link, not by running code).

### 1.2 Relationships

**With D1–D10 (the designs this platform serves):** D1's two deployables (static client + backend container) define what ships; ADR-0009/0011 chose where and through what (Pages-class CDN, container host, GitHub Actions); D4 defines the data whose custody the environments must respect (production data never leaves production — §3's policies); D5's gates run *in* this pipeline (§CI parts); D6's contract tests and CT3's doc-code diff are pipeline stages; D10's alerts route through channels this document configures, and deployments emit the deploy-marker events D10's post-deploy verification reads. **With D12–D16 (the documents that ride it):** D12's milestones assume this pipeline exists from the first build week (the walking skeleton deploys through it); D16's suites are the pipeline's test stages (D11 owns *when/where* tests run; D16 owns *what* they are); D13's design reviews happen on preview URLs; D14's prompts target these conventions ("deploy" means this document's deploy).

### 1.3 Scope

The complete platform: environment model and lifecycle; configuration architecture (build-time/runtime/secrets, validation, hierarchy); ownership per surface; the CI/CD pipeline (stages, gates, timing budget); deployment mechanics per deployable (client, backend, migrations); release versioning (SemVer policy, naming, changelog format, breaking-change policy — the Architecture Plan's folded-in versioning mandate); rollback runbooks; secrets management; operational runbooks (incident basics, backup/restore drills — D4 §17's operations); the launch-day checklist; failure modes and governance.

### 1.4 Non-goals

No Kubernetes/orchestration (one container, one host — L1 §29 AP1); no infrastructure-as-code framework at MVP (the infrastructure is ~six vendor dashboards' worth of config, captured as documented setup runbooks + config exports — IaC tooling is machinery without a driver at this surface count; revisited if surface count grows, L2-logged); no multi-region/multi-cloud operations (D1 §17's anti-goals); no on-call rotation machinery (two people, schedule-based response — D10 §9.2's honest shape); no separate ops team assumptions anywhere (every runbook is written for the team we are: one founder who clicks and one AI who executes).

### 1.5 Operating assumptions

(1) GitHub is the change source of truth: nothing reaches any deployed environment except through the repository (ADR-0011; the D0 docs live there too — one history). (2) The free tiers hold per D2's verification gates (S2/S3's spikes harden the named hosts; this document's mechanics are host-portable by the container/static seams — ADR-0009's architecture). (3) Claude executes operations through sessions; the founder executes through dashboards and approval clicks — every runbook marks which actor does what. (4) Traffic is D2 §4.3's scale: operational designs assume hundreds of users, not thousands (the D5 capacity ladder governs growth response).

## 2. DevOps philosophy

Ten permanent principles:

### DP1 — Repeatability

**Rule:** every operational act — build, deploy, rollback, restore, environment creation — is a documented, deterministic procedure producing the same result every run; no operation exists only in someone's memory.
**Rationale:** the memoryless maintainer premise (L1 §21) applies doubly to operations, where mistakes cost outages, not review comments.
**Long-term consequence:** the runbook set (§operations parts) is the ops team; onboarding any future collaborator to operations is reading, not apprenticeship; 3am recovery (should it ever come) follows a checklist, not adrenaline.

### DP2 — Automation over ceremony

**Rule:** anything done more than twice is automated (pipeline stages, checks, version stamping); anything automated is observable (the pipeline reports what it did); manual steps that survive are *deliberate* controls (founder approval clicks), never forgotten toil.
**Rationale:** manual repetition is where solo-team errors breed (§1.1's death list); but automation theater (automating rare, cheap acts) spends complexity budget for nothing (L1 §5).
**Long-term consequence:** the human acts remaining in the release path are exactly the judgment acts (approve, verify, decide) — everything mechanical is mechanical.

### DP3 — Immutable builds, promoted not rebuilt

**Rule:** an artifact (client bundle, container image) is built once from a commit, identity-stamped (commit SHA + version), and *promoted* through environments unchanged; no environment rebuilds from source.
**Rationale:** rebuild-per-environment is how "passed in preview, broke in production" happens (dependency drift, cache differences); promotion makes what-you-tested what-you-shipped (L1 §26's container standard is the mechanism).
**Long-term consequence:** every production incident's first question — "exactly what is running?" — has a one-lookup answer (the artifact's stamp); rollback is re-promotion of a known artifact, not a rebuild gamble.

### DP4 — Environment parity with owned differences

**Rule:** environments differ only in declared dimensions (config values, data, scale) — never in architecture, dependency versions, or code paths; every difference is listed in the §4 config matrix (the drift-visible discipline).
**Rationale:** undeclared differences are where environment-specific bugs hide (D2's ADR-0009 risk: config drift between environments — the named mitigation is this rule).
**Long-term consequence:** "works in preview" predicts production; environment-specific mysteries are config-matrix lookups.

### DP5 — Least privilege everywhere

**Rule:** every credential (deploy keys, vendor tokens, DB credentials) is scoped to its single purpose and environment (L1 §17 SB2); no shared super-credentials; production credentials never exist in non-production contexts.
**Rationale:** a leaked scoped key is a contained incident; a leaked master key is a company-ending one (D9's original charter, now operational).
**Long-term consequence:** the blast radius of any single leak is enumerable in advance (§secrets parts' custody table).

### DP6 — Small deployments, always shippable

**Rule:** deploys are small and frequent (per-merge to preview; founder-gated to production); main is always deployable (the gates guarantee it); no long-lived divergence between main and production.
**Rationale:** deploy size is risk size — small changes have small diagnoses and small rollbacks (Linear's shippable-slice discipline, operational edition; D12's milestone rhythm depends on it).
**Long-term consequence:** shipping stays unfrightening forever; the "big scary release" never evolves.

### DP7 — Fast rollback as a first-class path

**Rule:** every deploy has a tested, one-command (or one-click) rollback to the previous artifact; rollback is rehearsed (X3's cheap-drill discipline), not theoretical; data migrations are expand-contract so code rollback never strands data (L1 §28 MG2).
**Rationale:** the ability to undo converts deploy anxiety into deploy routine (L1 §24 DP1's reversibility, operational edition); an unrehearsed rollback is a hope, not a path (L1 §29 AP15).
**Long-term consequence:** the honest worst case of most bad deploys is minutes of degradation, not hours of surgery.

### DP8 — Observable deployments

**Rule:** every deploy emits its marker (D10's deploy events: version, artifact stamp, environment, actor); post-deploy verification is automatic (probes + error-rate watch over the fresh window — D10 §9's conditions armed with deploy context); a deploy isn't *done* until its verification window passes.
**Rationale:** the deploy that breaks production quietly is the one that costs a day; deploy-correlated observability makes regressions same-hour discoveries (D5 §17.3's post-deploy synthetics).
**Long-term consequence:** "did the deploy cause this?" is a timestamp join, not an investigation.

### DP9 — Documentation-first operations

**Rule:** operational procedures are written before they're needed (runbooks precede incidents; the restore drill precedes the loss); executed procedures log what happened (the ops log — L2's operational sibling, lightweight); changed procedures update their runbook in the same unit (L1 §23 DC3).
**Rationale:** DC1's documents-before-code, extended to operations — the moment of crisis is the worst moment to design the response (L1 §14 RE2's expected-failure philosophy applied to ourselves).
**Long-term consequence:** operational knowledge survives every session boundary and every future team change.

### DP10 — Reproducibility to the roots

**Rule:** the entire platform state is reconstructible from: the repository (code + docs + pipeline definitions), the config exports (§4's versioned snapshots), the secrets custody (§secrets' inventory — values re-issuable from vendors), and the runbooks (vendor-dashboard setup procedures). The reconstruction drill (a paper walkthrough at minimum) runs quarterly with the established rhythm.
**Rationale:** the bus-factor-one reality (L4's standing risk) means the platform must be rebuildable by instruction-following alone; reproducibility is also the ultimate vendor-exit insurance (D2 §22's map assumes the surrounding platform re-establishes cleanly).
**Long-term consequence:** no vendor, laptop, or account is a single point of unrecoverable failure.

## 3. Environment model

### 3.1 The environments

EditFree runs **four** environments — Local, Preview, Staging-slot, Production — deliberately not five: a standing shared "development" server environment is omitted (its purpose — integration against real services — is served by preview deployments per branch, cheaper and drift-free; a standing dev environment at our team size is a parity liability that rots — DP4's enemy). Staging is a *slot*, not a standing environment: the production-candidate verification stop, materialized per release, not continuously running (free-tier economics — L1 §16; a standing staging doubles infrastructure for a two-person review cadence that doesn't need it).

| | **Local** | **Preview** | **Staging-slot** | **Production** |
|---|---|---|---|---|
| **Purpose** | Development + fast tests | Per-branch integration review: the founder's design-review surface (D13), Claude's integration check | Production-candidate final verification (the release's dress rehearsal) | The product |
| **Users** | Claude (sessions) | Founder + Claude (via preview URLs) | Founder + Claude | Real creators |
| **Data policy** | Synthetic/fixture data only; local throwaway DB | Synthetic + seeded fixtures; **never production data** (D4's custody — production data never leaves production, absolutely) | Synthetic + migration-rehearsal copies (anonymized-by-construction: our production data's C1 content is in storage, not the DB — DB rehearsal copies contain references and system data only, D4 §3.3's separation paying off) | Real data under D4's full regime |
| **Secrets policy** | Dev-tier secrets (separate vendor projects/keys where offered; dummy providers via fakes elsewhere) | Preview-tier scoped keys (test buckets, test DB branch, sandbox-class provider keys) | Production-shaped secrets *except* live provider spend keys where a test tier exists | Production secrets, sole custody (§secrets) |
| **Logging/monitoring** | Console + SM3 buffer (D10 §3's debug class) | Environment-tagged into sinks or muted (D10 §8's environment rule) | Environment-tagged, full pipeline active (the observability dress rehearsal) | Full D10 regime |
| **Deployment source** | Working tree | Every push to a PR branch (automatic) | The release candidate artifact (promoted from preview's commit — DP3) | The *same* artifact, founder-gated (§deploy parts) |
| **Allowed operations** | Everything (it's local) | Deploy/destroy per branch lifecycle; no manual mutation of shared state | Migration rehearsal, restore drills, load smoke; destroyed/reset after verification | Runbook-governed operations only; no ad-hoc mutation (every production touch is a logged procedure — DP9) |

### 3.2 Environment lifecycle

```mermaid
graph LR
    subgraph BRANCH["Per-branch (ephemeral)"]
        P1["PR opened → preview deploys"]
        P2["Pushes → preview updates"]
        P3["PR merged/closed → preview destroyed"]
        P1 --> P2 --> P3
    end
    subgraph RELEASE["Per-release (transient)"]
        S1["Release cut → artifact promoted to staging-slot"]
        S2["Verification pass (checklist + D10 watch)"]
        S3["Founder approves → same artifact → production"]
        S4["Slot reset"]
        S1 --> S2 --> S3 --> S4
    end
    subgraph PROD["Continuous"]
        PR1["Production serves"]
        PR2["Post-deploy verification window (DP8)"]
        PR3["Rollback path armed (previous artifact retained)"]
        S3 --> PR2 --> PR1
        PR3 -.-> PR1
    end
```

*Caption: previews live and die with branches (no standing drift surface); the staging-slot materializes per release and resets; production receives only staged, founder-approved artifacts with the previous artifact held for rollback.*

### 3.3 Environment rules

- **EN1 — Production data stays in production.** No export, no "quick copy to debug," no preview against real data — the debugging path for data-shaped bugs is D10's signals + synthetic reproduction (the requestId join exists for exactly this — D6 §7). **Why:** D4's promises (deletion clocks, custody) cannot follow data into casual copies; one leaked debug-copy defeats the entire clock machinery. The *one* exception: §3.1's staging migration-rehearsal copies (references-only by construction), governed by the restore-drill runbook.
- **EN2 — Preview is the review surface, not a sandbox-for-state.** Preview environments are stateless-by-lifecycle (destroyed with the branch); anything worth keeping is code, fixtures, or documentation — never preview-environment state. **Why:** state accumulating in previews is drift accumulating (DP4).
- **EN3 — Environment identity is explicit everywhere.** Every deployed surface knows and reports its environment (the D10 environment tag; the client shows a non-production banner outside production — a D13 surface); no artifact behaves differently *by detecting* its environment beyond reading its config (DP4 — differences are config, never code branches on environment name). **Why:** environment-conditional code paths are parity's termites.

## 4. Configuration architecture

### 4.1 The configuration classes

| Class | Examples | Bound at | Lives in | Changed by |
|---|---|---|---|---|
| **Build-time config** | Bundle targets, chunk map (D7 §14), token compilation (D8 §12.5), API base URL per environment | Artifact build | Repository (checked-in per-environment files — no secrets ever) | PR (the normal review path) |
| **Runtime config (platform)** | Host settings, scaling knobs (worker count — D1 §17), region bindings | Deploy/console | Vendor dashboards + the config export snapshots | Runbook procedure (logged) |
| **Runtime config (application)** | Cap values (D4 §12's `cap_config`), chain order (D3 §10), quota guards, sampling rates (D10 SA1), poll floors (D6 §12.1) | Live reads | **The database** (D4 PP6's versioned config tables) | The config-change runbook: founder-approved where product-facing (caps), logged always (append-history — D4's audit) |
| **Secrets** | Vendor keys, DB URLs, signing keys | Injection at deploy | Host secret stores only (§secrets parts) | The secrets runbook (rotation, issuance) |

**Why the four-class split:** each class has a different change velocity, actor, and risk — collapsing them (the .env-with-everything anti-pattern) gives every change the *worst* class's risk. The application-runtime class is the architecture's designed valve (Brief §7's tunable-without-deploy mandate, D1 A8): cap changes, chain reorders, and shed rates move at operational speed with database-audit history, never waiting on a deploy cycle.

### 4.2 The configuration hierarchy

```mermaid
graph TB
    DEF["1 — Committed defaults<br/>(the repository's per-environment config files:<br/>sane, safe, reviewable)"]
    ENV["2 — Environment injection<br/>(host-provided env vars: endpoints, scaled values —<br/>the §3.1 matrix's declared differences)"]
    SEC["3 — Secret injection<br/>(host secret stores → env at boot;<br/>never in files, never in images — DP5)"]
    RT["4 — Runtime config reads<br/>(the database's versioned config —<br/>highest precedence for its owned keys)"]
    DEF --> ENV --> SEC --> RT
```

*Caption: precedence flows downward — later layers override earlier for their owned keys. Each key belongs to exactly one class (no key resolvable from two layers — ambiguity is the config bug factory).*

### 4.3 Configuration rules

- **CF1 — Validated at boot, fail-fast.** The backend validates its complete config surface at startup (typed schema — ADR-0001's compiler culture applied to config): missing/malformed → refuse to start with a named error (a half-configured server serving is worse than a down one — D1 F6's fail-closed spirit). The client validates its build-time config at build (CI fails on incomplete environment files).
- **CF2 — Every key is owned and documented.** The config matrix (this document's living annex, per-key: class, owner, environments, default, validation rule) is the single inventory; an undocumented key is a defect (D4 PP1's registry pattern). **Why:** config sprawl is invisible until the key nobody remembers breaks the deploy nobody expects.
- **CF3 — Versioning per class.** Build-time: versioned with the code (it's in the repo). Platform-runtime: config exports snapshot per change (the reproducibility input — DP10). Application-runtime: the database's append-history (D4 PP6 — who, what, when, forever). Secrets: rotation events logged (never values — D0 §32).
- **CF4 — Defaults are safe, overrides are declared.** Committed defaults must be production-safe-if-accidentally-used (conservative caps, sampling on, debug off) — the fail-safe direction; environment overrides appear in the matrix or don't exist (DP4's declared-differences law).
- **CF5 — No config reads outside the config surface.** Application code reads config through one typed module (the config seam — D7 CB-style single door, server edition); scattered `process.env` reads are lint-banned. **Why:** the seam is where validation, documentation, and the hierarchy's precedence live; bypass reads bypass all three.

## 5. Environment ownership

| Surface | Owner (operational authority) | Responsibilities | Boundaries | Change authority |
|---|---|---|---|---|
| **Frontend (client artifact + CDN)** | Claude (operations) · founder (release approval) | Build integrity, CDN config, preview lifecycle, cache/invalidation correctness | Never touches backend config; static-only (no server logic in CDN functions at MVP — L1 §5) | Deploys: pipeline-automatic (preview) / founder-gated (production); CDN settings: runbook + log |
| **Backend (container + host)** | Claude · founder (release approval) | Image builds, host config, scaling knobs, deploy/rollback execution | One container, one host account; no ad-hoc processes beside it | Same gating as frontend; host settings: runbook + config export |
| **Database (Postgres)** | Claude (operations) · founder (data-affecting decisions) | Migration execution (expand-contract — L1 §28), backup verification (D4 §17's drills), connection custody, the config tables' integrity | Schema changes only through migration files in the repo (no console DDL — ever); data mutation only through the application or logged runbook procedures | Migrations: ride the release pipeline; restore/repair: runbook with founder awareness |
| **AI providers (the chain)** | Claude (operational) · **founder (chain order — D3 R1's signed reorders)** | Adapter config, quota-guard values, warm-probe settings, benchmark cadence, provider onboarding execution (D3 §16's checklist) | Providers touched only through the seam's config; no manual provider-dashboard mutations outside the runbook | Chain membership/order: founder-signed (D3's law); operational knobs (timeouts, probes): Claude + log |
| **Storage (S3-compatible)** | Claude · founder (lifecycle-rule changes — they're promise-bearing) | Bucket provisioning per D4 §10, lifecycle/TTL rule configuration + quarterly verification (D4 §13.4), pre-signed URL scope settings | The two-bucket-class layout (D4 §5) is fixed; new prefixes are D4 amendments first | TTL rules: founder-aware (the public promise quotes them — D4 §13.1); operational settings: Claude + log |
| **Monitoring (sinks + probes + alerts)** | Claude (primary — D10 §12's ownership) · founder (P1 routing changes) | Sink config, probe sets, alert conditions + thresholds, dashboard upkeep, the D10 OG-6 quarterly pass | Alert conditions live in code with tests (D10 OG-7); sink dashboards reproducible from documented queries | Threshold tuning: Claude + log; alert routing/priority changes: founder-aware |
| **CI (Actions + gates)** | Claude | Pipeline definition (in-repo), gate integrity (D5 §18.1's no-skip law), minutes-budget stewardship (ADR-0011), cache strategy | The pipeline definition is code (PR-reviewed like code); no gate disabling outside D5 BC4's signed exception path | Pipeline changes: PR (the normal path — the pipeline reviews its own changes); gate policy changes: founder-signed (they're D5 amendments) |

**Ownership laws:** (1) Every production change traces to an actor and a record (PR, runbook log entry, or config history — no anonymous mutations anywhere; DP9). (2) The founder's authority points are exactly the judgment surfaces: release approval, chain order, cap values, TTL/promise-bearing rules, alert routing, gate policy — the product-shaped decisions (D0 §38's decision-ownership, operational edition); everything mechanical is Claude's execution under runbooks. (3) Vendor-dashboard access follows least privilege (DP5): the founder holds account ownership (the business owns its accounts); Claude's session access operates through scoped tokens where vendors support them (the §secrets custody detail).

## 6. CI/CD architecture

### 6.1 Pipeline philosophy

One pipeline definition, in-repo, reviewed as code (§5's CI row). The pipeline's job: convert a commit into either a *verified artifact* or a *named failure* — nothing in between (no "passed with warnings" limbo). Total-time budget: **≤10 minutes to full verification** (the Architecture Plan's bar; ADR-0011's minutes economics) — achieved by stage parallelism and aggressive caching, not by skipping (D5's perf stage owns ≤3 of those minutes per its self-budget). Stages fail fast and fail *specifically* (the failing stage names its defect class — diagnosability at the pipeline, D5 §18.1's per-row pattern).

### 6.2 Triggers and workflows

| Trigger | Workflow | Outcome |
|---|---|---|
| **Push to PR branch** | Full verification + preview deploy | Preview URL on the PR (the founder-review surface); budget report comment (D5 §17.1) |
| **PR merge to main** | Full verification + artifact build + stamp | The release-candidate artifact in the registry; main stays always-deployable (DP6) |
| **Release cut** (manual: Claude proposes, founder approves — §release parts) | Promote artifact → staging-slot → verification checklist → founder approval → production | A versioned production release with deploy markers (DP8) |
| **Scheduled (nightly)** | The slow suite: full e2e, benchmark run (D3 §15.5's weekly cadence rides this scheduler), dependency audit, full-bucket storage scan (monthly — D4 §13.2) | Reports + alerts on regression (never blocks a human — scheduled work informs) |
| **Docs-only changes** | Docs verification lane (link checks, D0 conventions) — skips build/test stages | Fast docs merges (the D0 workflow's speed; path-filtered) |

**Branch behavior:** short-lived feature branches off main (DP6); no develop/release branch structure (git-flow ceremony without a driver at two people — L1 §5); main is protected (merges only through green PRs — the gates are the protection).

### 6.3 The stages

| # | Stage | Purpose | Inputs | Outputs | Failure behavior | Owner |
|---|---|---|---|---|---|---|
| 1 | **Checkout + setup** | Reproducible workspace | Commit SHA | Pinned toolchain workspace | Infra-retry once; then fail (environment, not code) | CI |
| 2 | **Dependency install** | Exact dependency tree | Lockfile | `node_modules` (cached) | Fail: lockfile drift = defect (no auto-resolution — L1 §21 MT5's deliberate updates) | CI |
| 3 | **Cache strategy** (cross-cutting) | The ≤10-min budget's engine | Lockfile hash, toolchain keys | Restored dependency/build caches | Cache miss = slower run, never wrong run (caches are keyed by content hash — DP1's determinism) | CI |
| 4 | **Type check** | ADR-0001's compiler as first verifier | Source | Pass/fail + errors | **Block** (the cheapest gate catches the most — runs first among checks) | Claude |
| 5 | **Lint + boundaries** | Style + the architecture laws (D7 CT-C1's imports, D9's bans, D8's tier rules, CF5's config-read ban) | Source | Pass/fail + named violations | **Block** (boundary violations are architecture defects, not style nits) | Claude |
| 6 | **Format validation** | One format, no debates | Source | Pass/fail | **Block** (auto-fixable locally; CI only verifies) | Claude |
| 7 | **Unit tests** | The fast tier (engine, stores, selectors, pipeline logic — D16's base) | Source + fixtures | Pass/fail + failure names | **Block** | Claude |
| 8 | **Integration tests** | Module seams: actions-over-fakes (D9 §14), adapter conformance (D3 §6.5), API module tests | Source + fakes | Pass/fail | **Block** | Claude |
| 9 | **Contract tests** | D6 CT1/CT2's two-sided pins + CT3's doc-code diff (the OpenAPI regeneration compare) | Source + D6's spec | Pass/fail + drift diff | **Block** (drift cannot ship — D6 §18) | Claude |
| 10 | **Build** | The artifacts: client bundle + container image | Verified source + build config | Stamped artifacts (§8's identity) | **Block** | CI |
| 11 | **Bundle analysis** | Per-chunk accounting (D7 LS4's map) | Client artifact | The budget report (per-chunk deltas vs main) | Report always; feeds stage 12 | D5 |
| 12 | **Performance budget gate** | D5 §18.1: byte rows exact; load/interaction rows on the emulated binding pair (±10% band) | Artifacts + throttle profiles | Pass/warn/fail per row | **Block on hard-limit breach** (no skip flags — D5's law); warn-in-band reported | D5 |
| 13 | **A11y + privacy conformance** | D8 TS-4's axe-class + structural assertions; the privacy families (D7 CT-C3, D9 §14's persistence, D10 §13's schema/forbidden-fields) | Built client + test surfaces | Pass/fail | **Block** (privacy at gate severity — D10 §13's law; a11y failures are build failures — D8 TS-4) | D8/D10 |
| 14 | **Security scanning** | Dependency audit (known-vuln check per L1 §17 SB5) + secret-pattern scan on the diff (the paste-catch net) | Lockfile + diff | Pass/fail + advisories | **Block on secret-pattern hit** (always); dependency advisories: block on critical-class, report otherwise (triage via the L3/L4 path) | Claude |
| 15 | **Artifact registration** | Identity + storage (§8) | Stamped artifacts | Registry entries (image registry + CDN-ready bundle) | Block (an unverifiable artifact is no artifact) | CI |
| 16 | **Deploy (per trigger)** | Preview auto / production gated (§9's flows) | Registered artifact + environment config | Running environment + deploy marker (DP8) | §9's per-flow recovery | Claude (execution), founder (production gate) |
| 17 | **Post-deploy verification** | The DP8 window: probes green, error rates nominal, deploy-tagged D10 watch | Deploy marker + D10 signals | Verified/regressed verdict | Regressed → the rollback runbook (§9); the deploy is not *done* until this passes | Claude |

**Artifact signing note:** at MVP, integrity = registry-held digests (the container digest, the bundle's content hash in the deploy record — §8.3's verification); cryptographic signing infrastructure (sigstore-class) is deliberate omission — one team, one registry, digest-verified promotion covers the threat model (L1 §5; the L3 register notes it for the suite era's supply-chain posture).

### 6.4 The pipeline picture

```mermaid
graph LR
    subgraph VERIFY["Verification (parallel where independent — the 10-min budget)"]
        TC["4 Type"] & LI["5 Lint/bounds"] & FM["6 Format"] --> UT["7 Unit"]
        UT --> IT["8 Integration"] --> CT["9 Contract"]
    end
    CO["1–3 Checkout/deps/cache"] --> VERIFY
    CT --> BU["10 Build"]
    BU --> BA["11 Bundle analysis"] --> PG["12 Perf gate"]
    BU --> AP["13 A11y+privacy"]
    BU --> SS["14 Security"]
    PG & AP & SS --> AR["15 Register artifact"]
    AR -->|"PR trigger"| PV["16a Preview deploy"]
    AR -->|"release trigger"| ST["16b Staging-slot → founder gate → production"]
    PV & ST --> PDV["17 Post-deploy verification"]
```

*Caption: checks parallelize inside the verification block; everything downstream of build is gate-serial. The founder's approval sits exactly once, between staging verification and production.*

## 7. Quality gates

The blocking set — each gate's contract (consolidating stages 4–17's block conditions into the governance view):

| Gate | Blocking condition | Pass criteria | Failure action | Override policy |
|---|---|---|---|---|
| **Compilation** | Any build error | Clean build, all artifacts produced | Fix; no partial artifacts exist | None (uncompilable is unshippable — no override exists) |
| **Type safety** | Any type error (strict mode — ADR-0001) | Zero errors | Fix at source (no `any`-suppression sprawl — suppressions are lint-counted and reviewed) | None |
| **Lint/boundaries** | Rule violations incl. architecture laws (D7/D8/D9's lint-enforced families) | Zero errors | Fix; boundary violations may not downgrade to warnings | Rule *changes* via PR (visible); per-instance disables carry a justification comment (lint-counted) |
| **Tests** | Any failure in unit/integration/contract tiers | Green suites | Fix the defect or the test (a wrong test is a defect too); flaky tests: fix-or-delete same week (L1 §22 TE5) | None for failures; *quarantine* (skip-with-issue) allowed ≤1 week for a named flake under investigation, visible in the report |
| **Performance** | D5 hard-limit breach (bytes exact; timing beyond band) | All rows within limits | The change shrinks, or D5 §19 BC4's signed exception (founder + L3 debt entry + repayment plan) | **BC4 only** — the one designed override in the system, expensive by design |
| **Accessibility** | D8 TS-4 failures (axe-class + structural) | Clean pass on changed surfaces | Fix (primitives' inherited correctness makes most fixes tier-local) | None (the a11y floor doesn't negotiate — D8 P8) |
| **Security** | Secret-pattern hit; critical-class dependency advisory | Clean diff + no critical advisories | Secret: purge + rotate (the §secrets incident runbook — a committed secret is compromised, full stop); advisory: patch or pin | Secret: none, ever. Advisory: founder-aware deferral with L4 entry (documented risk acceptance — D0 §37) |
| **Documentation** | CT3's doc-code drift (D6's diff); D0 convention failures on docs-lane changes | Spec and code agree; docs conventions hold | Update the document first, then the code (DC1's direction) | None (docs-lead-code is the constitution — D0) |
| **Contract validation** | CT1/CT2 failures (shape, enum closure, conformance duties) | Both sides pin green | Fix the drifting side | None |
| **Observability verification** | D10 §13's families: schema conformance, emission presence on changed obligations, forbidden-field assertions | Signals verified | Fix emission/schema | None (a blind spot merged is OB-F8's failure mode invited) |

**Gate law:** overrides that exist are *named, signed, and logged* (BC4's shape — the exception is more expensive than compliance); gates that "temporarily" relax without that path are the erosion D5 §18.1 bans (`skip-perf` flags don't exist; commenting out a gate stage is a governance violation caught at PR review — the pipeline definition is reviewed code).

## 8. Artifact management

### 8.1 Build identity

Every artifact carries: **version** (the release's SemVer when cut; `0.0.0-main.{sha}` for main builds), **commit SHA** (the full provenance pointer), **build metadata** (pipeline run ID, built-at UTC, toolchain versions), and the **content digest** (image digest / bundle hash — the integrity anchor). The stamp is embedded (the client exposes it at a build-info endpoint-equivalent; the container labels carry it; D10's deploy markers quote it) — "what exactly is running?" is always one lookup (DP3's consequence).

### 8.2 Lifecycle

```mermaid
graph LR
    B["Built (stage 10)<br/>stamped + digested"] --> R["Registered (stage 15)<br/>image registry / bundle store"]
    R --> PV["Preview-deployed<br/>(per-branch, ephemeral)"]
    R --> RC["Release candidate<br/>(main's latest registered)"]
    RC --> SG["Staged<br/>(the slot's dress rehearsal)"]
    SG --> PD["Production-deployed<br/>(founder-gated)"]
    PD --> PR["Previous<br/>(the armed rollback — retained)"]
    PR --> EX["Expired<br/>(retention window passed)"]
```

**Retention:** production-deployed artifacts + their immediate predecessors: retained for the rollback horizon (the last N releases — config, weeks-class); main builds: registry-window retention (the free registry's economics — ADR-0011's stewardship); preview builds: destroyed with their branches (EN2). **Promotion:** always the *registered artifact by digest* (DP3 — staging deploys the digest main built; production deploys the digest staging verified; no re-build anywhere in the promotion path). **Integrity verification:** every deploy re-checks the digest against the registry before activation (a mismatched artifact aborts the deploy — tamper/corruption caught at the door); the §6.3 signing note bounds this at MVP's threat model.

## 9. Deployment flow

### 9.1 Frontend deployment (the static path)

**Sequence:** registered bundle → CDN upload (new version directory — immutable paths) → atomic alias flip (the CDN's deploy activation) → cache validation (hashed asset names make stale-cache impossible for changed files; the HTML shell's short TTL carries the flip). **Preconditions:** all gates green; production: founder approval. **Verification:** probe fetch of the shell + build-info check (the deployed stamp matches the intended digest) + D5's post-deploy synthetic (the India-vantage load check). **Rollback:** alias re-flip to the previous version directory (seconds; the old bundle never left the CDN). **Failure recovery:** a failed upload/flip leaves the previous version serving (the flip is the last act — nothing partial ever serves); a failed verification triggers the re-flip.

### 9.2 Backend deployment (the container path)

**Sequence:** registered image (by digest) → host deploy (new instance boots) → boot validation passes (CF1's fail-fast — config + migrations-current check) → health endpoint green → traffic cutover (the host's release mechanism) → old instance drains and stops. **Preconditions:** gates green; **pending migrations already applied** (§9.3's order — code that needs schema N deploys only after N exists; the expand-contract guarantee makes old code + new schema safe, L1 §28); production: founder approval. **Verification:** the DP8 window — health probes, error-rate watch (deploy-tagged, D10), a synthetic hero-journey transaction against production (the end-to-end pulse — D5 §17.3's class). **Rollback:** re-deploy the previous digest (one command — the host re-activates the prior image); schema stays (expand-contract means previous code runs against the expanded schema by design). **Failure recovery:** boot-validation failure → the new instance never takes traffic (the old one keeps serving — the deploy simply fails); verification-window regression → rollback runbook + the incident note (DP9's ops log).

### 9.3 Database migration deployment

**Sequence (the expand-contract discipline, operationalized):** migration files ride the release PR (repo-reviewed DDL — §5's no-console-DDL law) → staging-slot rehearsal (the migration runs against the rehearsal copy — D4 §17 BR3's drill doubling as the release check) → production apply (the runbook: pre-migration backup point confirmed → apply → verify counts/shape checks) → *then* the backend deploy that uses it (§9.2's precondition). **Contract phases** (removing old columns/tables) deploy only after the release using the new shape has verified + one full rollback horizon has passed (the previous release must remain rollback-viable against the schema — DP7's data guarantee). **Verification:** migration checksums match staging's rehearsal; post-apply assertions (row counts, constraint spot-checks — the migration file declares its own verification queries). **Rollback:** *forward-only* (L1 §28 MG3's lossless discipline; D9 §11.4's philosophy server-side): a bad migration is corrected by a new migration, never by down-scripts against production data (down-scripts exist for local/preview convenience only — production reversal risks the exact data loss the discipline prevents); the pre-migration backup is the catastrophic-case floor (D4 §17's restore runbook). **Failure recovery:** apply-failure mid-migration → transactional DDL means clean abort where Postgres supports it (our migrations are written to be transaction-wrapped — a migration that can't be is split until it can); the release halts (code needing the schema never deploys — the precondition chain holds).

### 9.4 AI configuration deployment (the chain's operational path)

Chain order, quota guards, warm-probe settings, and cap values deploy through the **application-runtime config path** (§4.1's database class) — *not* through the artifact pipeline (no deploy needed — D1 A8's mandate). **Sequence:** the config-change runbook: proposed change + reason → founder approval where product-facing (caps, chain order — §5's authority map) → append to the config history (D4 PP6) → live within the config-read cadence → verification: the D10 watch on the affected series (a cap change watches quota events; a chain reorder watches fall-through + latency series; D3 §15.4's benchmark comparison for membership changes). **Rollback:** append the previous values as a new config version (the history never rewrites — rollback is roll-forward to old values, audit-visible). **Failure recovery:** config-validation rejects malformed values at write (CF1's typed schema covers the config tables); a live value causing regressions rolls forward to previous within minutes (the fastest rollback in the system — by design: the knobs that tune the business model move at operational speed with full history, Brief §7's lever delivered).

## 10. Secrets management

### 10.1 Secret classification

| Class | Examples | Owner | Lifetime | Rotation policy | Exposure risk | Recovery procedure |
|---|---|---|---|---|---|---|
| **S-1 Provider spend keys** | AI platform keys, storage keys | Founder (account) · Claude (operational use via injection) | Until rotation | Quarterly + on any suspicion + on the §11 compromise runbook's trigger | **Highest** — a leak burns quota/creates spend (L1 §16 CO7's nightmare) | Revoke at vendor → re-issue → update host secret store → redeploy-inject (minutes; the §11 runbook) |
| **S-2 Data credentials** | Postgres URLs, backup-location credentials | Founder · Claude (operational) | Until rotation | Quarterly + on suspicion | High — data custody (D4's whole regime) | Vendor-side credential reset → secret store update → boot-validation confirms (CF1) |
| **S-3 Signing/crypto material** | Device-token signing keys (D4 §11.1), pre-signed URL credentials | Claude (generated) · founder (custody awareness) | Long-lived with planned rotation | Semi-annual planned (token-signing rotation invalidates anonymous sessions — scheduled with user-impact awareness; D8's re-mint flow absorbs it) | High — forgery potential (D6's auth carriage) | Generate new → dual-validity window (old verifies, new signs) → retire old (the standard key-roll pattern) |
| **S-4 Pipeline/deploy tokens** | GitHub→host deploy tokens, registry credentials | Claude (operational) | Until rotation | Quarterly | Medium — deploy-path abuse (mitigated by branch protection + founder production gate) | Re-issue at vendor → update Actions secrets |
| **S-5 Sink keys** | PostHog/Sentry/prober tokens | Claude | Until rotation | Annual (low-privilege writes) | Low — signal pollution at worst (content-free by schema — D10 OP4) | Re-issue → secret store update |

### 10.2 Custody architecture

```mermaid
graph TB
    subgraph ISSUE["Issuance (vendor dashboards)"]
        V["Vendor consoles<br/>(founder-owned accounts — §5's law)"]
    end
    subgraph STORE["Storage (the only doors)"]
        HS["Host secret stores<br/>(backend env injection — §4.2 layer 3)"]
        GA["GitHub Actions secrets<br/>(pipeline-scoped)"]
        FV["Founder's vault<br/>(account-recovery custody: the master list of WHERE secrets live —<br/>never the values in docs/repo; a password-manager-class store)"]
    end
    subgraph USE["Consumption"]
        BE["Backend boot (CF1-validated env)"]
        CI["Pipeline stages (scoped per stage)"]
    end
    V -->|"issue, scoped per DP5"| HS & GA
    V -.->|"custody map (locations, not values)"| FV
    HS --> BE
    GA --> CI
```

*Caption: secrets flow vendor → store → injection; the founder's vault holds the custody map and account recovery, never operational values in parallel. No secret ever exists in: the repository, documents, images, logs, telemetry (D0 §32; D10 PE2), local files beyond session-scoped injection, or chat surfaces.*

### 10.3 Lifecycle rules

- **SM1 — Generation at the vendor or by strong randomness** (S-3's keys: generated cryptographically, never derived or reused); every secret scoped to its narrowest purpose and environment at issuance (DP5 — production S-1 keys have preview-tier siblings, never shared use).
- **SM2 — The inventory is locations-and-metadata, never values.** The secrets inventory (this document's annex): each secret's class, location(s), scope, issue date, last rotation, rotation due — auditable custody without value exposure (the D0 §32 discipline made operational).
- **SM3 — Rotation is a runbook, rehearsed.** Each class's rotation procedure is written and drilled once before launch (X3's cheap-rehearsal discipline — a rotation never performed is a recovery never tested); rotations log to the ops log (dates + actor, never values).
- **SM4 — Revocation beats investigation.** On any suspicion (a pattern-scan hit, an anomalous burn signal, a vendor breach notice): revoke first, investigate second (the §11 compromise runbook — S-1/S-2 classes especially; a burned hour of investigation with a live leaked key is quota/data walking out).
- **SM5 — Environment separation is absolute.** Production values exist only in production's injection path (§3.1's matrix); no "temporarily use the prod key in preview"; the classes' preview-tier siblings exist precisely so this never tempts (DP5).
- **SM6 — Access audit rides the quarterly rhythm.** The OG-6-class review includes: inventory vs reality (do the listed locations still hold exactly these secrets?), rotation-due sweep, vendor-side access-log spot-check where offered, and the custody map's currency (D3/D4/D10's quarterly calendar — one rhythm, all hygiene).

## 11. Operational runbooks

The standing set — each written for its worst reader (stressed, mid-incident — DP9). Format per runbook: trigger → preconditions → steps (actor-marked: [F]ounder / [C]laude) → verification → recovery → escalation → review note.

| Runbook | Trigger | Core steps (compressed — the full procedures live as the runbook annex) | Verification | Escalation |
|---|---|---|---|---|
| **RB-1 Normal deployment** | Release cut approved | [C] promote artifact → staging-slot → checklist pass → [F] approve → [C] §9's per-deployable sequence → DP8 window | Post-deploy verification green (stage 17) | Regression → RB-2 |
| **RB-2 Emergency rollback** | DP8 regression / P1 alert post-deploy | [C] identify scope (client/backend/config) → execute the §9 rollback for that path (alias re-flip / previous digest / config roll-forward) → verify probes + error rates → [F] informed same-session | Previous-version behavior restored; deploy marker for the rollback emitted | If rollback doesn't clear it → RB-12 (incident) — the fault predates the deploy |
| **RB-3 Failed deployment** | Stage 16 failure (boot validation, flip failure) | [C] confirm old version still serving (§9's designs guarantee it) → read the named failure → fix-forward on a branch → normal pipeline | Old version serving throughout; no partial state | Repeated failures → pipeline integrity check (§14's modes) |
| **RB-4 Failed migration** | §9.3 apply failure / post-apply assertion failure | [C] transactional abort confirmed → assess: correct-forward migration (the standard path) or restore-point decision → [F] aware before any restore-path choice | Schema state = known version; assertions green | Data-affecting decisions → [F] authority (§5); corruption suspicion → RB-13 |
| **RB-5 AI provider outage** | D10 chain alerts (fall-through spike, link breaker open) | [C] confirm via provider status + probe → chain absorbs (D3's design — verify fallback serving) → if primary-link outage persists: config-demote the link (§9.4) → benchmark-verify on recovery before re-promotion (D3 §15.4) | Jobs completing via fallback; park-rate nominal | All-links outage → D1 F2's designed degradation + [F] informed (product-visible) |
| **RB-6 Storage outage** | Probe failures / D1 F5's signals | [C] confirm scope (read/write/both) → D1 F5's designed behavior holds (local editing continues, honest scenes) → vendor status watch → recovery: verify lifecycle rules intact post-outage (D4 §13.4's spot-check) | Upload/delivery restored; TTL rules confirmed live | Extended outage → the storage exit assessment (D2 §22's row + X4 triggers) — [F] decision |
| **RB-7 Database outage** | Health checks / D1 F6's signals | [C] confirm → F6's fail-closed holds (counted ops refuse politely; local editing lives) → vendor status → on recovery: counter reconciliation + config-table integrity check | Full function restored; no phantom quota consumed (fail-closed's guarantee verified) | Extended → restore-from-backup decision ([F] aware — RB-14's path) |
| **RB-8 CDN outage** | Client-shell probe failures | [C] confirm (distinguish CDN vs DNS) → vendor status → the client is static: worst case is unreachability, never corruption → recovery is vendor-side | Shell loads from India vantage | Extended → the client-host exit is the cheapest in the map (D2 §22) — re-target per its row |
| **RB-9 Secret compromise** | Pattern-scan hit / anomalous burn / vendor notice | [C] **revoke now** (SM4) → rotate per class (§10.1's recovery column) → redeploy/inject → assess exposure window via audit trails → [F] informed immediately; D4 §16's breach-duty assessment if data-adjacent | New credentials live; anomalous activity ceased | Data-exposure suspicion → RB-12 at P1 + the D4 §16.2 notification path |
| **RB-10 Monitoring outage** | Sink failures (OB-F1) / prober down | [C] confirm which layer (sink vs prober vs our emitters) → OB-F1's designed tolerance (product unaffected) → restore/wait per vendor → backfill *not* attempted (honest gaps — D10's law) | Signals flowing; gap window noted in the ops log | Blind-flying beyond a session → manual health checks on the §12 cadence until restored |
| **RB-11 Vendor account/access loss** | Lockout, account issue at any vendor | [F] account recovery via the vault's custody map (§10.2) → [C] verify service continuity meanwhile (most losses don't stop serving) → post-recovery: access audit (SM6's check, off-cycle) | Access restored; inventory reconciled | Unrecoverable account → the vendor's exit runbook (D2 §22) at emergency cadence |

## 12. Incident response

### 12.1 Severity and ownership

Incidents inherit D10 §9.2's priority language: **P1** (product down / promise broken — the hero journey fails, or a privacy/promise mechanism is breached), **P2** (degraded / runway threat), **P3** (hygiene / trajectory). Response ownership: **Claude executes** (diagnosis, runbooks, fixes) and **the founder decides** (product-visible trade-offs, spend, disclosure, vendor exits — §5's judgment surfaces); both informed always at P1 (same-session), founder-informed at P2 (daily digest window), P3 rides the weekly review (D10's routing, now with response semantics).

### 12.2 The incident lifecycle

```mermaid
stateDiagram-v2
    [*] --> Detected: alert / probe / user report / review finding
    Detected --> Assessed: severity assigned (P1–P3) + scope named
    Assessed --> Responding: runbook selected (§11) or improvised-with-log (DP9's exception path — logged as it happens)
    Responding --> Mitigated: user impact ended (rollback, failover, config valve)
    Mitigated --> Resolved: root cause addressed (fix-forward, vendor recovery)
    Resolved --> Reviewed: the postmortem note (§12.4)
    Reviewed --> [*]
    Responding --> Escalated: founder decision needed (authority surface hit)
    Escalated --> Responding: decision made
```

### 12.3 Communication and timeline expectations

Internal: the incident thread (one channel — D10 §9.2's routing) carries detection→resolution with timestamps (the ops log's raw material). External (users): P1 incidents lasting beyond the honest-scene threshold get the status surface's acknowledgment (a D13 surface — plain language, no theater; the D1 F-table's designed scenes carry the in-product truth meanwhile). Timeline *expectations* (not SLAs — L1 §29 AP15): P1 mitigation same-day (the D10 §9.2 window), resolution as fast as truth allows; P2 within its days-window; timeline *honesty*: if a P1 will outlast the day (vendor-dependent recovery), the founder decides the public posture (D4 §16's duties where data-relevant).

### 12.4 Postmortem process

Every P1 (and any instructive P2) gets a postmortem note within the week: what happened (timeline from the thread), why (root cause — technical and systemic), what broke the *detection* (did alerts fire? — OB-F5's standing question), what changes (fixes → the normal pipeline; systemic changes → L3 debt entries or document amendments; risk updates → L4). Blameless by construction (a two-person team has no one to blame but the system — so fix the system); filed in the ops log; the quarterly review sweeps postmortem actions for completion (the accountability loop). **Why postmortems at our size:** the discipline is *cheaper* at two people than at twenty — one page, one hour — and it is the only mechanism converting incidents into architecture (L1 §14 RE2's failure-as-teacher, operationalized).

## 13. Disaster recovery

### 13.1 Objectives (honest, per data class)

| Asset | RPO (max data loss) | RTO (max restore time) | Mechanism |
|---|---|---|---|
| **Database (all D4's system data)** | Host's backup granularity (daily-class dump + the host's PITR where the verified tier provides it — S3 spike hardens; R-D4-2's compensation posture) | Hours-class (restore + §13.3's validation) | D4 §17's regime: host backups + our periodic dump (BR1), bounded rotation (BR2) |
| **User content (C1 working objects)** | **Deliberately unbounded** — content is unbacked-up by promise design (D4 BR1: the deletion clocks are incompatible with backup copies; the user's export is their durable copy) | n/a — loss = re-upload (the honest cost, signed in D4) | The promise design itself |
| **Configuration (application-runtime)** | Zero-class (it lives *in* the database — rides its RPO) | With the database | D4 PP6's history tables |
| **Platform config (vendor dashboards)** | Last config export (per-change snapshots — CF3) | Hours (re-apply from exports via setup runbooks) | DP10's reproducibility inputs |
| **Code + docs + pipeline** | Zero (git's distributed nature — every clone is a backup; the mirror-push drill) | Minutes (ADR-0011's exit is the same mechanism) | The repository |
| **Secrets** | n/a (values re-issuable — never backed up as values) | Minutes-to-hours (re-issue per §10.1's recovery columns) | The custody map (§10.2) |

### 13.2 Failure scenarios

- **Regional/host failure (backend or client host down hard):** the container/static seams are the recovery (ADR-0009's portability): client → re-target the static deploy (D2 §22's cheapest row); backend → deploy the registered image at the named fallback host (the X3 second-host rehearsal exists for exactly this — the drill *is* the DR plan). RTO: hours-class (DNS + deploy + verification).
- **Vendor failure (any D2 seam):** the exit maps (D2 §22) *are* the DR procedures per vendor — DR for vendor death is identical to a planned exit at emergency cadence; the custody split (D10 §10) bounds what any vendor's death can take (shallow observational history at worst).
- **Data corruption (database):** detected via D4's validation surfaces (reconciliation discrepancies, integrity checks) → restore-point decision ([F] authority — RB-4/RB-14's path) → post-restore: D4 BR4's anti-resurrection sweep (the deleted stay deleted — the restore must not undo erasure promises) + counter reconciliation. The corruption postmortem asks the D4 §18 question: which validation should have caught it earlier?
- **Full-platform reconstruction (the bus-factor scenario):** DP10's inputs (repo + config exports + custody map + runbooks) rebuild everything; the quarterly paper-drill walks the sequence: accounts → secrets re-issue → infrastructure per setup runbooks → database restore → artifact deploy → verification. The drill's product is the runbook's accuracy (every gap found on paper is a gap not found in crisis).

### 13.3 Validation discipline

**Backups are validated by restoring, never by existing** (D4 BR3's rule, generalized): the quarterly restore drill (database → second host — doubling as ADR-0004's exit rehearsal) runs the full §13.1 database path and *asserts* (row counts, config-table integrity, a counter reconciliation) — a backup never restored is a hope (L1 §29 AP15). Restore validation additionally runs the anti-resurrection sweep (BR4) and confirms the D4 §15 inventory's clocks still govern. The drill logs to the ops log; failures are P2 incidents (a broken backup discovered in a drill is a gift; discovered in a disaster it's the disaster).

```mermaid
graph LR
    subgraph QUARTERLY["The quarterly DR rhythm (one calendar — D3/D4/D10's cadence)"]
        D1R["Restore drill<br/>(DB → second target + assertions)"]
        D2R["Reconstruction paper-walk<br/>(DP10's sequence review)"]
        D3R["Secrets audit (SM6)"]
        D4R["Config-export currency check"]
    end
    D1R & D2R & D3R & D4R --> OPS["Ops log + gap fixes<br/>(runbook amendments in the same unit — DP9)"]
```

*Caption: disaster readiness is a rhythm, not a document — the four quarterly checks keep every recovery path exercised or at least walked, and every gap becomes a runbook fix immediately.*

## 14. Operational governance

### 14.1 The governance rules

| Rule | Content | Owner | Review frequency | Amendment policy |
|---|---|---|---|---|
| **GV-D1 — Deployment approval** | Preview: automatic on green gates. Production: founder approval required, always (the one human gate — §6.4's placement); no self-approval by Claude ever (D0 R13.1's operational twin) | Founder | Standing (per release) | Founder-signed D11 amendment only (this rule protects the founder's control — only the founder may loosen it) |
| **GV-D2 — Pipeline changes** | The pipeline definition is reviewed code (PR path); *gate policy* changes (adding/removing/relaxing gates) are D5/D8/D10-document amendments first, pipeline second (docs-lead-code — the gates implement documents) | Claude (definition) · founder (gate policy) | Per change + quarterly integrity check | Gate changes: the owning document's D0 §21 path; mechanical changes: PR review |
| **GV-D3 — Runbook ownership** | Every runbook has an owner (§11's set: Claude operational, founder where authority-marked); executed runs log to the ops log; gaps found in execution amend the runbook in the same unit (DP9) | Claude (upkeep) | Post-execution + quarterly currency pass | Runbook edits: normal PR; new runbooks: added with their trigger's first appearance (never after the second incident — DP9's before-needed law) |
| **GV-D4 — Environment review** | The §3 matrix's currency: environments match their declared contracts; parity check (DP4's declared-differences audit); preview-lifecycle hygiene (no zombie previews) | Claude | Quarterly (the one calendar) | Environment model changes (adding/removing environments): D11 amendment, founder-signed |
| **GV-D5 — Secret audit** | SM6's pass: inventory-vs-reality, rotation-due sweep, access-log spot-checks, custody-map currency | Claude (execution) · founder (account-level) | Quarterly + post-incident (RB-9's trigger) | §10's rules amend via D0 §21; the *cadence* may tighten freely, loosen only founder-signed |
| **GV-D6 — DR review** | §13.3's drill set: restore drill, reconstruction paper-walk, the RPO/RTO table's honesty check against vendor reality (S3-spike updates land here) | Claude · founder (informed of results) | Quarterly | RPO/RTO changes: founder-aware (they're promise-adjacent); drill procedure: runbook rules |
| **GV-D7 — CI/CD maintenance** | Minutes-budget stewardship (ADR-0011), cache-hit health, stage-timing drift (the ≤10-min bar's watch), dependency currency of pipeline tooling | Claude | Monthly glance + quarterly depth | Pipeline mechanics: PR; the 10-minute bar itself: D11 amendment |
| **GV-D8 — Operational documentation** | The annexes' currency: config matrix (CF2), secrets inventory (SM2), runbook set, ops log hygiene; every operational document change follows the same-unit rule (L1 §23 DC3) | Claude | Continuous (same-unit) + quarterly sweep | D0's documentation rules govern |
| **GV-D9 — Platform review** | The whole-platform pass: vendor terms currency (with D2's verification rhythm), free-tier headroom vs D5 §15's ledger, the §1.4 non-goals' continued validity (is IaC still unneeded? is the staging-slot still sufficient?), L3 ops-debt sweep | Claude (assembly) · founder (decisions) | Quarterly (the capstone of the one calendar) | Findings route to their owning documents' amendment paths; platform-shape changes are D11 amendments |

### 14.2 The governance calendar (one rhythm, everything)

```mermaid
graph TB
    subgraph CONTINUOUS["Continuous (per change/release)"]
        C1["GV-D1 release approvals"]
        C2["GV-D2 pipeline PRs"]
        C3["GV-D3 runbook same-unit updates"]
        C4["GV-D8 same-unit docs"]
    end
    subgraph MONTHLY["Monthly"]
        M1["GV-D7 CI health glance"]
        M2["Full-bucket storage scan (D4 §13.2)"]
    end
    subgraph QUARTERLY["Quarterly (the one calendar — D3 §16 · D4 §13.4 · D10 OG-6 · D11)"]
        Q1["GV-D4 environment parity"]
        Q2["GV-D5 secrets audit"]
        Q3["GV-D6 DR drills"]
        Q4["GV-D9 platform review"]
        Q5["Provider terms re-checks (D3) · DPA verification (D10) · lifecycle-rule verification (D4)"]
    end
    CONTINUOUS --> MONTHLY --> QUARTERLY
    QUARTERLY -->|"findings → amendments + L3/L4 intake"| CONTINUOUS
```

*Caption: the operational governance loop. One quarterly calendar consolidates every document's standing verification duty — a single rhythm a two-person team can actually keep.*

## 15. Permanent decisions

| # | Decision | Rationale | Long-term consequence |
|---|---|---|---|
| D11-1 | Ten-principle DevOps philosophy (DP1–DP10): repeatable, automated, immutable-promoted, parity-with-owned-differences, least-privilege, small-deploys, fast-rollback, observable-deploys, documentation-first, reproducible-to-roots | Operations is the improvisation-death zone for solo teams (§1.1); principles make boring structural | Every operational question has a principled answer; the platform survives team changes and session boundaries |
| D11-2 | Four environments — Local, per-branch Preview, per-release Staging-slot, Production — with no standing dev environment | Previews serve integration drift-free; a standing staging doubles cost for no review-cadence gain (L1 §16, DP4) | Zero standing-environment rot; the environment count stays honest to the team's size |
| D11-3 | Production data never leaves production (EN1), with the references-only staging-rehearsal exception | D4's clocks and custody cannot follow casual copies | Debugging goes through signals and synthesis (D10's join keys), never through data exfiltration |
| D11-4 | Four-class configuration architecture (build-time / platform-runtime / application-runtime-in-DB / secrets) with the typed config seam (CF5) and fail-fast validation (CF1) | Each class has different velocity, actor, risk; collapsing them gives every change the worst class's risk | Cap/chain/sampling changes move at operational speed with full audit history (Brief §7's lever); config sprawl is structurally visible |
| D11-5 | Ownership matrix with founder authority at exactly the judgment surfaces (releases, chain order, caps, TTL rules, alert routing, gate policy) | D0 §38's decision-ownership operationalized; everything mechanical is runbook-executed | The founder's control points are explicit and few; Claude's execution surface is complete and logged |
| D11-6 | One in-repo pipeline, ≤10 minutes, seventeen stages, parallel verification, fail-fast-and-specific | ADR-0011's economics + diagnosability (D5 §18.1's pattern) | CI stays fast enough to run always; failures name their defect class forever |
| D11-7 | Ten blocking quality gates with exactly one designed override (D5 BC4's signed exception) and zero-override classes (secrets, a11y, privacy, docs-drift) | Gates that relax informally erode totally (D5 §18.1's law) | Quality enforcement survives deadline pressure by making bypass more expensive than compliance |
| D11-8 | Immutable artifacts: built once, digest-stamped, promoted never rebuilt (DP3), with digest verification at every deploy | Rebuild-per-environment is the tested-vs-shipped divergence factory | "What is running?" is always one lookup; rollback is re-promotion, not rebuild gambling |
| D11-9 | Per-deployable deployment flows: atomic CDN flips, boot-validated container cutover, expand-contract-ordered migrations (forward-only in production), config-path AI/cap changes | Each deployable's failure physics differ; one-size deploys fail at the seams | Every deploy's worst case is designed: nothing partial ever serves; schema never strands code; the fastest rollback (config) matches the most frequent change class |
| D11-10 | Five-class secrets custody (S-1–S-5) with location-only inventory, revoke-first response (SM4), absolute environment separation (SM5), and rehearsed rotation (SM3) | A leaked key at $0 is quota/data walking out (L1 §16 CO7; D9-original's charter) | Every leak's blast radius is pre-enumerated; recovery is minutes-class muscle memory |
| D11-11 | Eleven standing runbooks, actor-marked, written before needed (DP9), amended in the same unit as gaps are found | The crisis moment is the worst design moment (L1 §14 RE2 applied to ourselves) | Operational knowledge is durable, executable prose — the ops team is the runbook set |
| D11-12 | Incident response on D10's P1–P3 language: Claude executes, founder decides, blameless postmortems convert incidents into architecture | Two people need decision clarity, not process theater; postmortems are cheapest at small scale | Incidents compound into system improvement instead of recurring; authority is never ambiguous mid-crisis |
| D11-13 | Honest DR objectives per asset class — including the deliberate non-backup of user content (the promise design) and validated-by-restoring backups (§13.3) | RPO/RTO theater is the industry norm; ours match the mechanisms (L1 §29 AP15) | Recovery expectations are true; the quarterly drills keep them true; the D4 promise survives every restore (anti-resurrection) |
| D11-14 | The one quarterly governance calendar consolidating every document's verification duties (D3/D4/D10/D11) | A two-person team keeps one rhythm or none | Standing hygiene actually happens; every duty has a date, an owner, and a log |

## 16. Approval record

| Field | Value |
|---|---|
| **Version** | 0.1.0 |
| **Status** | Draft — awaiting founder approval |
| **Review history** | Initial complete draft assembled across Parts 1–4 (2026-07-20); consistency pass against ADR-0009/0011 (hosting/CI), D4 §17 (backup/restore), D5 §18 (gates), D6 CT3 (doc-code diff), D9 §11 (client persistence parallels), D10 (alerts, deploy markers, environment tagging) completed during drafting |
| **Approval owner** | Founder (per D0 §13) |
| **Amendment policy** | Structural changes (environment model, gate set, deployment flows, secrets architecture, governance rules): D0 §21 with founder sign-off, L2-logged. Annexes (config matrix, secrets inventory, runbook procedures): GV-D3/GV-D8's lighter same-unit process. Vendor-dependent specifics (host names, backup granularity, registry mechanics): harden with D2 §10's S2/S3 verification — dated evidence updates ride MINOR bumps. GV-D1 (founder's production gate): founder-signed amendment only |
| **Related ADR references** | ADR-0004 (database + the restore-drill-as-exit-rehearsal), ADR-0005 (storage provisioning), ADR-0009 (hosting/CDN + container portability — §9's flows and §13.2's regional recovery build on its seams), ADR-0011 (GitHub + Actions — §6's pipeline and minutes economics) |

## 17. Changelog

- **v0.1.0 (2026-07-20)** — Initial complete draft of D11, the development and operations platform. **Part 1 (§1–5):** purpose (the improvised-operations death list and its structural answers; relationships with D1–D10's designs and D12–D16's riders; scope, non-goals including the deliberate IaC omission, operating assumptions); ten-principle DevOps philosophy (DP1–DP10) each with rule, rationale, and long-term consequence; the four-environment model (Local/Preview/Staging-slot/Production) with per-environment contracts, lifecycle diagram, and rules EN1–EN3 (production-data custody, preview statelessness, explicit environment identity); four-class configuration architecture with the hierarchy diagram and rules CF1–CF5 (fail-fast validation, the owned config matrix, per-class versioning, safe defaults, the single config seam); the seven-surface ownership matrix with the founder's judgment-point authority map. **Part 2 (§6–9):** the CI/CD architecture (philosophy, five triggers, seventeen stages with per-stage contracts, the parallel-verification pipeline diagram, the MVP signing posture); ten quality gates with blocking conditions and the single designed override; artifact management (identity stamping, the promotion lifecycle, digest-verified integrity, retention); four deployment flows (atomic CDN flip, boot-validated container cutover, expand-contract migrations with forward-only production rollback, and the config-path AI/cap deployment with the fastest rollback in the system). **Part 3 (§10–13):** five-class secrets management with custody architecture, location-only inventory, and lifecycle rules SM1–SM6; eleven operational runbooks (deployment through vendor-account loss), actor-marked with verification and escalation; incident response (P1–P3 ownership split, the lifecycle state machine, honest communication expectations, blameless postmortems); disaster recovery (per-asset RPO/RTO including the deliberate content non-backup, four failure scenarios including full-platform reconstruction, and the validated-by-restoring discipline with the quarterly drill rhythm). **Part 4 (§14–17):** nine operational governance rules with the consolidated quarterly calendar diagram; fourteen permanent decisions with rationale and consequences; the approval record with amendment policy and ADR references; this changelog. Written under D0 standards, L1 principles, and D1–D10's architecture; awaiting founder review.

END OF D11

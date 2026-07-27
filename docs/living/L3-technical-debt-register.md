# L3 — Technical Debt Register

> The permanent governance record of intentional technical debt accepted by EditFree. L3 records what debt exists, why it was accepted, what alternatives were rejected, what risks it introduces, how it should be repaid, who owns it, and which constitutional documents justify it.

| Field | Value |
|---|---|
| **Document ID** | L3 |
| **Title** | Technical Debt Register |
| **Type** | Living |
| **Status** | Approved |
| **Version** | 1.0.0 |
| **Phase** | 0 — Governance |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [01 Product Brief](../01-product-brief.md) · [02 Architecture Plan](../02-architecture-plan.md) · [D0 Documentation Standards](../architecture/D0-documentation-standards.md) · [L1 Engineering Principles](L1-engineering-principles.md) · [L2 Decision Log](L2-decision-log.md) |
| **Downstream** | D12 MVP Build Plan · D16 Testing Strategy · D17 Asset Management Strategy · implementation work |
| **Last updated** | 2026-07-27 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Technical Debt Philosophy](#2-technical-debt-philosophy)
3. [Debt Lifecycle](#3-debt-lifecycle)
4. [Debt Classification](#4-debt-classification)
5. [Debt Severity Model](#5-debt-severity-model)
6. [Debt Status Model](#6-debt-status-model)
7. [Debt Record Template](#7-debt-record-template)
8. [Technical Debt Categories](#8-technical-debt-categories)
9. [Master Technical Debt Register](#9-master-technical-debt-register)
10. [Architecture Debt](#10-architecture-debt)
11. [AI Debt](#11-ai-debt)
12. [Client/UI Debt](#12-client-ui-debt)
13. [Performance Debt](#13-performance-debt)
14. [Privacy & Security Debt](#14-privacy-security-debt)
15. [State & Data Debt](#15-state-data-debt)
16. [DevOps Debt](#16-devops-debt)
17. [Asset Debt](#17-asset-debt)
18. [Documentation Debt](#18-documentation-debt)
19. [Governance Debt](#19-governance-debt)
20. [Debt Relationships](#20-debt-relationships)
21. [Debt Review Process](#21-debt-review-process)
22. [Debt Repayment Strategy](#22-debt-repayment-strategy)
23. [Debt History](#23-debt-history)
24. [Future Debt Rules](#24-future-debt-rules)
25. [Document Control](#25-document-control)

## 1. Purpose

L3 is the permanent record of intentional technical debt in EditFree. It exists so that temporary compromises do not become invisible defaults, and so that every shortcut has an owner, a reason, a repayment path, and a constitutional justification.

L3 does not create architecture. It records deviations from the architecture, deferred improvements, and conscious trade-offs that were accepted to ship the product under the Product Brief, the Architecture Plan, D0-D17, L1, and L2.

L3 answers six questions for every debt item:

- What debt exists?
- Why was it accepted?
- What alternatives were rejected?
- What risks does it introduce?
- How and when should it be repaid?
- Who owns it and which constitutional document justifies it?

> **Why this matters:** A debt that is not recorded is a future surprise. A surprise in a two-person, session-based project is usually a delay, a regression, or both.

## 2. Technical Debt Philosophy

L3 follows a small set of governing principles so the register remains useful rather than turning into a blame log.

| ID | Principle | Meaning | Why it matters |
|---|---|---|---|
| TDP-01 | Debt must be intentional | Only conscious compromises belong here | Prevents accidental mistakes from being treated as strategy |
| TDP-02 | Debt must be owned | Every debt item has one named owner | Prevents orphaned shortcuts |
| TDP-03 | Debt must have a repayment path | If a compromise cannot be repaid, it is not a debt but a permanent architectural choice | Keeps temporary decisions temporary |
| TDP-04 | Debt must name its cost | Record the consequence, not just the convenience | Makes trade-offs visible |
| TDP-05 | Debt must reference constitutional authority | Every debt item points back to the documents that make it acceptable | Prevents undocumented exceptions |
| TDP-06 | Debt should be minimized, not hidden | The goal is explicitness, not moral purity | Honest debt is safer than denied debt |
| TDP-07 | Repayment follows risk, not guilt | High-risk debt gets attention first | Prevents arbitrary cleanup order |
| TDP-08 | Debt records are historical truth | L3 records what was accepted at the time | Prevents rewriting history after the fact |

## 3. Debt Lifecycle

Every debt item moves through a small lifecycle. The lifecycle makes debt visible from acceptance to retirement.

```mermaid
stateDiagram-v2
    [*] --> Proposed: shortcut or compromise identified
    Proposed --> Accepted: team consciously accepts the debt
    Accepted --> Scheduled: repayment window or trigger assigned
    Scheduled --> InProgress: work begins to repay the debt
    InProgress --> Mitigated: debt reduced but not fully removed
    Mitigated --> Resolved: debt removed or neutralized
    Accepted --> AcceptedLongTerm: explicitly retained on purpose
    AcceptedLongTerm --> Scheduled: business or technical trigger appears
    Scheduled --> InProgress
    InProgress --> Reopened: repayment attempt exposed new debt
    Reopened --> Accepted
    Resolved --> Archived: historical record retained
    AcceptedLongTerm --> Archived
    Archived --> [*]
```

| ID | Lifecycle step | What happens | Output |
|---|---|---|---|
| TDL-01 | Proposed | A shortcut or deferred improvement is identified | Candidate debt item |
| TDL-02 | Accepted | The team consciously accepts the debt | L3 entry |
| TDL-03 | Scheduled | A trigger or window for repayment is assigned | Repayment plan |
| TDL-04 | In progress | Work to repay the debt has started | Updated status |
| TDL-05 | Mitigated | The debt has been reduced, but not fully eliminated | Reduced risk |
| TDL-06 | Resolved | The debt has been repaid or removed | Closed record |
| TDL-07 | Accepted long-term | The debt is intentionally retained as an enduring trade-off | Stable exception |
| TDL-08 | Reopened | A repayment attempt exposed new consequences | Reassessment required |
| TDL-09 | Archived | Historical record only | Stable history |

## 4. Debt Classification

Classification keeps debt items grouped by the part of the system they affect.

| ID | Category | Scope | Typical owning documents |
|---|---|---|---|
| TDC-01 | Architecture | System shape, seams, boundary rules, and module structure | D1, D2, D6, D7, D8, D9 |
| TDC-02 | AI | Model choice, pipeline behavior, job orchestration, and prompt handling | D3, D14, D16 |
| TDC-03 | Client/UI | Browser state, rendering, interaction, and UX behavior | D7, D8, D13 |
| TDC-04 | Performance | Byte, latency, and resource budgets | D5, D7, D10, D11 |
| TDC-05 | Privacy & Security | Retention, deletion, logging, access, and threat boundaries | D4, D8, D9, D10, D16 |
| TDC-06 | State & Data | Persistence, recovery, single-writer ownership, and lifecycle state | D4, D7, D9 |
| TDC-07 | DevOps | Build, release, environment, and deployment control | D11, D16 |
| TDC-08 | Asset | Storage, versioning, naming, caching, optimization, and provenance | D17, D4, D5 |
| TDC-09 | Documentation | Document status, review, changelog, and recordkeeping | D0, L2 |
| TDC-10 | Governance | Review cadence, ownership, approvals, and escalation | D0, L1, L2, L3, L4 |

## 5. Debt Severity Model

Severity measures how painful the debt would be if ignored and how wide its blast radius could become.

| ID | Severity | Meaning | Typical response |
|---|---|---|---|
| TDS-01 | Low | Local, reversible, and low-risk | Track and repay opportunistically |
| TDS-02 | Medium | Noticeable cost or nuisance, but contained | Schedule repayment when adjacent work occurs |
| TDS-03 | High | Material risk to reliability, maintainability, or product promise | Assign an owner and a near-term trigger |
| TDS-04 | Critical | Breaks a constitutional promise if ignored | Repay before the relevant release gate |

## 6. Debt Status Model

Status describes where the debt sits in its life today.

| ID | Status | Meaning | Can downstream work rely on it? |
|---|---|---|---|
| TDL-STATUS-01 | Open | Debt is accepted and still active | Yes, but with caution |
| TDL-STATUS-02 | Scheduled | A repayment trigger or timebox has been assigned | Yes, temporarily |
| TDL-STATUS-03 | In progress | Work to repay the debt has started | Only with awareness of the change |
| TDL-STATUS-04 | Mitigated | The debt is reduced but still exists in some form | Yes, with residual risk |
| TDL-STATUS-05 | Resolved | The debt is gone or neutralized | Yes |
| TDL-STATUS-06 | Accepted long-term | The debt is intentionally retained | Yes, by policy |
| TDL-STATUS-07 | Reopened | A repair attempt uncovered new debt or regressions | Not until reassessed |
| TDL-STATUS-08 | Rejected | A proposed debt item was not accepted | No |

## 7. Debt Record Template

Every debt entry follows the same record shape.

| Field | Required content |
|---|---|
| Technical Debt ID | TD- prefixed identifier |
| Title | Short, specific description |
| Description | What the debt is |
| Reason accepted | Why the compromise was made |
| Alternatives rejected | What was considered and declined |
| Consequences | What risk or cost the debt introduces |
| Severity | One of the TDS-* severity levels |
| Status | One of the TDL-STATUS-* states |
| Owner | Named person responsible for repayment |
| Related ADR (if any) | ADR reference or None |
| Owning constitutional document | D/L document that justifies the debt |
| Expected repayment trigger | Event or condition that should cause repayment |
| Review cadence | How often the debt is reviewed |

### Canonical record shape

| TD ID | Title | Owner | Severity | Status | Owning constitutional document |
|---|---|---|---|---|---|
| TD-0001 | Modular monolith boundary discipline | Claude | TDS-03 | TDL-STATUS-01 | D1 System Architecture and L1 Engineering Principles |

## 8. Technical Debt Categories

L3 uses named categories so related debt can be reviewed together.

| ID | Category | What it covers | Main ownership |
|---|---|---|---|
| CAT-01 | Architecture Debt | Structural compromises in system shape and seams | D1, D2, D6, D7, D8, D9 |
| CAT-02 | AI Debt | Compromises in provider handling, job flow, or prompt work | D3, D14, D16 |
| CAT-03 | Client/UI Debt | Browser, rendering, and interaction shortcuts | D7, D8, D13 |
| CAT-04 | Performance Debt | Latency, payload, and resource compromises | D5, D7, D10, D11 |
| CAT-05 | Privacy & Security Debt | Retention, logging, auth, and exposure shortcuts | D4, D8, D9, D10, D16 |
| CAT-06 | State & Data Debt | Persistence, recovery, and ownership compromises | D4, D7, D9 |
| CAT-07 | DevOps Debt | Release, environment, and gating shortcuts | D11, D16 |
| CAT-08 | Asset Debt | Asset bytes, lineage, caching, and provenance compromises | D17, D4, D5 |
| CAT-09 | Documentation Debt | Missing, delayed, or inconsistent records | D0, L2 |
| CAT-10 | Governance Debt | Approval, review, ownership, and cadence shortcuts | D0, L1, L2, L3, L4 |

## 9. Master Technical Debt Register

This is the canonical index of all intentional debt currently accepted by EditFree.

| TD ID | Title | Description | Reason accepted | Alternatives rejected | Consequences | Severity | Status | Owner | Related ADR (if any) | Owning constitutional document | Expected repayment trigger | Review cadence |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| TD-0001 | Modular monolith boundary discipline | One backend deployable with strict internal modules instead of isolated services | Best fit for a two-person team and free-tier simplicity | Microservices from day one | Single deployable failure domain; stricter module discipline | TDS-03 | TDL-STATUS-01 | Claude | ADR-0004 | D1 System Architecture and L1 Engineering Principles | When scale or team size creates a real extraction need | Every gate |
| TD-0002 | Vendor seams add adapter cost | All external dependencies stay behind owned interfaces | Protects swapability under free-tier churn | Direct vendor SDK calls | Extra maintenance for adapters and facades | TDS-02 | TDL-STATUS-01 | Claude | ADR-0007 | D1 System Architecture and D2 Tech Stack | When a seam proves stable enough to simplify or a vendor becomes permanent | Every gate |
| TD-0003 | Async job machinery for slow AI work | Slow operations use job state, queueing, and retries | Prevents request freezes and timeout cascades | Blocking synchronous inference | More moving parts and job-state maintenance | TDS-03 | TDL-STATUS-01 | Claude | ADR-0006 | D3 AI Pipeline and D6 API Design | When latency evidence proves a synchronous path is safe for a subset | Every build milestone |
| TD-0004 | AI provider abstraction overhead | Provider diversity is mandatory, even if it adds code paths | Keeps free-tier economics survivable | Hard-wiring one provider | Adapter and fallback complexity | TDS-03 | TDL-STATUS-01 | Claude | ADR-0015 | D3 AI Pipeline and D2 Tech Stack | When one provider is proven stable and replaceable without lock-in | Every gate |
| TD-0005 | Local client editing complexity | Browser-side editing and session recovery increase client complexity | Preserves instant-feel basic edits | Server-only editing | More state management and recovery work in the client | TDS-02 | TDL-STATUS-01 | Claude | ADR-0018, ADR-0027 | D7 Client Architecture and D9 State Data Flow | When the client proves too heavy for the target devices | Every build milestone |
| TD-0006 | Local export with server fallback | MVP export is client-first with a fallback path | Avoids a full round-trip for common exports | Always server-rendered export | Duplicate export logic and fallback maintenance | TDS-02 | TDL-STATUS-01 | Claude | ADR-0019 | D1 System Architecture and D7 Client Architecture | When measurement proves the local path cannot meet quality or performance needs | Every build milestone |
| TD-0007 | Share prompt instead of watermark | Growth relies on a share prompt and referral loop instead of an on-image watermark | Protects creator trust and the no-watermark promise | Watermark as a viral loop | Weaker built-in distribution; more community effort required | TDS-02 | TDL-STATUS-01 | Founder | ADR-0020, ADR-0043 | Product Brief, D13 Design System, and D17 Asset Management Strategy | When growth data justifies a reversible watermark experiment for anonymous users only | Every gate |
| TD-0008 | Generous free-tier AI caps | Free AI caps are intentionally generous even if burn is faster | Matches the product promise and retention goals | Conservative low caps | Faster free-tier cost burn | TDS-03 | TDL-STATUS-01 | Founder | ADR-0029 | Product Brief and D10 Observability | When real cost data requires a cap adjustment | Every gate and every monthly cost review |
| TD-0009 | Reference-profile profiling overhead | Performance testing on low-end India-first devices is harder than on dev machines | The launch market is budget hardware and real 4G | Developer-machine-only profiling | More measurement effort and less convenience | TDS-02 | TDL-STATUS-01 | Claude | ADR-0023 | Product Brief and D5 Performance Budgets | When reference-profile automation makes measurement easier | Every build milestone |
| TD-0010 | Hard performance gates | Budgets can stop a release even when the feature is otherwise complete | Speed is a core product promise | Soft performance guidance | Slower releases when budgets are missed | TDS-04 | TDL-STATUS-01 | Claude | ADR-0021 | D5 Performance Budgets and D11 DevOps Platform | When a better budget policy is formally approved | Every gate |
| TD-0011 | Budgeted bytes for visuals and dependencies | Fonts, images, and dependencies consume a fixed byte budget | Keeps the client tiny and fast | Unbudgeted visual assets | Less creative freedom in UI delivery | TDS-03 | TDL-STATUS-01 | Claude | ADR-0033 | D5 Performance Budgets, D13 Design System, and D17 Asset Management Strategy | When a budget increase is justified by evidence | Every build milestone |
| TD-0012 | Content-free observability | Logs and telemetry cannot include image content or user photos | Privacy promise must be mechanically true | Rich content logging | Harder debugging and lower raw visibility | TDS-03 | TDL-STATUS-01 | Claude | ADR-0026 | D4 Data Privacy and D10 Observability | When a content-free debug surrogate is introduced | Every gate |
| TD-0013 | Process-and-delete retention | Anonymous content is deleted quickly; signed-in history is bounded | Fits privacy promise while allowing a small return incentive | Permanent cloud library | Less convenience and more lifecycle work | TDS-03 | TDL-STATUS-01 | Founder | ADR-0024, ADR-0025 | Product Brief and D4 Data Privacy | When retention policy is formally revised | Every gate |
| TD-0014 | Pre-signed direct storage access | The client uploads and downloads directly to object storage via scoped URLs | Reduces API bandwidth and latency | Proxying all bytes through the API | Validation complexity and scoped URL management | TDS-02 | TDL-STATUS-01 | Claude | ADR-0008 | D1 System Architecture, D4 Data Privacy, and D6 API Design | When proxying is proven necessary for security or simplicity | Every build milestone |
| TD-0015 | Single-writer state ownership | Each state slice has one owner, even when it causes duplication or extra calls | Prevents invisible coupling | Shared mutable state across modules | More explicit boundaries, sometimes more duplication | TDS-02 | TDL-STATUS-01 | Claude | ADR-0028 | D9 State Data Flow | When state duplication becomes a measurable drag | Every build milestone |
| TD-0016 | Configurable caps without redeploy | Runtime-tunable caps need config discipline and operational safeguards | Required by the product brief's free-tier model | Hard-coded caps | Configuration overhead and misconfiguration risk | TDS-03 | TDL-STATUS-01 | Founder | ADR-0029 | Product Brief, D8 Auth and Limits, and D11 DevOps Platform | When caps stabilize enough to harden the config path | Every gate |
| TD-0017 | Asset version metadata overhead | Asset IDs, fingerprints, and explicit versions add metadata work | Needed to preserve reference stability and cache invalidation | In-place asset mutation | More bookkeeping for asset management | TDS-02 | TDL-STATUS-01 | Claude | ADR-0034 | D17 Asset Management Strategy and D4 Data Privacy | When a class of assets proves safe to collapse into a simpler versioning scheme | Every build milestone |
| TD-0018 | Provenance attached to assets | Source, license, and transform lineage travel with the asset | Required for legality and trust | Untracked reuse of asset bytes | More storage and review effort | TDS-03 | TDL-STATUS-01 | Claude | ADR-0036 | D17 Asset Management Strategy and D15 Competitor Research | When all asset sources are fully internal and legally homogeneous | Every gate |
| TD-0019 | Append-only documentation history | Changelogs and approval records must be preserved forever | Keeps decisions auditable | Rewriting doc history in place | Maintenance overhead and longer documents | TDS-02 | TDL-STATUS-01 | Claude | ADR-0037, ADR-0039 | D0 Documentation Standards and L2 Decision Log | Never, unless D0 changes the documentation constitution | Every document approval |
| TD-0020 | Frequent living-doc review cadence | L2-L4 are reviewed at every gate and milestone | Keeps living governance records current | Infrequent review | More process overhead | TDS-02 | TDL-STATUS-01 | Founder | ADR-0041 | D0 Documentation Standards, L2, L3, and L4 | When the project moves out of gate-based development | Every gate |
| TD-0021 | No image data in logs or telemetry | Troubleshooting is constrained by privacy-safe signals only | Consistent with the privacy promise | Logging image content for easier debugging | Lower observability fidelity | TDS-03 | TDL-STATUS-01 | Claude | ADR-0026 | D4 Data Privacy and D10 Observability | When a safer debug surrogate is available and approved | Every gate |
| TD-0022 | Cache subordinate to canonical truth | Cached bytes may not act as alternate truth | Prevents stale data from becoming visible truth | Cache as primary reference | More strict invalidation logic | TDS-03 | TDL-STATUS-01 | Claude | ADR-0035 | D17 Asset Management Strategy and D7 Client Architecture | When a cache class proves safe enough to relax without ambiguity | Every build milestone |
| TD-0023 | Documentation-first workflow slows execution | The team must write and review before building | Prevents architecture drift and decision amnesia | Code-first experimentation | Slower start to implementation | TDS-02 | TDL-STATUS-01 | Founder | ADR-0037, ADR-0040 | D0 Documentation Standards and L1 Engineering Principles | Never for constitutional documents; only for approved spikes | Every gate |
| TD-0024 | Spike code is disposable | Evidence-gathering code is not product code and gets thrown away | Necessary to validate hard questions cheaply | Building evidence code into the product | Extra discard work | TDS-01 | TDL-STATUS-01 | Claude | ADR-0037 | D0 Documentation Standards and D16 Verification Strategy | When a spike is converted into a real implementation plan | After every spike |
| TD-0025 | Watermark-free distribution loop | EditFree does not rely on a watermark for growth | Protects creator respect and the brand promise | On-image watermark | Weaker built-in virality | TDS-02 | TDL-STATUS-01 | Founder | ADR-0043 | Product Brief and D13 Design System | When post-launch growth data justifies a reversible experiment | Every gate |
| TD-0026 | Living docs as active governance artifacts | L2 and L3 are maintained continuously rather than frozen | Keeps the project memory useful | One-time document publication | Ongoing review burden | TDS-02 | TDL-STATUS-01 | Founder | ADR-0041 | D0 Documentation Standards, L2 Decision Log, and L3 Technical Debt Register | When the document set is no longer gate-based | Every gate |
| TD-0027 | Debt logging at acceptance time | Debt is recorded when accepted, not later | Prevents forgotten shortcuts | Backfilling debt during cleanup | More ceremony at the moment of compromise | TDS-02 | TDL-STATUS-01 | Claude | ADR-0040 | D0 Documentation Standards and L3 Technical Debt Register | Never, unless D0 changes the debt workflow | Every gate |
| TD-0028 | Dual-record governance overhead | L2 records decisions and L3 records debt, creating two linked governance logs | Necessary to separate decisions from compromises | One combined log | More maintenance and cross-linking | TDS-01 | TDL-STATUS-01 | Claude | ADR-0039, ADR-0040 | D0 Documentation Standards, L2 Decision Log, and L3 Technical Debt Register | When a merged governance record is formally adopted | Every gate |

## 10. Architecture Debt

Architecture debt covers structural compromises that affect how the system is composed, deployed, or isolated.

| TD ID | Debt | Why accepted | Repayment trigger | Review cadence |
|---|---|---|---|---|
| TD-0001 | Modular monolith boundary discipline | Fits the team size and avoids distributed-system overhead | Real extraction pressure from scale or team growth | Every gate |
| TD-0002 | Vendor seams add adapter cost | Preserves swapability and free-tier exit paths | A seam proves permanent or a vendor becomes stable enough to simplify | Every gate |
| TD-0014 | Pre-signed direct storage access | Saves bandwidth and latency on the critical upload path | Security or UX evidence shows proxying is needed | Every build milestone |

**Note.** These debts are owned by the architecture constitution because they shape the system's boundaries and module rules. They are reviewed first whenever a downstream design starts to drift.

## 11. AI Debt

AI debt covers compromises in provider handling, async orchestration, and model-facing workflow.

| TD ID | Debt | Why accepted | Repayment trigger | Review cadence |
|---|---|---|---|---|
| TD-0003 | Async job machinery for slow AI work | Prevents request freezes and makes provider latency visible | A subset of AI work is proven safe to run synchronously | Every build milestone |
| TD-0004 | AI provider abstraction overhead | Keeps vendors swappable and privacy gates enforceable | Provider diversity no longer provides meaningful resilience | Every gate |
| TD-0012 | Content-free observability | Protects user data, but limits debugging detail | A privacy-safe debug surrogate is approved | Every gate |

## 12. Client/UI Debt

Client/UI debt covers browser-side shortcuts that preserve speed but increase local complexity.

| TD ID | Debt | Why accepted | Repayment trigger | Review cadence |
|---|---|---|---|---|
| TD-0005 | Local client editing complexity | Keeps basic edits instant and free | Client complexity begins to threaten maintainability | Every build milestone |
| TD-0006 | Local export with server fallback | Avoids a full round-trip for common exports | Export quality or device compatibility requires a more server-led path | Every build milestone |
| TD-0007 | Share prompt instead of watermark | Preserves creator trust and the no-watermark promise | Growth data supports a reversible anonymous-only experiment | Every gate |

## 13. Performance Debt

Performance debt is any compromise that makes the product slower or more expensive to run than the ideal architecture.

| TD ID | Debt | Why accepted | Repayment trigger | Review cadence |
|---|---|---|---|---|
| TD-0008 | Generous free-tier AI caps | Matches the product promise and retention goals | Cost data requires cap adjustment | Every gate and monthly cost review |
| TD-0009 | Reference-profile profiling overhead | Launch-market realism matters more than dev-machine convenience | Measurement automation reduces the cost of profiling | Every build milestone |
| TD-0010 | Hard performance gates | Speed is part of the product identity | A better budget policy is approved | Every gate |
| TD-0011 | Budgeted bytes for visuals and dependencies | Keeps the client tiny and fast | A measured budget increase is justified | Every build milestone |
| TD-0023 | Documentation-first workflow slows execution | Slower start, but lower rework risk | Never for constitutional documents | Every gate |

## 14. Privacy & Security Debt

Privacy and security debt covers any conscious compromise in retention, logging, auth, or exposure controls.

| TD ID | Debt | Why accepted | Repayment trigger | Review cadence |
|---|---|---|---|---|
| TD-0012 | Content-free observability | Protects user privacy and keeps telemetry safe | Better privacy-safe debug tools exist | Every gate |
| TD-0013 | Process-and-delete retention | Bounded storage is the trust promise | Retention policy is formally revised | Every gate |
| TD-0021 | No image data in logs or telemetry | Prevents content leakage | Safer debug surrogates become available | Every gate |

## 15. State & Data Debt

State and data debt covers compromises in persistence, recovery, and ownership boundaries.

| TD ID | Debt | Why accepted | Repayment trigger | Review cadence |
|---|---|---|---|---|
| TD-0015 | Single-writer state ownership | Prevents hidden coupling and makes reasoning possible | State duplication becomes a measurable drag | Every build milestone |
| TD-0018 | Provenance attached to assets | Keeps rights and lineage attached to bytes | Asset sources become fully internal and homogeneous | Every gate |
| TD-0026 | Living docs as active governance artifacts | Keeps records current across gates | The project is no longer gate-based | Every gate |

## 16. DevOps Debt

DevOps debt covers release, environment, and gating shortcuts that improve control at the cost of some friction.

| TD ID | Debt | Why accepted | Repayment trigger | Review cadence |
|---|---|---|---|---|
| TD-0016 | Configurable caps without redeploy | Matches the free-tier operating model | Caps stabilize enough to harden the config path | Every gate |
| TD-0019 | Append-only documentation history | Preserves auditability of decisions | Never, unless D0 changes the rule | Every document approval |
| TD-0020 | Frequent living-doc review cadence | Keeps governance records accurate | The project moves out of gate-based development | Every gate |
| TD-0027 | Debt logging at acceptance time | Prevents forgotten shortcuts | Never, unless D0 changes the workflow | Every gate |

## 17. Asset Debt

Asset debt covers the costs of naming, versioning, caching, and proving asset lineage.

| TD ID | Debt | Why accepted | Repayment trigger | Review cadence |
|---|---|---|---|---|
| TD-0017 | Asset version metadata overhead | Needed for stable references and invalidation | A class of assets can safely simplify versioning | Every build milestone |
| TD-0018 | Provenance attached to assets | Required for legality and trust | All sources are fully internal and legally homogeneous | Every gate |
| TD-0022 | Cache subordinate to canonical truth | Prevents stale data from becoming alternate truth | A cache class is proven safe enough to relax | Every build milestone |
| TD-0013 | Process-and-delete retention | Asset lifecycle rules require explicit deletion mechanics | Retention policy revision | Every gate |

## 18. Documentation Debt

Documentation debt covers any compromise in the quality, completeness, or durability of the written record.

| TD ID | Debt | Why accepted | Repayment trigger | Review cadence |
|---|---|---|---|---|
| TD-0019 | Append-only documentation history | Keeps records trustworthy over time | Never, unless the documentation constitution changes | Every document approval |
| TD-0023 | Documentation-first workflow slows execution | Protects the architecture from drift | Never for constitutional documents | Every gate |
| TD-0024 | Spike code is disposable | Evidence code is kept separate from product code | A spike becomes a real implementation plan | After every spike |
| TD-0026 | Living docs as active governance artifacts | Keeps L2-L4 useful and current | The project no longer uses gate-based governance | Every gate |

## 19. Governance Debt

Governance debt covers process compromises that affect how decisions, debt, and risk are recorded.

| TD ID | Debt | Why accepted | Repayment trigger | Review cadence |
|---|---|---|---|---|
| TD-0025 | Watermark-free distribution loop | Protects the brand promise and creator trust | Growth data supports a reversible experiment | Every gate |
| TD-0027 | Debt logging at acceptance time | Keeps shortcuts from disappearing into memory | Never, unless D0 changes the workflow | Every gate |
| TD-0028 | Dual-record governance overhead | Separate logs for decisions and debt keep the record clear | A merged governance record is formally adopted | Every gate |

## 20. Debt Relationships

Debt items are not independent. Some debts exist because of others; some repay the same underlying constraint.

| Relationship ID | Relationship | Meaning | Example |
|---|---|---|---|
| TDR-01 | Enables | One debt makes another possible | Async AI jobs enable provider abstraction |
| TDR-02 | Amplifies | One debt increases the cost of another | Content-free telemetry amplifies debugging difficulty |
| TDR-03 | Constrains | One debt limits what can be repaid first | Hard performance gates constrain feature scope |
| TDR-04 | Shares trigger | Two debts are repaid together when the same event occurs | Asset version metadata and provenance debt can be repaid during the same asset migration |
| TDR-05 | Shares owner | One owner is responsible for multiple linked debts | Claude owns client-side complexity and local export fallback |
| TDR-06 | Cross-category | One debt affects multiple categories | Process-and-delete retention spans privacy, state, and asset governance |

```mermaid
flowchart LR
    A[TD-0004 AI provider abstraction] --> B[TD-0003 async job machinery]
    C[TD-0012 content-free observability] --> D[TD-0021 no image data in telemetry]
    E[TD-0017 asset version metadata] --> F[TD-0022 cache subordinate to canonical truth]
    G[TD-0019 append-only documentation history] --> H[TD-0027 debt logging at acceptance time]
```

## 21. Debt Review Process

Debt review keeps the register tied to reality. The team should never discover debt only when it breaks something.

| ID | Step | What happens | Owner | Output |
|---|---|---|---|---|
| TDR-01 | Identify | A compromise or shortcut is recognized | Claude or Founder | Candidate debt item |
| TDR-02 | Accept | The team consciously accepts the debt | Founder with Claude input | L3 entry |
| TDR-03 | Classify | The debt is categorized and given severity | Claude | Categorized record |
| TDR-04 | Schedule | A repayment trigger or timebox is assigned | Claude | Review cadence and trigger |
| TDR-05 | Review | The debt is revisited at the scheduled cadence | Founder | Status update |
| TDR-06 | Repay | Work starts to reduce or eliminate the debt | Claude | Updated status |
| TDR-07 | Close | The debt is resolved, mitigated, or intentionally accepted long-term | Founder | Final status |

**Review rules.**

- Every accepted debt must have an owner before it is recorded.
- Every debt item must point to its owning constitutional document.
- Review cadence is mandatory and must be specific, not vague.
- A debt item with no repayment trigger is either a permanent architecture choice or an incomplete record.

## 22. Debt Repayment Strategy

Repayment strategy describes how EditFree pays back debt without destabilizing the product.

| Strategy ID | Strategy | When to use it | What it looks like |
|---|---|---|---|
| TDR-08 | Adjacent repayment | Repay debt while touching the same area for another reason | Clean up the client export path during export work |
| TDR-09 | Gate repayment | Repay debt before a release gate is allowed to pass | Remove a critical privacy shortcut before shipping |
| TDR-10 | Evidence-triggered repayment | Repay when measurement shows the debt is now costly | Rework a hot path after performance data worsens |
| TDR-11 | Consolidated repayment | Repay several related debts together | Update asset versioning, provenance, and cache rules in one pass |
| TDR-12 | Long-term acceptance | Keep a debt intentionally because the cost of removal exceeds the benefit | Preserve a modular-monolith boundary until extraction pressure is real |

**Repayment rules.**

- High and critical debt should have a near-term trigger.
- Repayment work should be as small and local as possible.
- Debt repayment must not create a larger, less visible debt elsewhere.
- If repayment would violate the product constitution, the architecture must be revised first.

## 23. Debt History

The history below captures the founding debt patterns that shaped EditFree's architecture and workflow.

| Date | Debt wave | What was accepted | Owning constitutional documents |
|---|---|---|---|
| 2026-07-18 | Product founding compromises | No watermark, share prompt, free-tier caps, signed-in 7-day history | Product Brief |
| 2026-07-19 | Documentation governance | D0 lifecycle, append-only changelog, review workflow, ADR split | D0, L2 |
| 2026-07-19 | Engineering discipline | Replaceable subsystems, performance budgets, privacy-first boundaries | L1 |
| 2026-07-19 to 2026-07-27 | Execution architecture | Modular monolith, async AI, content-free telemetry, asset governance, CI gates | D1-D17 |

## 24. Future Debt Rules

Future debt must follow the same governance discipline as current debt.

| Rule ID | Rule | Meaning |
|---|---|---|
| FR-01 | Record debt when accepted | Do not wait for cleanup time |
| FR-02 | Name the owner | Every debt must have one accountable owner |
| FR-03 | Name the constitutional document | Every debt must point back to the document that makes it acceptable |
| FR-04 | Give it a trigger | Every debt must have a review or repayment trigger |
| FR-05 | Use severity honestly | High-risk debt must not be labeled as minor |
| FR-06 | Keep history append-only | Do not rewrite old debt records |
| FR-07 | Distinguish debt from architecture | If a compromise is permanent by design, L1/Dx should say so instead of L3 |
| FR-08 | Repay by evidence | Prefer debt repayment that is driven by actual cost or risk, not by aesthetics |

## 25. Document Control

L3 is a living governance document and must itself be maintained with the same discipline it imposes.

### Metadata and maintenance

| Field | Value |
|---|---|
| **Current status** | Approved |
| **Current version** | 1.0.0 |
| **Maintenance note** | Reviewed at every gate and every build milestone |
| **Revision rule** | PATCH for clarifications, MINOR for added debt history or categories, MAJOR for changes to the debt philosophy or lifecycle |
| **Approval rule** | The Founder approves changes; Claude drafts and records them |

### Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 1.0.0 | Approved | Founder | 2026-07-27 | Initial production version of L3 Technical Debt Register |

### Changelog

- **v1.0.0 (2026-07-27)** - Initial production version. Defined the technical debt philosophy, lifecycle, classification model, severity model, status model, record template, category map, master register, category-specific debt records, relationships, review process, repayment strategy, history frame, future debt rules, and document control for EditFree.

END OF L3
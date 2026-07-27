# L4 — Risk Register

> The permanent governance record of risk for EditFree. L4 records every meaningful business, product, technical, AI, operational, legal, security, privacy, financial, and organizational risk that emerges from the constitutional architecture.

| Field | Value |
|---|---|
| **Document ID** | L4 |
| **Title** | Risk Register |
| **Type** | Living |
| **Status** | Approved |
| **Version** | 1.0.0 |
| **Phase** | 0 — Governance |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [01 Product Brief](../01-product-brief.md) · [02 Architecture Plan](../02-architecture-plan.md) · [D0 Documentation Standards](../architecture/D0-documentation-standards.md) · [L1 Engineering Principles](L1-engineering-principles.md) · [L2 Decision Log](L2-decision-log.md) · [L3 Technical Debt Register](L3-technical-debt-register.md) |
| **Downstream** | D12 MVP Build Plan · D16 Testing Strategy · D17 Asset Management Strategy · release gates · incident response |
| **Last updated** | 2026-07-27 |

---

## Table of contents

1. [Purpose](#1-purpose)
2. [Risk Philosophy](#2-risk-philosophy)
3. [Risk Lifecycle](#3-risk-lifecycle)
4. [Risk Classification](#4-risk-classification)
5. [Probability Model](#5-probability-model)
6. [Impact Model](#6-impact-model)
7. [Risk Severity Matrix](#7-risk-severity-matrix)
8. [Risk Status Model](#8-risk-status-model)
9. [Risk Record Template](#9-risk-record-template)
10. [Risk Categories](#10-risk-categories)
11. [Master Risk Register](#11-master-risk-register)
12. [Product Risks](#12-product-risks)
13. [Technical Risks](#13-technical-risks)
14. [AI Risks](#14-ai-risks)
15. [Performance Risks](#15-performance-risks)
16. [Privacy & Security Risks](#16-privacy-security-risks)
17. [Infrastructure & DevOps Risks](#17-infrastructure-devops-risks)
18. [Business Risks](#18-business-risks)
19. [Legal & Compliance Risks](#19-legal-compliance-risks)
20. [Organizational Risks](#20-organizational-risks)
21. [Financial Risks](#21-financial-risks)
22. [Asset Risks](#22-asset-risks)
23. [Documentation & Governance Risks](#23-documentation-governance-risks)
24. [Risk Relationships](#24-risk-relationships)
25. [Risk Review Process](#25-risk-review-process)
26. [Risk Mitigation Strategy](#26-risk-mitigation-strategy)
27. [Escalation Model](#27-escalation-model)
28. [Risk History](#28-risk-history)
29. [Future Risk Rules](#29-future-risk-rules)
30. [Document Control](#30-document-control)

## 1. Purpose

L4 is the permanent record of risk in EditFree. It exists so the project can see its threats clearly, decide what to do about them, and keep those decisions visible over time. A risk that is not recorded is a surprise waiting to become an incident, a delay, a trust problem, or a cost overrun.

L4 does not create architecture. It records risks that emerge from the constitutional architecture defined by the Product Brief, the Architecture Plan, D0-D17, L1, L2, and L3. It answers six questions for every important risk:

- What is the risk?
- Why does it exist?
- What could trigger it?
- How likely is it?
- How bad would it be?
- What will we do about it, and who owns that response?

> **Why this matters:** EditFree is built by a small team with a strong product promise. The project cannot afford to discover its risks only after they become product failures.

## 2. Risk Philosophy

L4 follows a small set of governing principles so the register stays useful and does not turn into a fear catalog.

| ID | Principle | Meaning | Why it matters |
|---|---|---|---|
| RP-01 | Record what can hurt us | A risk is only useful if it is concrete enough to describe | Prevents vague anxiety from crowding out real hazards |
| RP-02 | Tie risk to architecture | Each risk must reference the constitutional document that creates or governs it | Keeps risk management grounded in actual design |
| RP-03 | Own the response | Every risk has a named owner | Prevents orphaned risk management |
| RP-04 | Separate likelihood from impact | A frequent annoyance is not the same as a rare catastrophe | Supports correct prioritization |
| RP-05 | Prefer mitigation over denial | A risk should be managed, not wished away | Makes the register operational |
| RP-06 | Keep history honest | The record must show what was true at the time | Prevents retroactive editing of risk memory |
| RP-07 | Escalate load-bearing risks | Risks that threaten the product promise must surface quickly | Protects the Brief’s core commitments |
| RP-08 | Risk records are governance records | L4 describes and tracks risks; it does not invent product policy | Keeps the document in its constitutional role |

## 3. Risk Lifecycle

Every risk moves through a governed lifecycle. The lifecycle keeps the register current and makes changes visible.

```mermaid
stateDiagram-v2
    [*] --> Identified: risk recognized
    Identified --> Assessed: probability and impact are scored
    Assessed --> Mitigating: mitigation work begins
    Mitigating --> Monitoring: mitigation is in place and watched
    Monitoring --> Accepted: risk remains but is consciously accepted
    Monitoring --> Closed: risk no longer applies or has been removed
    Accepted --> Monitoring: trigger or conditions change
    Mitigating --> Escalated: risk worsens or breach is imminent
    Escalated --> Mitigating: action plan applied
    Closed --> Archived: historical record retained
    Accepted --> Archived
    Archived --> [*]
```

| ID | Lifecycle step | What happens | Output |
|---|---|---|---|
| RL-01 | Identified | A risk is recognized | Candidate risk item |
| RL-02 | Assessed | Probability, impact, and severity are scored | L4 entry |
| RL-03 | Mitigating | A mitigation is active | Mitigation plan |
| RL-04 | Monitoring | The risk is being watched for triggers | Review cadence |
| RL-05 | Accepted | The team consciously accepts the residual risk | Acceptance record |
| RL-06 | Closed | The risk is removed or no longer applies | Closed record |
| RL-07 | Escalated | The risk is threatening the product or roadmap | Escalation action |
| RL-08 | Archived | Historical record only | Stable history |

## 4. Risk Classification

Classification keeps risks grouped by the part of the system or business they threaten.

| ID | Category | Scope | Typical owning documents |
|---|---|---|---|
| RC-01 | Product | User demand, positioning, adoption, and product-market fit | Product Brief, D12, L2 |
| RC-02 | Technical | Architecture, seams, maintainability, correctness | D1-D17, L1, L3 |
| RC-03 | AI | Model quality, provider behavior, prompt integrity, and AI job flow | D3, D14, D16 |
| RC-04 | Performance | Latency, bundle size, responsiveness, and load cost | D5, D7, D10 |
| RC-05 | Privacy & Security | Retention, leakage, auth, abuse, and attack surface | D4, D8, D9, D10, D16 |
| RC-06 | Infrastructure & DevOps | Deploys, rollback, environments, secrets, observability, and operations | D10, D11, D16 |
| RC-07 | Business | Distribution, retention, conversion, pricing, and growth | Product Brief, D12, L2 |
| RC-08 | Legal & Compliance | Data handling, provenance, licensing, and regulatory posture | D4, D17, L1 |
| RC-09 | Organizational | Ownership, memory, process load, and decision discipline | D0, L1, L2, L3, L4 |
| RC-10 | Financial | Burn, free-tier consumption, and cost volatility | Product Brief, D5, D10, D11 |
| RC-11 | Asset | Storage, naming, versioning, cache, and provenance | D17, D4, D5 |
| RC-12 | Documentation & Governance | Document drift, missing history, and governance gaps | D0, L2, L3, L4 |

## 5. Probability Model

Probability is the chance that a risk will materialize over the relevant horizon.

| ID | Probability | Meaning | Typical use |
|---|---|---|---|
| RPR-01 | Low | Unlikely in the current phase or with current controls | Rare but serious threats |
| RPR-02 | Medium | Plausible under current conditions | Risks that need active monitoring |
| RPR-03 | High | Likely unless actively managed | Risks that need immediate mitigation |
| RPR-04 | Very high | Expected or already appearing | Risks that need escalation |

### Probability guidance

| Signal | Meaning |
|---|---|
| Rare trigger with strong controls | Low |
| Several credible triggers, but not yet active | Medium |
| Existing product conditions already point toward occurrence | High |
| Risk is showing early warnings now | Very high |

## 6. Impact Model

Impact is the size of the damage if the risk materializes.

| ID | Impact | Meaning | Examples |
|---|---|---|---|
| RI-01 | Low | Minor annoyance or localized cleanup | Small workflow friction |
| RI-02 | Medium | Noticeable project slowdown or quality loss | Rework, delayed milestone, extra support burden |
| RI-03 | High | Major milestone delay, serious trust damage, or material cost increase | Lost release window, privacy scare, provider instability |
| RI-04 | Critical | Threatens the product promise, safety, or viability | Core promise failure, legal exposure, severe budget breach |

## 7. Risk Severity Matrix

Severity combines probability and impact so the register can be prioritized consistently.

| Severity | ID | Typical probability | Typical impact | Action |
|---|---|---|---|---|
| Low | RS-01 | Low | Low | Track |
| Moderate | RS-02 | Low or Medium | Medium | Mitigate when adjacent work occurs |
| High | RS-03 | Medium or High | High | Mitigate with an owner and trigger |
| Critical | RS-04 | High or Very high | Critical | Escalate immediately |

```mermaid
graph TB
    P1[Low probability] --> S1[Low severity]
    P2[Medium probability] --> S2[Moderate or High severity]
    P3[High probability] --> S3[High or Critical severity]
    I1[Low impact] --> S1
    I2[Medium impact] --> S2
    I3[High impact] --> S3
    I4[Critical impact] --> S4[Critical severity]
```

## 8. Risk Status Model

Risk status describes where the risk sits right now.

| ID | Status | Meaning | Can downstream work rely on it? |
|---|---|---|---|
| RS-01 | Open | Risk exists and is being tracked | Yes, with awareness |
| RS-02 | Mitigating | A mitigation is active | Yes, while mitigation holds |
| RS-03 | Monitoring | The risk is not active right now but remains relevant | Yes |
| RS-04 | Accepted | The team consciously accepts the risk | Yes, by policy |
| RS-05 | Escalated | The risk needs urgent attention | Only with active response |
| RS-06 | Closed | The risk no longer applies or has been removed | Yes |
| RS-07 | Deferred | The risk is known but not yet scheduled for action | Yes, but weakly |
| RS-08 | Archived | Historical record only | No, except for history |

## 9. Risk Record Template

Every risk entry follows the same shape.

| Field | Required content |
|---|---|
| Risk ID | RISK- prefixed identifier |
| Title | Short, specific title |
| Description | What the risk is |
| Root cause | Why it exists |
| Trigger | What could cause it to surface |
| Probability | One of the RPR-* values |
| Impact | One of the RI-* values |
| Severity | One of the RS-* severity values |
| Current status | One of the RS-* statuses |
| Owner | Named person responsible |
| Mitigation strategy | What we do to reduce likelihood or impact |
| Contingency plan | What we do if the risk occurs |
| Early warning indicators | What we watch for |
| Related ADR (if any) | ADR reference or None |
| Related Technical Debt (if any) | L3 reference or None |
| Owning constitutional document | The document that governs the risk |
| Review cadence | How often the risk is reviewed |

### Canonical record shape

| Risk ID | Title | Owner | Probability | Impact | Severity | Current status | Owning constitutional document |
|---|---|---|---|---|---|---|---|
| RISK-0001 | Fastest-and-lightest promise slips | Founder | RPR-02 | RI-04 | RS-04 | Open | Product Brief, D5 Performance Budgets, D7 Client Architecture |

## 10. Risk Categories

L4 uses named categories so the master register can be scanned by concern area.

| ID | Category | What it covers | Main ownership |
|---|---|---|---|
| CAT-01 | Product Risks | Demand, retention, positioning, and user fit | Product Brief, D12 |
| CAT-02 | Technical Risks | Architecture, seams, correctness, and maintainability | D1-D17, L1 |
| CAT-03 | AI Risks | Quality, provider dependency, prompt behavior, and job flow | D3, D14, D16 |
| CAT-04 | Performance Risks | Latency, payload, and responsiveness | D5, D7, D10 |
| CAT-05 | Privacy & Security Risks | Retention, leakage, auth, abuse, and attack surface | D4, D8, D9, D10, D16 |
| CAT-06 | Infrastructure & DevOps Risks | Deploys, rollback, environments, secrets, and ops discipline | D10, D11, D16 |
| CAT-07 | Business Risks | Distribution, conversion, growth, and retention economics | Product Brief, D12, L2 |
| CAT-08 | Legal & Compliance Risks | Licensing, provenance, data handling, and regulatory posture | D4, D17, L1 |
| CAT-09 | Organizational Risks | Ownership, process load, and decision discipline | D0, L1, L2, L3, L4 |
| CAT-10 | Financial Risks | Burn, free-tier exhaustion, and cost volatility | Product Brief, D5, D10, D11 |
| CAT-11 | Asset Risks | Asset storage, naming, versioning, cache, and provenance | D17, D4, D5 |
| CAT-12 | Documentation & Governance Risks | Document drift, missing history, and governance gaps | D0, L2, L3, L4 |

## 11. Master Risk Register

This is the canonical index of risks currently known to EditFree.

| Risk ID | Title | Description | Root cause | Trigger | Probability | Impact | Severity | Current status | Owner | Mitigation strategy | Contingency plan | Early warning indicators | Related ADR | Related Technical Debt | Owning constitutional document | Review cadence |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| RISK-0001 | Fastest-and-lightest promise slips | The product becomes too slow or too heavy for the launch device class | Performance budgets are hard to maintain across many small decisions | Bundle growth, heavier UI, or slower provider paths | RPR-03 | RI-04 | RS-04 | Open | Founder | Enforce D5 budgets, D16 verification, and bundle discipline | Shrink scope, remove heavy features, or delay release | Bundle size creep, slower TTI, low-end device regressions | ADR-0021, ADR-0023 | TD-0010, TD-0011 | Product Brief, D5, D7, D13 | Every gate |
| RISK-0002 | AI provider instability | A provider changes behavior, quotas, or terms and degrades the hero feature | Free-tier dependency and vendor variability | Quota exhaustion, API regressions, policy changes | RPR-03 | RI-03 | RS-04 | Open | Claude | Keep provider abstraction, benchmarking, and fallback chains active | Switch provider chain or reduce hero-feature load | Error-rate spikes, latency spikes, provider alerts | ADR-0015, ADR-0006 | TD-0003, TD-0004 | D3 AI Pipeline, D2 Tech Stack | Every gate |
| RISK-0003 | Privacy promise fails mechanically | User content is retained, logged, or exposed longer than promised | Data lifecycle and observability edges can drift | Missing deletion clock, logging regression, backup confusion | RPR-02 | RI-04 | RS-04 | Open | Claude | Use D4 lifecycle rules, content-free telemetry, and deletion verification | Freeze affected surfaces and purge affected data | Orphaned objects, log entries with content, failed sweep audits | ADR-0016, ADR-0024, ADR-0026 | TD-0012, TD-0013, TD-0021 | D4 Data Privacy, D10 Observability | Every gate |
| RISK-0004 | Free-tier economics break | Costs outrun the available free tiers before revenue exists | Generous caps and AI-heavy usage consume scarce free capacity | Growth spike, provider pricing shift, or misestimated burn | RPR-03 | RI-03 | RS-04 | Open | Founder | Track cost telemetry, keep caps tunable, and maintain provider exit paths | Tighten caps, reduce AI scope, or switch providers | Burn trend rises, free-tier thresholds near exhaustion | ADR-0004, ADR-0029 | TD-0008 | Product Brief, D10 Observability, D11 DevOps | Every gate and monthly review |
| RISK-0005 | Data retention promise is misunderstood | Team or users interpret the 7-day history differently than the actual mechanics | Product promise and storage clocks can be confused | Support issue, stale wording, or implementation drift | RPR-02 | RI-03 | RS-03 | Open | Founder | Keep D4, product copy, and deletion proof aligned | Clarify public wording and adjust product behavior | Support questions, inconsistent copy, failed audits | ADR-0024, ADR-0025 | TD-0013 | Product Brief, D4 Data Privacy | Every gate |
| RISK-0006 | Client complexity grows too fast | Local editing, recovery, and export logic become too large for the browser shell | Thin-client promise pushes more responsibility into the client | More tools, richer state, or export edge cases | RPR-03 | RI-03 | RS-03 | Open | Claude | Preserve seam boundaries, keep local-first scope narrow, and verify on reference hardware | Move selected work server-side or reduce client scope | Rising component complexity, state bugs, slow interactions | ADR-0018, ADR-0019, ADR-0027 | TD-0005, TD-0006, TD-0015 | D7 Client Architecture, D9 State Data Flow | Every build milestone |
| RISK-0007 | Architecture drift breaks replaceability | Modules begin to depend on internals instead of seams | Shared tables, direct vendor calls, or boundary erosion | Shortcut patches, pressure to ship, or missing enforcement | RPR-02 | RI-03 | RS-03 | Open | Claude | Enforce module rules, architecture tests, and explicit seams | Re-cut the boundary and pay down debt immediately | Cross-module imports, shared ownership leaks, seam bypasses | ADR-0004, ADR-0007, ADR-0008 | TD-0001, TD-0002 | D1 System Architecture, L1 Engineering Principles | Every gate |
| RISK-0008 | Prompt or benchmark drift invalidates AI evidence | Prompt changes or benchmark changes make old AI quality claims meaningless | Prompt assets and benchmark sets can diverge from reality | Model updates, prompt edits, or benchmark refreshes | RPR-02 | RI-03 | RS-03 | Open | Claude | Version prompts, preserve benchmark provenance, and require regression evidence | Rebaseline quality claims before shipping | Lower benchmark scores, changed golden outputs, unpinned prompt versions | ADR-0036 | TD-0018 | D3 AI Pipeline, D14 AI Prompt Library, D16 Verification | Every build milestone |
| RISK-0009 | Release pipeline becomes unreliable | Deployment, rollback, or versioning steps become non-boring | Operational changes accumulate and parity is lost | Failed deploy, rollback rehearsal gap, config drift | RPR-02 | RI-03 | RS-03 | Open | Claude | Keep immutable artifacts, runbook discipline, and verification gates | Halt releases until the pipeline is reverified | Failed rollbacks, missing deploy markers, manual fixes | ADR-0030, ADR-0031 | TD-0020 | D11 DevOps Platform, D16 Verification | Every gate |
| RISK-0010 | Cost telemetry is misleading | Burn data fails to reflect actual AI or infrastructure cost | Instrumentation gaps or noisy attribution | Missing event, partial provider reporting, or wrong rollup | RPR-02 | RI-03 | RS-03 | Open | Claude | Keep cost telemetry day-one and cross-check against provider invoices | Reduce spending based on conservative assumptions | Burn ledger mismatch, unexplained cost spikes | ADR-0032 | TD-0008, TD-0012 | D10 Observability, D11 DevOps Platform | Every gate and monthly review |
| RISK-0011 | Asset lineage or cache rules break | Asset references become ambiguous or caches act like alternate truth | Versioning and cache control can drift | Asset migrations, cache invalidation mistakes, or name reuse | RPR-02 | RI-03 | RS-03 | Open | Claude | Keep explicit identity, provenance, and canonical-reference rules in D17 | Rebuild asset inventory and invalidate derived caches | Duplicate names, stale cache hits, missing provenance | ADR-0034, ADR-0035, ADR-0036 | TD-0017, TD-0018, TD-0022 | D17 Asset Management Strategy, D4 Data Privacy | Every build milestone |
| RISK-0012 | Documentation or governance memory decays | Decisions, debt, or risks stop reflecting reality after multiple sessions | Living docs require active maintenance | Missed review cadence or stale record updates | RPR-03 | RI-03 | RS-03 | Open | Founder | Review L2-L4 at every gate and milestone | Reconstruct history from upstream docs and update records immediately | Stale status fields, missing links, repeated debates | ADR-0037, ADR-0039, ADR-0041 | TD-0019, TD-0020, TD-0026, TD-0028 | D0 Documentation Standards, L2-L4 | Every gate |
| RISK-0013 | Low-end device behavior diverges from assumptions | The reference device class performs worse than expected | Product promise depends on real India-first devices | Field device variation, browser changes, or heavier bundles | RPR-02 | RI-04 | RS-04 | Open | Founder | Measure on reference profiles and keep budgets strict | Reduce feature scope or revise the performance promise | Rising interaction delay, failed device profiling | ADR-0023 | TD-0009 | Product Brief, D5 Performance Budgets | Every build milestone |
| RISK-0014 | Anonymous-to-account conversion underperforms | Users do not sign up enough to justify the bounded-history ladder | The product avoids forcing sign-up and avoids watermark pressure | Low account conversion or weak retention loop | RPR-02 | RI-03 | RS-03 | Open | Founder | Keep the share prompt, history value, and cap uplift clear | Adjust onboarding or retention incentives | Low sign-up rate, low return visits, weak export sharing | ADR-0020, ADR-0024 | TD-0007 | Product Brief, D13 Design System, D17 Asset Strategy | Every gate |
| RISK-0015 | Product scope grows faster than the team | New features outpace the governance and build capacity of a two-person team | Full creative-suite ambition sits behind a narrow MVP | Pressure for templates, collaboration, or mobile scope | RPR-03 | RI-03 | RS-03 | Open | Founder | Keep the roadmap milestone-gated and feature requests evidence-based | Defer non-MVP scope or add explicit phase boundaries | Large backlog, repeated scope requests, milestone slips | ADR-0042 | TD-0023 | Product Brief, D12 Roadmap, L1 | Every gate |
| RISK-0016 | Legal provenance gaps appear in assets | An asset is used without clear source, rights, or license lineage | Asset governance must track source and usage terms | Imported assets, benchmark set growth, or missing metadata | RPR-02 | RI-03 | RS-04 | Open | Claude | Require provenance on every governed asset class and keep the asset inventory complete | Remove the asset from active use and replace it with a compliant one | Missing source data, unverified license, asset reuse without lineage | ADR-0036 | TD-0018 | D17 Asset Management Strategy, D15 Competitor Research | Every gate |
| RISK-0017 | Incident response knowledge does not survive sessions | Operational response becomes fragile because procedures live in memory instead of records | Small-team memory is transient | New incident, personnel absence, or stale runbook | RPR-02 | RI-03 | RS-03 | Open | Claude | Keep runbooks, L2/L4, and D11 procedures explicit and maintained | Rebuild the response playbook from documented procedures | Confusion during deploy or incident handling | ADR-0041 | TD-0026 | D0 Documentation Standards, D11 DevOps Platform | Every gate |
| RISK-0018 | Privacy or telemetry boundaries leak during debugging | Debugging pressure tempts the team to add content-bearing logs or snapshots | The highest-value debugging data is also the riskiest | Hard-to-diagnose issue or repeated incident | RPR-02 | RI-04 | RS-04 | Open | Claude | Keep D10 content-free and use requestId joins plus synthetic repros | Remove the leaking instrumentation immediately | Content in logs, ad hoc debugging copies, privacy exceptions | ADR-0026 | TD-0012, TD-0021 | D4 Data Privacy, D10 Observability | Every gate |
| RISK-0019 | Operational config drifts from policy | Caps, TTLs, or alerts change without the corresponding governance record | Some values are runtime-configurable by design | Hotfixes, dashboard edits, or missed append-history updates | RPR-02 | RI-03 | RS-03 | Open | Claude | Version config, log changes, and review them as governance records | Roll back the config and reconcile the history | Mismatch between docs and runtime, unexplained operational behavior | ADR-0029, ADR-0031 | TD-0016, TD-0019, TD-0027 | D11 DevOps Platform, D0 Documentation Standards | Every gate |
| RISK-0020 | Backup or restore assumptions fail | Backups exist but cannot restore the expected state or respect privacy separation | Recovery drills are needed but easy to defer | Restore drill failure, schema mismatch, or mis-scoped backup | RPR-02 | RI-04 | RS-04 | Open | Claude | Rehearse restore, verify backups, and keep content and metadata separated | Freeze restore-dependent releases and repair the recovery path | Failed drill, slow restores, privacy mismatch in backups | ADR-0030 | TD-0020 | D4 Data Privacy, D11 DevOps Platform, D16 Verification | Every gate and quarterly |
| RISK-0021 | Decision history becomes ambiguous | L2 entries fail to explain what was decided, why, or what was rejected | Decision logging competes with shipping pressure | Missing L2 updates, duplicated records, or stale ADR pointers | RPR-03 | RI-03 | RS-03 | Open | Founder | Keep L2 current, append-only, and linked to ADRs where required | Reconstruct decision history from upstream docs and session notes | Repeated debates, missing rationale, broken links | ADR-0039, ADR-0040 | TD-0028 | D0 Documentation Standards, L2 Decision Log | Every gate |
| RISK-0022 | Technical debt grows without repayment windows | Accepted shortcuts remain open too long and become normalized | L3 items require active review to stay temporary | Missed review cadence, urgent feature work, or large shortcut intake | RPR-03 | RI-03 | RS-03 | Open | Claude | Keep L3 repayment triggers specific and review them at each milestone | Schedule concentrated repayment or redesign the shortcut into architecture | Large open debt count, repeated workaround reliance | ADR-0040 | TD-0027 | D0 Documentation Standards, L3 Technical Debt Register | Every gate |
| RISK-0023 | Product promise and public wording diverge | The brief or user-facing language says more than the mechanism can support | Honest-minimum posture requires precise wording | Copy drift, feature launch, or changed implementation | RPR-02 | RI-04 | RS-04 | Open | Founder | Keep product wording aligned with D4, D5, D10, and D17 mechanics | Update the promise or the mechanism before launch | Confusing copy, support questions, mismatched claims | ADR-0024, ADR-0025, ADR-0043 | TD-0013, TD-0025 | Product Brief, D4 Data Privacy, D13 Design System | Every gate |
| RISK-0024 | Cost controls lag usage growth | Free-tier spend rises faster than the team can respond | Generous caps and AI usage create burn pressure | Growth, abuse, or provider price shift | RPR-03 | RI-03 | RS-04 | Open | Founder | Use cost telemetry, cap controls, and provider exit paths | Reduce caps, disable expensive paths, or switch providers | Daily burn spikes, quota pressure, provider warnings | ADR-0029, ADR-0032 | TD-0008 | Product Brief, D10 Observability, D11 DevOps | Every gate and monthly review |
| RISK-0025 | Legal or compliance posture is incomplete | Data handling, provenance, or retention promises may be insufficient for market scrutiny | The product handles user content and AI assets | Policy review, user complaint, or launch expansion | RPR-02 | RI-03 | RS-03 | Open | Founder | Keep D4, D17, and product wording honest and conservative | Narrow launch claims or revise the governing docs | Policy gaps, ambiguous retention language, provenance ambiguity | ADR-0016, ADR-0036 | TD-0018, TD-0025 | D4 Data Privacy, D17 Asset Strategy | Every gate |

## 12. Product Risks

Product risks threaten whether EditFree solves the intended user problem and remains compelling.

| Risk ID | Title | Why it exists | Trigger | Mitigation | Contingency | Owning constitutional document | Review cadence |
|---|---|---|---|---|---|---|---|
| RISK-0001 | Fastest-and-lightest promise slips | Performance budgets are hard to maintain across small decisions | Bundle growth or slower paths | Enforce D5 and D16 | Reduce scope or delay release | Product Brief, D5, D7 | Every gate |
| RISK-0014 | Anonymous-to-account conversion underperforms | The product avoids forcing sign-up and avoids watermark pressure | Weak onboarding or retention loop | Keep history value and share prompt clear | Adjust incentives | Product Brief, D13, D17 | Every gate |
| RISK-0015 | Product scope grows faster than the team | Suite ambition sits behind a narrow MVP | Feature pressure | Keep roadmap milestone-gated | Defer non-MVP scope | Product Brief, D12, L1 | Every gate |
| RISK-0023 | Product promise and public wording diverge | The brief and user-facing wording can drift from mechanics | Copy drift or feature launch | Keep wording aligned with governance docs | Update promise or mechanism | Product Brief, D4, D13 | Every gate |

## 13. Technical Risks

Technical risks threaten architecture stability, correctness, and maintainability.

| Risk ID | Title | Why it exists | Trigger | Mitigation | Contingency | Owning constitutional document | Review cadence |
|---|---|---|---|---|---|---|---|
| RISK-0007 | Architecture drift breaks replaceability | Modules can begin to depend on internals | Shortcut patches or missing enforcement | Module rules and architecture tests | Re-cut boundary and repay debt | D1, L1 | Every gate |
| RISK-0008 | Prompt or benchmark drift invalidates AI evidence | Prompt and benchmark assets evolve | Model update or prompt edits | Version prompts and preserve provenance | Rebaseline before shipping | D3, D14, D16 | Every build milestone |
| RISK-0011 | Asset lineage or cache rules break | Asset identity and cache rules can drift | Asset migration or invalidation mistakes | Keep canonical-reference rules in D17 | Rebuild inventory and invalidate cache | D17, D4, D5 | Every build milestone |
| RISK-0022 | Technical debt grows without repayment windows | Shortcuts can become normalized | Missed review cadence | Keep repayment triggers specific | Schedule concentrated repayment | D0, L3 | Every gate |

## 14. AI Risks

AI risks threaten model quality, provider reliability, or prompt integrity.

| Risk ID | Title | Why it exists | Trigger | Mitigation | Contingency | Owning constitutional document | Review cadence |
|---|---|---|---|---|---|---|---|
| RISK-0002 | AI provider instability | Providers can change behavior or terms | Quota or policy change | Keep abstraction and fallback chains | Switch provider chain | D3, D2 | Every gate |
| RISK-0008 | Prompt or benchmark drift invalidates AI evidence | Prompt and benchmark assets can diverge from reality | Prompt revisions or model updates | Version prompts and benchmark sets | Rebaseline quality claims | D3, D14, D16 | Every build milestone |
| RISK-0025 | Legal or compliance posture is incomplete | AI assets and data handling can create licensing or compliance pressure | Policy review or expansion | Keep governance docs honest | Narrow claims or revise docs | D4, D17 | Every gate |

## 15. Performance Risks

Performance risks threaten speed, responsiveness, and cost-per-interaction.

| Risk ID | Title | Why it exists | Trigger | Mitigation | Contingency | Owning constitutional document | Review cadence |
|---|---|---|---|---|---|---|---|
| RISK-0001 | Fastest-and-lightest promise slips | Small regressions accumulate | Bundle or latency growth | Strict budgets and measurement | Reduce scope | Product Brief, D5, D7 | Every gate |
| RISK-0010 | Cost telemetry is misleading | Burn data may not reflect real spend | Missing or noisy instrumentation | Day-one cost telemetry | Use conservative assumptions | D10, D11 | Every gate and monthly review |
| RISK-0013 | Low-end device behavior diverges from assumptions | Device/network variation can be worse than expected | Field device variation | Measure on reference profiles | Reduce scope or revise promise | Product Brief, D5 | Every build milestone |
| RISK-0024 | Cost controls lag usage growth | Free-tier spend may outrun controls | Usage spike or price shift | Keep cost telemetry and cap controls | Reduce caps or switch providers | Product Brief, D10, D11 | Every gate |

## 16. Privacy & Security Risks

Privacy and security risks threaten user trust, content safety, and exposure boundaries.

| Risk ID | Title | Why it exists | Trigger | Mitigation | Contingency | Owning constitutional document | Review cadence |
|---|---|---|---|---|---|---|---|
| RISK-0003 | Privacy promise fails mechanically | Retention or logging can drift beyond policy | Deletion clock failure or logging regression | D4 lifecycle rules and D10 content-free telemetry | Freeze and purge affected data | D4, D10 | Every gate |
| RISK-0005 | Data retention promise is misunderstood | The 7-day history exception can be misread | Copy drift or support issue | Keep wording aligned with D4 | Clarify public wording | Product Brief, D4 | Every gate |
| RISK-0018 | Privacy or telemetry boundaries leak during debugging | Debug pressure tempts content-bearing instrumentation | Hard-to-diagnose issue | Keep D10 content-free and use requestId joins | Remove leaking instrumentation | D4, D10 | Every gate |
| RISK-0025 | Legal or compliance posture is incomplete | Content handling and provenance may be insufficient | Launch review or expansion | Keep governing docs conservative | Narrow claims or update docs | D4, D17 | Every gate |

## 17. Infrastructure & DevOps Risks

Infrastructure and DevOps risks threaten shipping, rollback, and operational control.

| Risk ID | Title | Why it exists | Trigger | Mitigation | Contingency | Owning constitutional document | Review cadence |
|---|---|---|---|---|---|---|---|
| RISK-0009 | Release pipeline becomes unreliable | Deploys, rollback, or versioning can drift | Failed deploy or config drift | Immutable artifacts and runbook discipline | Halt releases and reverify pipeline | D11, D16 | Every gate |
| RISK-0020 | Backup or restore assumptions fail | Recovery paths can be untested | Restore drill failure | Rehearse restore and verify backups | Freeze restore-dependent releases | D4, D11, D16 | Every gate and quarterly |
| RISK-0017 | Incident response knowledge does not survive sessions | Procedures can live only in memory | New incident or personnel absence | Keep runbooks and governance docs current | Rebuild response playbook from docs | D0, D11 | Every gate |

## 18. Business Risks

Business risks threaten demand, retention, and go-to-market viability.

| Risk ID | Title | Why it exists | Trigger | Mitigation | Contingency | Owning constitutional document | Review cadence |
|---|---|---|---|---|---|---|---|
| RISK-0014 | Anonymous-to-account conversion underperforms | The product avoids forcing sign-up | Low sign-up or weak retention | Keep history value and share prompt clear | Adjust onboarding | Product Brief, D13, D17 | Every gate |
| RISK-0015 | Product scope grows faster than the team | Suite ambition exceeds team capacity | Feature pressure | Keep roadmap gated | Defer non-MVP scope | Product Brief, D12, L1 | Every gate |
| RISK-0024 | Cost controls lag usage growth | Growth can outpace free-tier economics | Growth spike or price shift | Maintain cost telemetry and caps | Reduce caps or switch providers | Product Brief, D10, D11 | Every gate and monthly review |

## 19. Legal & Compliance Risks

Legal and compliance risks threaten launch legality, licensing clarity, and public claims.

| Risk ID | Title | Why it exists | Trigger | Mitigation | Contingency | Owning constitutional document | Review cadence |
|---|---|---|---|---|---|---|---|
| RISK-0016 | Legal provenance gaps appear in assets | Assets may be reused without clear lineage | Imported or benchmark assets | Require provenance on governed asset classes | Remove noncompliant assets | D17, D15 | Every gate |
| RISK-0025 | Legal or compliance posture is incomplete | Licensing or retention claims may be too broad | Review or expansion | Keep D4 and D17 honest | Narrow launch claims | D4, D17, L1 | Every gate |

## 20. Organizational Risks

Organizational risks threaten the project’s ability to remember, decide, and execute consistently across sessions.

| Risk ID | Title | Why it exists | Trigger | Mitigation | Contingency | Owning constitutional document | Review cadence |
|---|---|---|---|---|---|---|---|
| RISK-0012 | Documentation or governance memory decays | Living docs require active maintenance | Missed cadence or stale records | Review L2-L4 at every gate | Reconstruct from upstream docs | D0, L2-L4 | Every gate |
| RISK-0017 | Incident response knowledge does not survive sessions | Operational memory is transient | New incident | Keep runbooks explicit | Rebuild from docs | D0, D11 | Every gate |
| RISK-0021 | Decision history becomes ambiguous | L2 entries can drift or be incomplete | Missing L2 updates | Keep L2 current and linked | Reconstruct history from upstream docs | D0, L2 | Every gate |

## 21. Financial Risks

Financial risks threaten the $0-until-revenue constraint and the ability to keep the product alive on free tiers.

| Risk ID | Title | Why it exists | Trigger | Mitigation | Contingency | Owning constitutional document | Review cadence |
|---|---|---|---|---|---|---|---|
| RISK-0004 | Free-tier economics break | AI-heavy usage can outrun free capacity | Growth or provider price change | Track cost telemetry and keep caps tunable | Tighten caps or reduce AI scope | Product Brief, D10, D11 | Every gate and monthly review |
| RISK-0010 | Cost telemetry is misleading | Burn truth can be incomplete | Instrumentation gaps | Day-one cost telemetry | Use conservative assumptions | D10, D11 | Every gate and monthly review |
| RISK-0024 | Cost controls lag usage growth | Cost pressure can rise faster than controls | Usage spike | Maintain controls and telemetry | Reduce caps or switch providers | Product Brief, D10, D11 | Every gate and monthly review |

## 22. Asset Risks

Asset risks threaten the integrity, lineage, and cache behavior of non-code assets.

| Risk ID | Title | Why it exists | Trigger | Mitigation | Contingency | Owning constitutional document | Review cadence |
|---|---|---|---|---|---|---|---|
| RISK-0011 | Asset lineage or cache rules break | Asset identity and cache can drift | Asset migration or invalidation mistakes | Keep canonical-reference rules in D17 | Rebuild inventory and invalidate caches | D17, D4, D5 | Every build milestone |
| RISK-0016 | Legal provenance gaps appear in assets | Asset source and license data can be incomplete | New imports or benchmark growth | Require provenance metadata | Remove noncompliant assets | D17, D15 | Every gate |

## 23. Documentation & Governance Risks

Documentation and governance risks threaten the records that keep the project coherent.

| Risk ID | Title | Why it exists | Trigger | Mitigation | Contingency | Owning constitutional document | Review cadence |
|---|---|---|---|---|---|---|---|
| RISK-0012 | Documentation or governance memory decays | Living docs need active maintenance | Missed cadence | Review L2-L4 at every gate | Reconstruct from upstream docs | D0, L2-L4 | Every gate |
| RISK-0021 | Decision history becomes ambiguous | L2 can stop reflecting reality | Missing updates | Keep L2 current and linked | Rebuild history from records | D0, L2 | Every gate |
| RISK-0022 | Technical debt grows without repayment windows | L3 can become a graveyard | Missed review cadence | Keep repayment triggers specific | Schedule concentrated repayment | D0, L3 | Every gate |
| RISK-0023 | Product promise and public wording diverge | Copy and mechanics can drift apart | Copy drift or feature launch | Keep wording aligned with governance docs | Update promise or mechanism | Product Brief, D4, D13 | Every gate |

## 24. Risk Relationships

Risks are often connected. One can amplify another, and some are mitigations for others.

| Relationship ID | Relationship | Meaning | Example |
|---|---|---|---|
| RR-01 | Amplifies | One risk makes another worse | Cost telemetry drift amplifies free-tier burn risk |
| RR-02 | Constrains | One risk limits the available response to another | Privacy risk constrains debugging options |
| RR-03 | Cascades | One risk can trigger a chain of other risks | Release pipeline failure can delay milestones |
| RR-04 | Shares mitigation | Two risks can be reduced by the same control | Content-free telemetry helps privacy and debugging risk |
| RR-05 | Shares owner | One owner can manage multiple linked risks | Founder owns product and business promise risks |
| RR-06 | Cross-category | A risk touches multiple categories | Process-and-delete touches privacy, asset, and business risks |

```mermaid
flowchart LR
    A[RISK-0003 privacy promise fails] --> B[RISK-0018 telemetry leakage]
    C[RISK-0004 free-tier economics break] --> D[RISK-0024 cost controls lag growth]
    E[RISK-0011 asset lineage breaks] --> F[RISK-0016 legal provenance gaps]
    G[RISK-0012 governance memory decays] --> H[RISK-0021 decision history ambiguous]
```

## 25. Risk Review Process

The review process keeps L4 aligned with reality and avoids stale threat models.

| ID | Step | What happens | Owner | Output |
|---|---|---|---|---|
| RR-01 | Identify | A new risk appears | Claude or Founder | Candidate risk |
| RR-02 | Assess | Probability, impact, severity, and trigger are scored | Claude | L4 entry |
| RR-03 | Mitigate | A mitigation strategy is selected | Owner | Active plan |
| RR-04 | Monitor | Indicators are watched at the stated cadence | Owner | Updated status |
| RR-05 | Escalate | High-severity risk is elevated | Founder | Immediate action |
| RR-06 | Close | Risk no longer applies or is no longer relevant | Founder | Closed record |

**Review rules.**

- Every risk must name its owner before it is recorded.
- Every risk must point to the constitutional document that governs it.
- Review cadence must be specific.
- A risk with no mitigation or contingency is incomplete.

## 26. Risk Mitigation Strategy

Mitigation strategy defines the general ways EditFree reduces risk.

| Strategy ID | Strategy | When to use it | What it looks like |
|---|---|---|---|
| RPR-05 | Reduce | Lower likelihood or impact through architecture or process | Add verification, tighten budgets, improve records |
| RPR-06 | Avoid | Remove the condition that creates the risk | Drop a risky feature or narrow scope |
| RPR-07 | Transfer | Move part of the burden to a vendor or external control | Use a provider feature or managed service control |
| RPR-08 | Accept | Consciously tolerate residual risk | Keep a known low-severity risk with monitoring |
| RPR-09 | Prepare | Keep a contingency ready without fully removing the risk | Rehearsed rollback, purge, or fallback path |

**Mitigation rules.**

- Mitigation must be consistent with the governing architecture.
- If a mitigation conflicts with a constitutional promise, the architecture must be revised first.
- The best mitigation is usually the smallest one that actually changes the probability or impact.
- Every accepted risk needs at least one mitigation or one explicit acceptance rationale.

## 27. Escalation Model

Escalation defines when a risk becomes urgent.

| Escalation level | ID | Meaning | Action |
|---|---|---|---|
| Watch | RISK-ES-01 | Risk is real but controlled | Monitor at cadence |
| Concern | RISK-ES-02 | Indicators are worsening | Increase review frequency |
| Action needed | RISK-ES-03 | Risk needs mitigation work now | Assign work and owner |
| Immediate | RISK-ES-04 | Risk threatens release or trust | Pause affected work and escalate to Founder |

### Escalation triggers

- A risk reaches Critical severity.
- A risk’s early warning indicators worsen across two review cycles.
- A mitigation fails or reveals a new failure mode.
- A risk touches the product promise, privacy promise, or release gate.

## 28. Risk History

The history below captures the founding risk patterns that shaped EditFree.

| Date | Risk wave | Key risks | Owning constitutional documents |
|---|---|---|---|
| 2026-07-18 | Product founding risks | Free-tier burn, no-watermark growth, privacy trust, India-first performance | Product Brief |
| 2026-07-19 | Documentation governance risks | Decision amnesia, stale records, review drift | D0, L2-L4 |
| 2026-07-19 | Engineering constitution risks | Complexity creep, vendor lock-in, performance regression | L1 |
| 2026-07-19 to 2026-07-27 | Execution risks | AI quality drift, cost telemetry, release reliability, asset provenance | D3-D17 |

## 29. Future Risk Rules

Future risks must follow the same discipline as current risks.

| Rule ID | Rule | Meaning |
|---|---|---|
| FR-01 | Record the risk when it becomes visible | Do not wait for an incident |
| FR-02 | Name the owner | Every risk needs one accountable owner |
| FR-03 | Name the governing constitutional document | No ownerless or source-less risks |
| FR-04 | Keep probability and impact separate | Do not collapse likelihood into severity |
| FR-05 | Give every risk a trigger and a contingency | A risk without response is incomplete |
| FR-06 | Keep history append-only | Do not rewrite the past to make it cleaner |
| FR-07 | Promote related risks from other docs | L4 is the canonical home for risk, not the source document |
| FR-08 | Escalate load-bearing risks quickly | Product promise, privacy, and release risks deserve urgency |

## 30. Document Control

L4 is a living governance document and must itself be maintained with the same discipline it imposes.

### Metadata and maintenance

| Field | Value |
|---|---|
| **Current status** | Approved |
| **Current version** | 1.0.0 |
| **Maintenance note** | Reviewed at every gate and every build milestone |
| **Revision rule** | PATCH for clarifications, MINOR for added risks or categories, MAJOR for changes to the risk philosophy or lifecycle |
| **Approval rule** | The Founder approves changes; Claude drafts and records them |

### Approval record

| Version | Status | Approved by | Date | Notes |
|---|---|---|---|---|
| 1.0.0 | Approved | Founder | 2026-07-27 | Initial production version of L4 Risk Register |

### Changelog

- **v1.0.0 (2026-07-27)** - Initial production version. Defined the risk philosophy, lifecycle, classification model, probability model, impact model, severity matrix, status model, record template, category map, master register, category-specific risk sections, relationships, review process, mitigation strategy, escalation model, history frame, future risk rules, and document control for EditFree.

END OF L4
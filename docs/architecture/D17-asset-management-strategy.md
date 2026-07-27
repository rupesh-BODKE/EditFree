# D17 — Asset Management Strategy

> **The architecture that keeps every asset in EditFree classified, versioned, stored, referenced, optimized, secured, retained, migrated, and retired without drifting out of truth.**

| Field | Value |
|---|---|
| **Document ID** | D17 |
| **Title** | Asset Management Strategy |
| **Type** | Contract |
| **Status** | Draft — awaiting founder approval |
| **Version** | 0.1.0 |
| **Phase** | 3 — Execution |
| **Owner** | Claude (drafts) · Founder (approves) |
| **Upstream** | [Product Brief v1.0](../01-product-brief.md) · [02-Architecture Plan](../02-architecture-plan.md) · [D0 Documentation Standards](D0-documentation-standards.md) · [L1 Engineering Principles](../living/L1-engineering-principles.md) · [D1 System Architecture](D1-system-overview.md) · [D3 AI Pipeline](D3-ai-pipeline.md) · [D4 Data & Privacy](D4-data-privacy.md) · [D5 Performance Budgets](D5-performance-budgets.md) · [D7 Client Architecture](D7-client-architecture.md) · [D8 UI & Design System](D8-ui-design-system.md) · [D9 State & Data Flow](D9-state-data-flow.md) · [D10 Observability](D10-observability.md) · [D11 DevOps Platform](D11-devops-platform.md) · [D13 Design System](D13-design-system.md) · [D14 AI Prompt Library](D14-ai-prompt-library.md) · [D16 Verification & Validation Framework](D16-verification-validation-framework.md) |
| **Downstream** | D12 (build sequencing consumes asset conventions) · D15 (benchmark set provenance and media sourcing) · D16 (asset-related conformance, regression, and privacy evidence) · future suite modules (consume the taxonomy) |
| **Last updated** | 2026-07-27 |

## 1. Purpose

EditFree needs a unified asset strategy because assets are not ancillary in this product; they are load-bearing. The editor ships with icons, fonts, illustrations, screenshots, templates, benchmark images, generated outputs, prompt artifacts, telemetry fixtures, and configuration data that all influence user experience, performance, privacy, and correctness. Without a single strategy, those assets would fragment across screens, teams, and sessions, creating hidden legal risk, hidden byte cost, and hidden truth drift. D17 exists so every asset is governed as a product asset rather than as a folder full of files.

The asset lifecycle philosophy is simple: every asset must have a purpose, an owner, a class, a versioning rule, a storage home, a reference shape, a cache rule where applicable, a privacy posture, and an end state. Assets are created because a documented product need exists; they are reused until a better version or a better replacement exists; they are retired when they no longer serve the system or the user. An asset that has no owner, no provenance, or no retirement path is not an asset yet — it is future cleanup.

D17’s relationship with D4 is fundamental. D4 defines the data model, retention promises, deletion machinery, and the hard privacy boundary for user content. D17 sits above that boundary and classifies the asset universe so D4’s rules can be applied correctly. D4 says what must be deleted, how long it may live, and where content may exist; D17 says which assets are content, which are operational, which are derived, and which must never be treated like user data in the first place. The two documents form the promise/mechanism pair for asset lifecycle truth.

D17’s relationship with D5 is equally load-bearing. Assets spend bytes. Fonts, icons, illustrations, benchmark images, thumbnails, generated previews, and cached artifacts all consume the performance budget. D5 defines the ceilings; D17 defines the asset discipline that keeps those ceilings reachable. If a design asset is too large, a benchmark set is too heavy, or a cached artifact is left unchecked, D5 will report the symptom. D17 is the architecture that prevents the symptom from becoming normal.

D17’s relationship with D10 is operational. Assets become observable when they are versioned, counted, loaded, cached, expended, or retired. D10 defines the evidence channels; D17 defines which asset events are meaningful enough to report and which are too content-sensitive to expose. This is especially important for generated assets, benchmark sets, and operational media, where the difference between useful telemetry and private data can be thin if the asset model is sloppy.

D17’s relationship with D16 is constitutional. D16 is the verification framework that proves the rest of the architecture remains true; D17 tells it what an asset promise looks like. If an asset is supposed to be reproducible, verifiable, cache-safe, privacy-safe, replaceable, or retired on schedule, D16 is where that claim gets checked. D17 therefore makes assets testable at the architecture level, not just manageable at the file level.

## 2. Asset Philosophy

### AP-1 — Single source of truth

Every asset must have exactly one authoritative definition or canonical storage location. References may fan out, derivatives may exist, and caches may multiply, but truth does not. The rationale is that assets diverge the moment multiple versions become equally authoritative, and divergence turns simple maintenance into archaeology.

### AP-2 — Immutable assets

Assets, once published, are treated as immutable versions rather than silently edited blobs. A new meaning requires a new version or a new asset identity. The rationale is that immutability makes references stable, caches safer, provenance easier to reason about, and regressions easier to detect.

### AP-3 — Version-first thinking

Every meaningful asset change is a versioning decision before it is a storage decision. The version identifies the asset, the storage location follows the version, and consumers reference the version they intend to use. The rationale is that version-first thinking prevents accidental overwrites and makes compatibility explicit.

### AP-4 — Performance-aware assets

An asset’s file size, format, decode cost, and loading behavior are architectural properties, not decorative concerns. The rationale is that assets compete directly with the client’s byte budget and frame budget, so every unnecessary kilobyte has product cost.

### AP-5 — Privacy-aware assets

Assets may contain content, metadata, provenance, or derived state, but they must be classified according to the privacy boundary they belong to. The rationale is that a benchmark image, a user upload, an illustration, and a telemetry snapshot do not deserve the same handling, and confusing them creates accidental leakage.

### AP-6 — Replaceability

Assets must be swappable by class, not only by individual file, when a category changes, a license changes, or a better source becomes available. The rationale is that the product must be able to evolve without hand-editing thousands of references or rewriting the consumption layer.

### AP-7 — Cache discipline

Cached assets are acceleration layers, not alternate truth. Every cache has a source, a lifetime, and an invalidation rule; nothing becomes canonical because it is fast to read. The rationale is that caches are useful only while they are subordinate to the source of truth.

### AP-8 — Deterministic references

An asset reference should resolve the same way for the same version and context. Reference strings, IDs, and manifests must be stable enough that the consuming architecture can reason about them without guesswork. The rationale is that deterministic references make documentation, telemetry, and debugging reliable across sessions.

### AP-9 — No orphan assets

Every stored asset must be reachable from a documented owner, a version record, or a lifecycle register entry. If nothing can explain why the asset still exists, the asset is orphaned and therefore a defect. The rationale is that orphan assets are how cost, privacy risk, and confusion accumulate silently.

## 3. Asset Classification

D17 classifies assets into architecture-level categories so that storage, versioning, caching, and retention can be decided by class rather than by file-by-file improvisation. A single asset may belong to one canonical class only, even if it is referenced by multiple systems.

| Category | Purpose | Owner | Lifecycle | Privacy level | Versioning expectations |
|---|---|---|---|---|---|
| **User assets** | Creator-owned content used by the product: uploads, edits, exports, and derived results | D4 / D7 / D9, depending on the stage of the content | Created by the user, processed by the pipeline, retained only per the data lifecycle, then deleted or expired | Highest; content-bearing and user-controlled | Versioned by content identity or project lineage where needed; the asset itself is not silently rewritten |
| **AI assets** | Model outputs, intermediates, masks, composites, and other artifacts produced by the AI pipeline | D3 | Generated per operation, retained only as long as the workflow requires, then expired or discarded under D4 rules | High; often content-derived and often sensitive | Versioned by operation, model cohort, and output lineage |
| **Prompt assets** | Prompt templates, prompt cards, prompt versions, and instruction artifacts | D14 | Authored, reviewed, versioned, activated, deprecated, and retired under the prompt lifecycle | Medium to high; may contain user-facing instructions or operational context, but not raw user content | Strict semantic versioning with stable IDs |
| **Design assets** | Tokens, icons, illustrations, component visuals, empty/error art, and other design-language artifacts | D13 | Approved, versioned, reused, and retired with design governance | Medium; may be public-facing but still license-bound | Versioned as design-system assets; changes can be breaking if references or meaning shift |
| **UI assets** | Screenshots, reference images, view-specific media, onboarding art, and surface-specific assets used by the client | D7 / D8 / D13 | Loaded, cached, invalidated, and replaced with the UI lifecycle | Medium; may be public or product-internal depending on usage | Versioned per UI release or screen family |
| **Static assets** | Fonts, icons, stylesheets, logos, manifests, and other shipped static resources | D7 / D13 | Built, fingerprinted, cached, and replaced on release | Low to medium; typically public but license-bound | Content-hash or release-hash versioning expected |
| **Generated assets** | Runtime-generated previews, cached composites, export candidates, thumbnails, and derivative renderings | D3 / D7 / D9 | Created on demand, cached opportunistically, invalidated on source change or expiry | High if content-derived; treated as user-adjacent unless proven otherwise | Versioned by source asset, operation version, and generation context |
| **Runtime assets** | In-memory or session-scoped artifacts needed while the app is live: buffers, decoded images, temporary state projections | D7 / D9 | Created at runtime, discarded on unload, crash, or session recovery | Medium to high depending on content exposure | Usually not persisted; if serialized, must be reclassified explicitly |
| **Cached assets** | Copies kept solely to accelerate access: browser cache, CDN copies, local previews, precomputed variants | D5 / D7 / D11 | Revalidated, invalidated, or discarded under cache policy; never canonical | Mirrors the source asset’s privacy class or stricter | Versioned by source identity and cache policy, not by independent truth |
| **Observability assets** | Diagrams, traces, metrics artifacts, event fixtures, and non-content diagnostic material | D10 / D16 | Produced for measurement, retained by signal policy, redacted where needed, then rotated or archived | Low to medium; must be content-free unless explicitly classified otherwise | Versioned by schema, dashboard, or report context |
| **Configuration assets** | Runtime config records, feature flags, cap settings, and environment-bound asset references | D11 / D9 | Updated through governed change, rolled forward, and audited | Low, but operationally sensitive | Versioned by config revision and effective date |

### Classification rules

- One asset has one canonical category.
- An asset may be *consumed* by multiple systems, but it does not become multiple categories because it is reused.
- If an asset’s privacy posture, retention rule, or owner changes materially, that is a new version or a new asset identity, not an invisible reclassification.
- Assets that look like content but are actually operational proof, such as benchmark images, are not user assets unless D4 explicitly says so.
- Any asset that cannot be classified cleanly before build is a design defect, not a later cleanup task.

```mermaid
graph TB
    ROOT["EditFree Asset Universe"]
    ROOT --> UA["User Assets\nuploads, edits, exports"]
    ROOT --> AA["AI Assets\nmasks, composites, intermediates"]
    ROOT --> PA["Prompt Assets\ntemplates, cards, versions"]
    ROOT --> DA["Design Assets\ntokens, icons, illustrations"]
    ROOT --> UIA["UI Assets\nscreens, onboarding, surface media"]
    ROOT --> SA["Static Assets\nfonts, logos, stylesheets"]
    ROOT --> GA["Generated Assets\npreviews, thumbnails, derivatives"]
    ROOT --> RA["Runtime Assets\nbuffers, decoded views, temp projections"]
    ROOT --> CA["Cached Assets\nCDN, browser, local cache copies"]
    ROOT --> OA["Observability Assets\ndiagrams, traces, fixtures"]
    ROOT --> CFG["Configuration Assets\nflags, caps, runtime refs"]
```

### Integration Summary

D17 Part 1 establishes the asset architecture that the rest of the product will consume. It defines why EditFree needs a unified asset strategy, how assets move through a lifecycle, and which upstream documents govern the asset boundary: **D4** for privacy and retention, **D5** for byte cost, **D10** for signal discipline, and **D16** for proof. It then classifies the complete asset universe so that storage, caching, versioning, and retirement can be decided by architecture rather than by ad hoc file handling.

The next parts of D17 will build on this taxonomy to define storage, naming, optimization, licensing, provenance, retention, migration, and retirement rules without redefining any upstream decision.

END OF D17 PART 1

## 4. Asset Storage Architecture

Asset storage architecture defines where each asset class lives, what makes that location authoritative, and what rules govern movement between live, cached, retained, and retired states. D17 does not redefine the storage technologies selected elsewhere; it defines the asset-level architecture that those technologies must support. Storage is therefore a semantic decision as much as a technical one: the same file can be a user asset, a generated asset, a cached asset, or a configuration asset depending on how it is stored and who owns it.

### AS-1 — Storage separation by class

| Storage domain | Primary asset classes | Canonical location | Why it exists |
|---|---|---|---|
| **Authoritative content store** | User assets, AI assets, generated assets that are still part of the active user journey | D4-governed object storage and references in D4-governed Postgres | Keeps content bytes separate from relational truth and allows lifecycle rules to apply mechanically |
| **Design-runtime store** | Static assets, UI assets, design assets used by the app shell and client | Built, fingerprinted asset delivery path consumed by D7 and D13 | Keeps shipped UI resources fast, cacheable, and version-addressable |
| **Prompt and instruction store** | Prompt assets and prompt-related metadata | D14-governed prompt library and its referenced artifacts | Keeps instruction text versioned and separable from runtime content |
| **Observability store** | Observability assets, diagnostics, traces, schema-shaped artifact references | D10-governed sinks and archive surfaces | Keeps signals useful without entangling them with user content |
| **Configuration store** | Configuration assets, feature flags, cap settings, runtime references | D11-governed config surfaces and D9-owned state references | Keeps operational truth auditable and safely rollable |

### AS-2 — Storage invariants

- Content-bearing assets and content-free assets do not share the same lifecycle rules unless the stricter rule is explicitly chosen.
- Canonical storage is defined by class, not by convenience.
- A cache is never a substitute for canonical storage.
- Asset location is part of the asset identity; moving an asset changes its meaning unless the reference layer preserves continuity.
- Nothing becomes persistent merely because it is easy to store.

### AS-3 — Storage responsibility model

| Responsibility | Owner | Architectural meaning |
|---|---|---|
| Content lifecycle | D4 | What must be deleted, retained, or proven absent |
| Runtime availability | D7 / D9 / D11 | What must load quickly, be recoverable, and be deployable safely |
| Visual delivery | D13 | What must render consistently and stay byte-efficient |
| Prompt artifacts | D14 | What must remain versioned and instruction-safe |
| Signal retention | D10 | What may be observed, stored, or rotated for operations |

```mermaid
graph TB
    subgraph CANON["Canonical storage"]
        CONTENT["Content store\n(user, AI, generated"]
        DESIGN["Design-runtime store\n(static, UI, design assets"]
        PROMPTS["Prompt store\n(pipeline instruction assets)"]
        OBS["Observability store\n(signals, diagnostics, archives)"]
        CONFIG["Configuration store\n(flags, caps, runtime refs)"]
    end
    subgraph DERIVED["Derived and transient"]
        CACHE["Cached assets\n(browser, CDN, local previews)"]
        RUNTIME["Runtime assets\n(buffers, projections, temp state)"]
    end
    CACHE -.-> CONTENT
    CACHE -.-> DESIGN
    RUNTIME -.-> CONTENT
    CONFIG -.-> CONTENT
```

## 5. Asset Versioning Strategy

Asset versioning strategy defines how asset meaning evolves without silently corrupting references or caches. D17 treats versioning as a property of architecture, not as a filename trick. If an asset changes in a way that could affect behavior, budget, legality, or trust, the change must produce a new version identity or a new canonical asset.

### AVS-1 — Version-first asset change

| Change type | Version response | Why |
|---|---|---|
| Content change with same meaning | New asset version | References and caches must remain deterministic |
| Meaning change | New semantic version or new asset identity | Consumers must see the change as explicit, not implied |
| Source or license change | New version and provenance record | Rights and usage terms are part of the asset contract |
| Optimization-only change | New build fingerprint or packaging version | The bytes changed even if the meaning did not |

### AVS-2 — Version classes

| Asset family | Versioning expectation | Architectural reason |
|---|---|---|
| User assets | Project lineage or generated-output lineage | The user cares about the content history of work, not just filenames |
| AI assets | Operation version plus model cohort | A model or pipeline change can alter meaning even when the source input is unchanged |
| Prompt assets | Strict semantic versioning | Prompt behavior is load-bearing and must be pinned |
| Design assets | Design-system versioning | Tokens, icons, and component visuals can affect UI meaning and budget |
| UI assets | Release or screen-family versioning | Screens need stable asset sets that can evolve with the client |
| Static assets | Content hash or release hash | Shipping bytes need deterministic identity for caching and invalidation |
| Generated assets | Source + operation + generation context | A generated result is only meaningful relative to its inputs and parameters |
| Observability assets | Schema version or dashboard revision | Signal meaning must remain parsable over time |
| Configuration assets | Config revision and effective date | Operational truth must be auditable and time-bounded |

### AVS-3 — Versioning rules

- Versions are additive when possible and breaking when necessary.
- A consumer should know whether an asset is compatible from its version identity alone or from the version plus the declared contract.
- An asset version that changes behavior without changing identity is a defect.
- Retiring a version does not erase its provenance; it changes its role in the active system.

## 6. Asset Naming & Identity

Asset naming and identity define how assets are found, referenced, audited, and reasoned about across documents, build outputs, and runtime systems. D17 requires deterministic identities so that assets can be traced without ambiguity. Naming is not cosmetic; it is the human-readable face of versioned truth.

### ANI-1 — Deterministic identity

An asset identity must be stable for a given canonical asset version and unambiguous in the scope where it is used. If the same name could mean two different things, it is not a valid asset identity.

### ANI-2 — Naming principles

| Principle | Meaning | Rationale |
|---|---|---|
| Descriptive | Names should say what the asset is | Improves greppability and reduces lookup errors |
| Scoped | Names should include class or domain context where needed | Avoids collisions across asset families |
| Version-visible | Version-bearing assets should expose their version in a predictable way | Lets consumers pin and compare deliberately |
| Immutable | Names for published assets should not be repurposed | Prevents historical references from becoming false |
| Portable | Names should work in docs, manifests, telemetry, and asset inventories | Reduces translation between systems |

### ANI-3 — Identity shape

| Identity element | Usage | Architectural note |
|---|---|---|
| Human name | Readable label | For docs, reviews, and inventories |
| Machine ID | Stable key | For references and manifests |
| Version tag | Versioned meaning | For compatibility and cache control |
| Provenance record | Source, license, or generation origin | For D4, D15, and D17 governance |

### ANI-4 — No repurposed identity

An asset identity must never be reused for a materially different asset. Reuse creates silent semantic drift and breaks every reference that assumed the earlier meaning still applied.

## 7. Asset Referencing Model

The referencing model defines how assets are pointed to, embedded, joined, and resolved across the product. D17 requires references to be deterministic, version-aware where needed, and explicit about which asset class they target. A reference may be short for convenience, but it must never be ambiguous.

### ARM-1 — Reference types

| Reference type | Purpose | Example use | Notes |
|---|---|---|---|
| Canonical reference | Points to the authoritative asset version | Prompt asset by ID and version, design token by versioned name | Preferred for stable contracts |
| Derived reference | Points to an asset produced from another asset | Generated preview from a user upload | Carries lineage to the source |
| Cached reference | Points to a cache entry tied to a canonical source | CDN asset or local preview | Must be invalidatable from source truth |
| Contextual reference | Resolves within a doc, screen, or build context | Diagram asset in a doc, icon in a component set | Context must be explicit or derivable |

### ARM-2 — Referencing rules

- A reference must identify both identity and intended interpretation when the asset family is version-sensitive.
- A cache reference may not masquerade as canonical.
- A derived asset reference must preserve lineage back to its source asset.
- References used in telemetry or documentation must be resolvable without content access where possible.
- The same asset may have multiple references, but they must all converge on one canonical truth.

### ARM-3 — Reference hierarchy

1. Canonical identity.
2. Versioned identity.
3. Contextual alias.
4. Cache alias.
5. Derived alias.

The hierarchy exists so that a consumer can ask for the strongest available reference and only fall back to weaker forms when the architecture permits it.

## 8. Cache Architecture

Cache architecture defines how EditFree accelerates asset access without turning stale copies into alternate truth. Caches exist to satisfy D5 and D7 performance goals, but they remain subordinate to the canonical asset source. Every cache must know what it mirrors, when it expires, and how it is invalidated.

### AC-1 — Cache classes

| Cache class | Purpose | Owner | Invalidates on | Privacy level |
|---|---|---|---|---|
| Browser cache | Accelerate static/UI asset retrieval | D7 / client runtime | Fingerprint change, cache header change, release | Mirrors source asset class |
| CDN cache | Reduce global delivery cost and latency | D11 / delivery layer | New release version, purge event, TTL expiry | Mirrors source asset class |
| Local preview cache | Make editing and recovery feel instant | D7 / D9 | Source change, session end, storage pressure | Often content-sensitive |
| Derived artifact cache | Reuse generated previews, thumbnails, or intermediate results | D3 / D7 | Input change, model change, operation change, expiration | Usually high sensitivity |
| Configuration cache | Avoid repeated reads of slow operational state | D9 / D11 | Config revision, effective date, invalidation event | Low, but operationally sensitive |

### AC-2 — Cache discipline

| Rule | Meaning | Rationale |
|---|---|---|
| Cache follows source | Every cache entry points back to a canonical asset | Prevents stale truth from becoming visible truth |
| Cache is disposable | A cache may be dropped without losing the asset | Avoids coupling correctness to acceleration |
| Cache is versioned by source | Cache identity includes the source version or fingerprint | Ensures deterministic invalidation |
| Cache is not content authority | If source and cache disagree, source wins | Prevents drift and trust errors |
| Cache must be bounded | No cache can grow without size or age discipline | Prevents hidden cost and memory pressure |

### AC-3 — Cache ownership

| Cache concern | Owner |
|---|---|
| Client asset caching | D7 |
| Content lifecycle compatibility | D4 |
| Performance ceilings | D5 |
| Config and release invalidation | D11 |
| Cache-related observability | D10 |

### AC-4 — Cache invalidation posture

- Invalidation is a design property, not a runtime surprise.
- Cached assets tied to content or model output must expire when the source changes.
- Static assets may use long-lived caching only when their identity is fingerprinted.
- Anything that can become misleading when stale is a cache candidate only if the invalidation rule is explicit.

## 9. Asset Optimization Strategy

Asset optimization strategy defines how EditFree reduces byte cost, load cost, and decode cost without changing asset meaning. Optimization is allowed only when it remains legible to the ownership model, privacy model, and versioning model. D17 treats optimization as a lifecycle step, not a one-off build trick.

### AO-1 — Optimization goals

| Goal | What it protects | Why it matters |
|---|---|---|
| Reduce bytes | D5 load and transfer budgets | Assets compete directly with the product payload |
| Reduce decode cost | Interaction responsiveness | Heavy assets slow the editor even if transfer is acceptable |
| Preserve meaning | D13 visual fidelity, D14 prompt clarity, D3 benchmark integrity | Optimization that changes meaning is a bug |
| Preserve provenance | D4 and D16 evidence | A compressed or transformed asset still needs lineage |
| Preserve replaceability | D1 / L1 modularity | Optimized assets must still be swappable |

### AO-2 — Optimization classes

| Class | Examples | Architectural constraint |
|---|---|---|
| Format optimization | Choosing lighter, more suitable asset formats | Must not change meaning or violate licenses |
| Compression optimization | Reducing file size while preserving acceptable fidelity | Must remain inside D5 quality and visual budgets |
| Delivery optimization | Fingerprinting, bundling, lazy delivery, and targeted loading | Must respect cache and invalidation rules |
| Derivative optimization | Precomputing thumbnails, previews, or alternate sizes | Must preserve lineage and source truth |
| Pruning optimization | Removing unused or duplicate assets | Must preserve references that remain active |

### AO-3 — Optimization rules

- Optimize assets only when the benefit is tied to a budget or a user-visible cost.
- Do not optimize by silently changing identity.
- Do not optimize by discarding provenance.
- Do not optimize in ways that make a cache or reference less deterministic.
- If optimization changes the asset class, it is a new asset, not an optimization.

### AO-4 — Optimization ownership

| Area | Owner | Architectural meaning |
|---|---|---|
| Visual asset optimization | D13 | Keep design-language assets small and faithful |
| Runtime delivery optimization | D7 / D11 | Keep the client and release path fast |
| Benchmark asset stability | D3 / D17 | Keep benchmark inputs representative and reproducible |
| Content lifecycle compatibility | D4 | Keep optimization within retention and privacy rules |
| Evidence of effect | D5 / D10 / D16 | Prove the optimization actually matters |

### Integration Summary

Part 2 defines the asset mechanics that make D17 actionable without becoming implementation advice. **AS-*** establishes storage separation and storage invariants. **AVS-*** makes versioning explicit and conservative. **ANI-*** turns identity into a deterministic, non-reusable concept. **ARM-*** defines how assets are referenced without ambiguity or cache confusion. **AC-*** keeps cache behavior subordinate to canonical truth. **AO-*** keeps optimization tied to budgets, provenance, and replaceability.

The result is an asset architecture that is consistent with D4’s privacy and retention mechanics, D5’s byte budgets, D7’s client loading structure, D9’s state ownership, D10’s observability discipline, D11’s release and config governance, D13’s design assets, and D16’s proof model. D17 does not invent a new storage platform; it defines how every asset class in EditFree stays honest across its lifetime.

END OF D17 PART 2

## 10. Asset Retention & Retirement

Asset retention and retirement define how long an asset remains active, when it becomes archival, and how it leaves the system in a way that preserves policy, trust, and auditability. D17 aligns this layer with D4’s lifecycle rules and D10’s observability constraints: if an asset is kept, the reason must be clear; if it is retired, the loss must be intentional.

### AR-1 — Retention classes

| Retention class | Typical asset families | Meaning |
|---|---|---|
| Active | In-use user assets, live prompts, current design/runtime assets | Required for current product behavior |
| Warm retained | Recent generated outputs, recoverable previews, short-lived operational assets | Kept for recovery, continuity, or UX continuity |
| Archived | Historical versions, retired design references, superseded prompt sets | Kept for audit, traceability, or legal reasons |
| Purge-eligible | Expired caches, obsolete derivatives, deleted user content subject to D4 | Eligible for removal once policy allows |

### AR-2 — Retirement rules

- Retirement never changes the historical fact that an asset existed.
- Retired assets must not be treated as active references.
- The retirement state must be distinguishable from deletion, because deletion may be user- or policy-driven while retirement is lifecycle-driven.
- If an asset is still required for verification, audit, or legal traceability, it is not fully retired.

### AR-3 — Retirement ownership

| Concern | Owner |
|---|---|
| Content deletion obligations | D4 |
| Cache expiration | D17 / D7 |
| Operational observability retention | D10 |
| Release and environment cleanup | D11 |
| Evidence preservation for system correctness | D16 |

## 11. Asset Migration Strategy

Asset migration strategy defines how assets move across formats, versions, stores, and lifecycle states without breaking references or violating governance. Migration exists to keep the system evolvable, not to change the meaning of the asset layer. Any migration must preserve lineage and either preserve identity or intentionally mint a new one.

### AM-1 — Migration categories

| Category | Example | Architectural requirement |
|---|---|---|
| Format migration | Re-encoding a design asset into a lighter delivery format | Preserve meaning and provenance |
| Store migration | Moving a canonical asset between storage backends | Preserve authoritative identity and references |
| Schema migration | Evolving metadata fields or manifest structure | Preserve compatibility for consumers or provide a compatibility window |
| Version migration | Advancing a prompt, design, or generated asset family | Expose the new version explicitly |

### AM-2 — Migration invariants

- Migration may change location or packaging, but it must not create hidden semantic drift.
- A migrated asset must either keep its canonical identity or be linked to a new canonical identity with clear lineage.
- Migration must not outpace the reference model; references must resolve to the right meaning during and after migration.
- Migration is invalid if it causes audit gaps, provenance loss, or ambiguous ownership.

### AM-3 — Migration ownership

| Concern | Owner | Constraint |
|---|---|---|
| Content-impacting migration | D4 | Privacy and deletion rules remain binding |
| Release-aligned migration | D11 | Migration must not destabilize deployment integrity |
| Client-visible migration | D7 / D9 | State and loading behavior must stay coherent |
| Verification of migration correctness | D16 | Migrations must remain provable and reversible where required |

### AM-4 — Migration posture

Migration should be boring: predictable, documented, and reversible when the asset class requires it. If a migration is surprising to the consumer, the reference contract is wrong.

## 12. Licensing & Provenance

Licensing and provenance define whether an asset may be used, how it may be redistributed, and where it came from. D17 treats legal and origin metadata as architectural truth, not optional annotation. If provenance is missing, the asset is incomplete; if licensing is unclear, the asset is unsafe.

### LP-1 — Provenance elements

| Element | Meaning |
|---|---|
| Source | Where the asset originated |
| Creator or generator | Who or what produced the asset |
| License | What the asset may legally be used for |
| Permissions | Any extra usage constraints |
| Transform lineage | What edits, compressions, or derivations happened |
| Policy status | Whether the asset is approved, restricted, or blocked |

### LP-2 — Provenance rules

- Provenance must travel with the asset or with a stable reference to it.
- If a transformation changes how an asset may be used, the provenance record must reflect that change.
- Licensed assets must never be confused with unlicensed assets merely because their bytes are similar.
- Internal benchmark or reference assets must preserve their special handling rules across copies and migrations.

### LP-3 — Licensing posture

| Asset family | Licensing sensitivity | Architectural consequence |
|---|---|---|
| User assets | Medium to high | User-rights and privacy govern storage and deletion |
| AI-generated assets | High | Model terms, dataset constraints, and output rights matter |
| Design assets | High | System-wide reuse requires clear permission |
| Prompt assets | Medium | Prompt ownership and reuse rules must be explicit |
| Benchmark assets | High | Benchmark integrity depends on lawful and stable use |

## 13. Asset Governance

Asset governance defines who can approve, change, classify, or retire assets and under what authority. D17 does not create new organizational ownership; it creates a clear governance envelope around the asset lifecycle so that changes are reviewable and traceable.

### AG-1 — Governance functions

| Function | Meaning |
|---|---|
| Classification | Assign an asset to a class and policy path |
| Approval | Confirm that the asset may enter active use |
| Change control | Review meaningful asset changes and migrations |
| Exception handling | Permit controlled deviations when necessary |
| Retirement control | Authorize archival, revocation, or purge |

### AG-2 — Governance rules

- Governance follows asset class sensitivity.
- The stricter policy wins when multiple policies apply.
- A governance decision must be traceable to the rule or authority that justified it.
- The system should assume assets are governed unless explicitly exempted by policy.

### AG-3 — Governance ownership

| Area | Owner |
|---|---|
| Privacy and deletion policy | D4 |
| Operational release control | D11 |
| Prompt and benchmark policy | D3 / D14 / D15 |
| Verification of governance behavior | D16 |
| Product-level engineering principles | L1 |

## 14. Verification Integration

Verification integration defines how asset rules are proven across the broader quality system without turning D17 into a test plan. The architectural goal is simple: every meaningful asset lifecycle rule should be visible to D16’s verification framework, and every verification claim should be able to point back to a D17 rule.

### AVI-1 — Verification surfaces

| Surface | What is verified |
|---|---|
| Storage | Assets land in the correct canonical domain |
| Versioning | Versions change when meaning changes |
| Identity | Names and IDs are stable and non-reused |
| Referencing | References resolve to the intended canonical meaning |
| Caching | Cached copies follow invalidation rules |
| Optimization | Optimizations preserve meaning, provenance, and budget targets |
| Retention | Retired assets behave like retired assets |
| Migration | Migrations preserve lineage and do not break contracts |
| Provenance | Licensing and source metadata remain attached |
| Governance | Approval and exceptions are accountable |

### AVI-2 — Verification alignment

| D16 area | D17 concern |
|---|---|
| Verification levels | Which asset classes need stronger proof |
| Regression protection | Preventing silent identity or lifecycle drift |
| Performance validation | Ensuring optimized assets still meet budgets |
| Privacy and security validation | Ensuring asset handling respects D4 |
| Release gates | Preventing unsafe asset changes from shipping |

### AVI-3 — Verification rule

If an asset policy cannot be verified in principle, it is not an architecture rule yet; it is an aspiration.

## 15. Future Evolution

Future evolution defines how D17 can grow without losing its constitutional shape. The purpose is not to predict every asset type the product might ever use, but to establish the principles that let new asset families enter the system without breaking the old ones.

### FE-1 — Evolution principles

| Principle | Meaning |
|---|---|
| Additive first | Prefer new asset classes or versions over destructive repurposing |
| Contract continuity | Existing references should continue to resolve unless explicitly retired |
| Policy inheritance | New asset classes inherit the relevant privacy, verification, and governance rules |
| Budget awareness | New asset families must fit the performance accounting model |
| Provenance by default | New assets must start with traceability, not acquire it later |

### FE-2 — Expansion areas

| Future area | Likely implication |
|---|---|
| New media types | Extended storage, cache, and optimization rules |
| More AI modalities | Stronger provenance and versioning requirements |
| Collaborative templates | Shared ownership and lifecycle policy complexity |
| Richer benchmark sets | More rigorous licensing and governance controls |

### FE-3 — Evolution constraint

Evolution is allowed only when it preserves the architecture’s core promises: deterministic identity, explicit lineage, policy-driven retention, and verifiable behavior.

## 16. Document Control

Document control defines how this architecture document itself stays governed. Since D17 is a constitutional document, its own lifecycle must be as explicit as the assets it describes. Document control ensures the document can be reviewed, approved, versioned, and evolved without ambiguity.

### DC-1 — Control rules

| Rule | Meaning |
|---|---|
| Single authority | Only one active canonical version of the document exists at a time |
| Ordered change | Changes should be made in sequence and approved in sequence |
| Cross-document consistency | D17 must remain consistent with D4, D10, D11, D16, and L1 |
| No hidden scope creep | New asset families or governance rules require explicit revision |
| Auditability | Major changes should be explainable and attributable |

### DC-2 — Review posture

- This document is architectural guidance, not implementation code.
- If downstream work conflicts with D17, the conflict must be resolved by revisiting the architecture, not by silently bypassing it.
- D17 should remain stable enough to guide implementation while still allowing controlled evolution.

### DC-3 — Document ownership

| Concern | Owner |
|---|---|
| Architecture correctness | L1-aligned engineering governance |
| Privacy and lifecycle alignment | D4 |
| Quality and proof alignment | D16 |
| Release and operational handling | D11 |
| Observability and signal separation | D10 |

### Closing summary

D17 now defines a full asset constitution for EditFree: how assets are retained, retired, migrated, licensed, governed, verified, evolved, and documented. It completes the asset model introduced in Parts 1 and 2 without changing upstream ownership. The result is a policy layer that can support user content, AI outputs, prompt assets, design assets, runtime assets, and future asset families while remaining consistent with D4, D10, D11, D16, and L1.

END OF D17
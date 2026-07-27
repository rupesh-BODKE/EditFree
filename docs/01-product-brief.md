#EditFree — Founding Product Brief

**Version:** 1.0 (Final)
**Status:** Awaiting founder approval — no architecture work begins until approved
**Date:** 2026-07-18
**Author:** Founder interview conducted by CTO/architect (Claude)

This document is the source of truth for whatEditFree is, who it serves, and the constraints we build under. Every architecture and product decision must trace back to something here. If reality changes, we update this document first.

---

## 1. Vision

An AI-first, cloud-based photo editing platform that works smoothly even on low-end computers. Heavy processing happens in the cloud; the client stays lightweight, fast, and responsive. Over 2–3 years,EditFree grows from a photo editor into a full Canva-style creative suite (designs, templates, brand kits, collaboration).

## 2. Target user (launch)

**Content creators** — YouTubers, Instagram/TikTok creators, small social-media marketers.

- They need fast, good-looking edits: thumbnails, post images, reel covers.
- They value speed and results over pixel-perfect professional control.
- Launch market: **India first.** Many creators there work on budget laptops and phones — our "fastest & lightest" advantage matters most to them. Expand globally after.

## 3. Hero use case

**AI cutout & object removal** — background removal/replacement, object removal, clean subject extraction. This is the feature we build our reputation on. A creator's first edit must feel like magic.

## 4. Unfair advantage / positioning

**Fastest & lightest.**EditFree loads instantly, the client is tiny, and it works on a 10-year-old laptop or a cheap Android phone's browser — where Canva lags and Photoshop won't run. Speed is a feature, measured and defended.

Positioning sentence: *"Professional AI editing that flies on any device."*

## 5. Platform

**Web app first** (desktop browsers: Chrome/Edge/Firefox). Nothing to install; instant access via link. Mobile web, desktop apps, and native apps are future phases — but our lightweight discipline means mobile web should mostly "just work" later.

## 6. MVP scope

The MVP is complete when a creator can do all of the following, fast, on a weak machine:

1. **AI cutout & object removal** (hero) — remove/replace background, erase objects.
2. **Basic editing tools** — crop, rotate, resize, brightness/contrast/saturation. Unlimited and free for everyone (near-zero cost to us).
3. **AI auto-enhance** — one-click fix for lighting, color, sharpness.
4. **Platform export sizes** — one-tap export presets: YouTube thumbnail, Instagram post/story, TikTok, etc.
5. **Optional sign-up** — anonymous users edit instantly; a free account raises daily AI caps (see §7) and unlocks 7-day project history (see §10). No payments in MVP.
6. **Share prompt after export** — friendly "ShareEditFree" prompt with referral link (see §11). Never a watermark on the image.

Explicitly **out** of MVP: payments, watermarks, permanent cloud library, collaboration, templates, mobile apps, RAW support, video.

## 7. Business model

**Freemium.**

**FINAL — Free-tier caps (AI operations only; basic edits always unlimited):**

| Tier | Daily AI edits | Extras |
|---|---|---|
| Anonymous | **5/day** | Session-only work |
| Free account | **20/day** | 7-day project history |
| Paid (post-MVP) | High/no cap | High-res export, batch editing, heavy AI features, permanent library |

- Caps must be **configurable without redeploying** (tunable during beta as real cost data arrives).
- When resources run short, the lever is **cap usage** — never degrade quality. First impressions are our reputation.
- These caps are deliberately generous to maximize love and retention; the accepted cost is faster burn of free-tier cloud capacity (see §14).

## 8. Budget constraint

**$0/month until revenue.** Free tiers only, across hosting, AI processing, storage, and auth. This is a hard architectural constraint, not a preference. Every service we choose must have a usable free tier and a sane paid path when we grow.

## 9. Team & pace

- **Solo founder + Claude** (CTO/architect/engineer/mentor). Founder makes decisions; Claude builds and explains.
- Founder works seriously on this: 20+ hrs/week. Target: **usable MVP in 1–2 months.** (7-day project history adds roughly a week vs. the leanest possible scope — accepted for its retention value.)
- Working style: **ship first, learn along** — explanations when they matter for decisions; shipping beats depth of teaching.

## 10. Privacy & data policy

**FINAL — Process & delete, with a signed-in exception:**

- **Anonymous users:** uploads are processed in the cloud and deleted quickly (target: within hours). Work lives only in the browser session; close the tab, it's gone.
- **Signed-in users:** last ~5 projects are kept for **7 days**, then auto-deleted. Gives creators a reason to sign up AND return, without becoming a permanent data warehouse.
- Users can delete their content instantly at any time. We never train AI models on user photos. Privacy remains a marketable trust point for creators handling unreleased content.

## 11. Distribution ($0 marketing)

**FINAL — No watermark, ever.** Creator-respect is part of the brand.

- **Primary in-product loop:** after export, a friendly **share prompt + referral link** ("Made something cool? ShareEditFree"). We measure its conversion and iterate on it.
- **Founder-driven:** posting in creator communities (YouTube, Instagram, Reddit, Discord, Telegram) — this becomes *more* important without a watermark and is a standing weekly commitment.
- **SEO fast-follow:** free-tool landing pages ("remove background online free") shortly after MVP.

*Honest note:* a share prompt is a weaker viral engine than a watermark. We accept that trade-off deliberately and compensate with community effort + SEO. If growth stalls, the first experiment is a **removable, on-by-default** watermark for anonymous users only — a decision for later, with data.

## 12. Success metric (6 months post-launch)

**Active users & retention:** ~1,000+ monthly active creators who come back. When priorities conflict, we optimize for usage and retention over revenue, polish, or breadth.

## 13. Long-term architecture implication

Because the 3-year ambition is a **full creative suite**, the architecture must treat "photo editing" as the first module, not the whole product: clean separation between client, API, and AI processing; an editing engine that can later host templates/designs; auth and limits designed to extend to teams and plans. We never build so narrowly that the suite requires a rewrite.

## 14. Known tensions (accepted trade-offs)

- **$0 budget vs. generous caps (5/20):** free GPU/inference capacity burns ~2x faster than a conservative setup → per-edit cost telemetry from day one, caps tunable via config, multi-provider AI processing so we can switch when a free tier is exhausted.
- **No watermark vs. $0 marketing:** weaker built-in viral loop → share-prompt conversion is a tracked metric; founder community posting is a standing commitment; SEO pages are the fast-follow.
- **Process & delete vs. retention:** solved via the 7-day signed-in history — bounded storage, clear deletion promise, real return incentive.
- **Fastest & lightest vs. cloud processing:** network round-trips are our enemy → aggressive optimization of upload sizes, progress feedback, and perceived speed; small operations may run locally in the browser when cheaper than a round trip.
- **1–2 month MVP vs. full creative suite:** we build narrow but on suite-ready foundations (see §13).

---

## Changelog

- **v1.0 (2026-07-18)** — Final. Resolved the three open decisions: (1) **no watermark, share prompt instead** — distribution section rewritten accordingly; (2) free-tier caps finalized at **5 anonymous / 20 signed-in AI edits per day**, configurable; (3) **7-day project history for signed-in users** added as exception to process-and-delete. MVP scope, timeline note, and tensions updated to match.
- **v0.9 (2026-07-18)** — Initial draft from founding interview (17 decisions). Watermark, exact caps, and persistence left as flagged open questions.

---

*Next phase: system architecture design (client, cloud AI processing, limits/auth, hosting) — begins only after founder approves v1.0.*

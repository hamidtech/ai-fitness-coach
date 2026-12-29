# 10 — Visual evidence, sources, audit limitations and acceptance

All upstream URLs are observation/source references, not an asset license. Pinned source commit 1160bc003c7f568482331a089dcba18e6a472036. Browse viewer at [repo snapshot](https://github.com/DuarteSantos8/openGym/tree/1160bc003c7f568482331a089dcba18e6a472036). Live pages are mutable; screenshots are date-stamped by audit (2026-12-29, Tehran). 
   
## 1. Visual evidence index (private bundle, file names exact)
10 genuine screenshots captured from browser, not AI renderings, no real health data or identified private users. Original JPG files as captured; no crops or retouch. Stored in private audit package under evidence/screenshots/. Not displayed or redistributed as reusable assets in public GitHub.

| ID / filename | Live origin | What it supports |
|---|---|---|
| 01-landing.jpg | https://opengym.ch/ | header marketing, dark hero, lime CTA, distinct brand site and visual preview |
| 02-settings-look.jpg | https://opengym.ch/demo/#/settings/look | full settings route, accent/theme/text/appearance controls, grouped surface |
| 03-settings-index.jpg | https://opengym.ch/demo/#/settings | searchable Settings groups, not generic modal |
| 04-modules.jpg | https://opengym.ch/demo/#/settings/modules | module presets and feature toggles, conditional views |
| 05-home.jpg | https://opengym.ch/demo/#/home | day strip, today/stats/optional cards, bottom nav |
| 06-plan.jpg | https://opengym.ch/demo/#/plan | week/calendar or routines structure, mini muscle maps |
| 07-stats.jpg | https://opengym.ch/demo/#/stats | analytic hierarchy and sticky section nav |
| 08-muscles.jpg | https://opengym.ch/demo/#/muscles | front/back Sets mode, legend and targets |
| 09-fatigue.jpg | https://opengym.ch/demo/#/muscles | fatigue-mode muscle coloring/labels distinct from sets |
| 10-strength.jpg | https://opengym.ch/demo/#/muscles | strength mode relative indicators, legend and rows |

The route links above target the feature in live demo; state, scroll position, theme and sample values can differ when reopened. Captured pages may temporarily show overlays/seasonal effects; images no proof of all page states. Other observed screens (exercise/configuration/active workout) described in 01 from direct viewing but no selected private screenshot containing exercise video redistributed. Exact device-only settings not captured. 
   
## 2. Official sources (pinned)
- [README](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/README.md), [ROADMAP](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/ROADMAP.md), [LICENSE](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/LICENSE), [NOTICE](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/NOTICE.md), [SECURITY](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/SECURITY.md)
- [docs archive](https://github.com/DuarteSantos8/openGym/tree/1160bc003c7f568482331a089dcba18e6a472036/docs), [architecture](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/docs/ARCHITECTURE.md), [dev logic](https://github.com/DuarteSantos8/openGym/tree/1160bc003c7f568482331a089dcba18e6a472036/docs/dev), [types](https://github.com/DuarteSantos8/openGym/tree/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/types)
- [modules](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/docs/MODULES.md), [app routes](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/App.jsx), [settings registry](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/views/settings-pages.js), [CSS tokens](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/index.css)
- [catalogue](https://github.com/DuarteSantos8/openGym/tree/1160bc003c7f568482331a089dcba18e6a472036/catalogue), [media conditions](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/catalogue/media/NOTICE.md), [brand](https://opengym.ch/brand.html)
- [API OpenAPI](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/api/openapi.yaml), [MCP code](https://github.com/DuarteSantos8/openGym/tree/1160bc003c7f568482331a089dcba18e6a472036/mcp), [mobile](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/docs/MOBILE.md), [integration](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/docs/INTEGRATIONS.md), [import/export](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/docs/DATA_IMPORTS.md), [trainer](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/docs/TRAINERS.md), [remote MCP](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/docs/MCP_REMOTE.md), [Coach](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/docs/AI_COACH.md).
- UI review lenses: [UI skills](https://www.ui-skills.com/skills), [Unslop](https://github.com/heydamir/unslop) as requested design references, and available emil-design-eng, mobile-native, impeccable principles reviewed for hierarchy, tactile interactions, accessibility, responsive and consistency. This is audit, no UI edits. Detailed test gates are not a claim of using a skill to build a new UI.

## 3. Evidence completeness and limits
| Evidence | Status | Meaning |
|---|---|---|
| Source tree | verified | independent 23,637 paths; 1,160 fetched text files match computed Git SHA; additional 75 independently verified by reviewer (overlap). Not every asset downloaded. |
| UI architecture | live + code | 10 screenshots and interaction observation, routes+settings+assets inventory. Native/admin/gated pages code only. |
| Training live | partial | one demo set checked and rest timer continued across nav; finish/save deliberately not tested. No production writes. |
| Contract | code | OpenAPI 157 paths/170 methods; source YAML parsing defect one scalar (line 772); derived report repaired in-memory only. No API auth test. |
| Domain logic | code + docs | describe algorithms and constants; no physiological validation or full test suite. |
| Design | live + tokens | desktop observation; no device lab/assistive technology/contrast full measurement. |
| Data corpus | inventory | 6,554 metadata/video/still file entries vs 5,632 live; discrepancy unproven cause. Not verify all asset semantics/playability. |
| Security and sync | code/docs | roles, auth, rev, tokens, no test of bugs/offline adversarial/conflict. No credentials/access. |
| Platform/integrations | code/docs | not installed mobile, wearable, Health Connect/Apple Health, selfhost, real scope or remote MCP; current commercial support and vendor costs need separate verification. |
| Comparison | prior audit + current source/live | baseline source snapshots not new runtime audit; no real private records used. |
| Independent coverage | [08](08-Independent-Coverage.md) | independent manifest + reviewer checklist and review; open checkboxes indicate unresolved tests or detail, not missing capability in product. |

## 4. Next-phase test checklist (not authorized to implement now)
1. Persona: guest, registered individual, shared read-only viewer, admin, trainer if approved. Scope enforcement incl direct API, revocation, export/delete, session expiration, data cross-user, token scopes.
2. Onboarding and settings: unit, timezone and locale, exact original-language food, optional sensitive health fields (skip), preferences, full-page settings navigation and search. 
3. Workout: routine/today/freestyle, exact equipment semantics, per-set targets and actual, alternating/per-side, assisted/drops/time, rest/minimize/resume/cancel/finish/backfill/revise, PR and muscle model; prove not double-count calories/sets and wearable source. 
4. Nutrition: versioned source/aliases, multi-intake meal, original portion + standardized unit, correction and quality, day completion explicit, historical targets and trend aggregates, water/activity unknown distinction.
5. MCP: draft and image approval revision, reject stale approval, idempotency, permission read/write, correction, provenance, no autonomous mutation. 
6. Sync/storage: offline queue/reconnect two devices, concurrent edit/delete, clock skew, idempotent import same file, corruption recovery, R2 media preview/resizing/permissions, export & restore roundtrip.
7. UX/accessibility: 360/390/430 + wide desktop, RTL Persian mixed numeric, keyboard focus, screen reader, high contrast/reduced-motion, touch target, empty/loading/error/no net. Muscle fallback 2D when WebGL fails, legend/estimations, no skull visual.
8. Regulatory/third party: explicit research/training consent, data separation, de-ID risk, opt-out/withdrawal, no media training without license, current Cloudflare and wearable terms checked.
9. Release: regression benchmark against old nutrition functionality and Android archive; acceptance by owner on actual flows and visual references. Implementation only after explicit future direction.

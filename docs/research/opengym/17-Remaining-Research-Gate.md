# 17 — Remaining research gate and independent verification

This extends phase 1's [08](08-Independent-Coverage.md) and [10](10-Evidence-and-Acceptance.md). Status as of 2026-12-29 (Asia/Tehran). Scope is audit, not building a replacement, and not declaring feature parity. Pinned OpenGym 1.4.7 commit 1160bc003c7f568482331a089dcba18e6a472036.

## Completed vs outstanding

| Prior unresolved category | New evidence | Status and open work |
|---|---|---|
| 31 settings routes | 12: route-by-route controls, defaults, values, gates, dependencies and 585 source control occurrences across 28 files; independent agent | Source-level deep coverage; OS-specific UI execution and all control permutation effects open |
| Field/default and migration inventory | 13, 13a/13b: 81 DEF keys + 228 heuristic candidates; 620 interface fields (84 represented interfaces across 6 type files); sync/backend behavior | Partial: runtime JS shapes, validation and every mutation/migration path open |
| 6,554 raw vs 5,632 catalogue | C01/C02 executed 5,632 canonical + 922 aliases | Resolved identity count; full translation/media/license verification still open |
| Training algorithms and edge cases | 14: 31 passing targeted functional assertions, initial harness mismatch documented | Partial: all progression modes × set types, failure, period/date, program and recovery/streak/performance matrix open |
| Conflict/restore | pure sync, stamp/tombstone/unit/health import examples | Partial: real multi-browser and offline/restore/reset replay and cross-account concurrent sync open |
| API inventory | 09 prior spec; 15a 206 literal locators, 170 distinct literal strings, 115 handler candidates | Partial: dynamic routes, actual spec-to-dispatch mapping and live integration/error response tests open |
| Role/scopes and consent | 10 synthetic security assertions, includes A06 broad projection observation | Partial: complete endpoint policy, CSRF, OAuth, role/deletion/export and audit tests open |
| UI/UX design | 02 prior measured/source tokens; 16 task register, contrast math, test matrix, prior ten actual screenshots | Partial: responsive/RTL/keyboard/screen-reader computed styles and state interaction evidence open |
| Native devices/Health | limited actual pure record-building/dedupe tests, source adapter gates | Open: Android & iOS/Wear/AppleWatch/Garmin/Zepp device permissions, Health Connect/Apple Health roundtrip and actual Fitbit/Samsung compatibility |
| MCP | prior tool list, source scope/security analysis | Open: actual remote MCP client OAuth on sandbox, read/write approval, duplicate/denial/revoke workflows |
| Imported sources & backup | 13 lifecycle, pure CSV/health subset | Open: every accepted file source, malformed data, timezone, large media restore, reimport and verifier |
| Providers/quotas/cost | prior architecture and source flags | Open: current provider terms, licensing, billing/free quotas and proposed deployment sizing; must verify official sources and actual usage |
| Full upstream CI / performance | isolated Node probes, not upstream suite | Open: full build/dev test suite, benchmark and reproducible native targets |
| Legacy Nutrition and Android + FitAtlas comparison | earlier comparison source files remain baseline; second-pass enrichment of OpenGym only | Open: new evidence folded into full feature-by-feature three-way diff and review of current product with user before any blueprint |

## Next scope to finish, in audit order
1. Build an isolated real web test instance or use public demo only, **read-only against existing product**, test complete user journeys and state matrix; no personal data. Capture new evidence on 320/390/desktop + RTL/dark/light, keyboard/reduced motion; source vs rendered. If demo cannot exercise backend functions, record reason.
2. Run upstream unit suite in isolated environment plus targeted factorial matrix: progression, assisted/unilateral/cluster/drop/cardio, custom aliases, invalid times, sync failure and restore. No real profile data.
3. Match every documented API operation to actual dispatcher and feature gates, then sandbox account/role/error/revocation scenarios. Stop before real external sends; only controlled synthetic state. Test actual MCP connector workflow only on sandbox, not live personal account.
4. Adapter import matrix: each format, sample references/source attribution and dedupe, date/time, backup, media metadata, restore, native bridge tests with test devices if available. Missing devices/account cannot be silently marked done.
5. Complete comparison using source/evidence from archived Android, previous Nutrition dashboard and existing FitAtlas: every feature, interaction, data relationship, state, capability, regression and license. Use the evidence matrices as inputs, not as substitute for that comparison.
6. Independent second pass confirms each register, flags direct observations vs source/assumptions, resolves open item or records blocker. User reviews research conclusion before plan/build.

**Exit criterion**: every item classified observed live / executed locally / source-confirmed / unverified with precise evidence and reason; visual and workflow coverage agreed; no unknowns silently converted to PASS. Native/third-party scenarios can remain explicitly blocked with verification plan. No implementation or deployment until user separately requests it.

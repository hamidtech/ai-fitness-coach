# 03 — Architecture, data model, synchronization and API

Pinned code: docs/ARCHITECTURE.md, api/server.js, api/openapi.yaml, frontend/src/types/*, store/useStore.js, store/useUI.js, lib/sync-merge.ts, api/sync-stamps.js, api/durable.js, web/, catalogue/. Full API operations [09](09-API-Inventory.md). Source locators [07](07-Source-and-Functions-Index.md).

## 1. Runtime topology
~~~mermaid
flowchart LR
 B["Browser / PWA"] -->|HTTPS cookie| N["nginx web / static media"]
 P["Android/iOS Capacitor"] -->|HTTPS bearer| N
 N --> A["Node HTTP API"]
 A --> D[("JSON profile files + DB metadata + uploads + audit")]
 P --> L[("Local file mirror / localStorage")]
 P <-->|Native bridges| W["Watch / Health / Widgets"]
 A --> C["Optional Coach provider"]
 M["MCP local stdio / remote OAuth"] --> A
 M -. local read .-> D
~~~
- React/Vite frontend; Zustand persisted profile store S and transient UI store separate (sheet/toast/timer). Pure helpers in lib/, views and shared components; TypeScript gradual migration, many JS modules. Hash routes, demo VITE_DEMO, platform/channel flags. Generated catalog/instructions/names from catalogue scripts not independently edited.
- Selfhost web/nginx proxies /api to node:http server. API file store paths db.json, state-<user>.json, uploads, audit.log; no RDBMS. JSON durable writes, session/credential metadata, per-profile permissions; media own physical blobs. Node fs and process assumptions (not Worker runtime).
- Mobile standalone no server profile local; Capacitor filesystem mirror protects WebView storage eviction; localStorage and native state; connected sync; browser demo local only. Native plugins for Health, widgets, watch, rest alerts, alarms, sensors/camera. Platform condition prevents dead controls.
- API coach core shared with phone; some pure functions duplicated server/client and parity tests. Integration webhook jobs durable outbox, idempotency / retry & rate limits, sealed connections. Ops: Docker Compose, Helm/Kubernetes, Nix; separate website HTML and Worker failover.
- Data model is document schema, not SQL relations/FKs. Relationships below are semantic; keys/stamps and explicit API validation ensure consistency.

## 2. Entity inventory and relationships
| Entity / field group | Source and semantics | Relationship |
|---|---|---|
| Account/Profile State S | defaults merged with saved doc, unit kg/lb, weekStart, work/prefs, routines, workouts, active, dayPlan(s), queue, equipment, modules, sync and metadata | single account root |
| Exercise catalogue/custom | ID, local name/alias, body part, equipment, target/secondary muscles, images/video, instructions, mode, variants; per-exercise JSON, generated language datasets, muscle model version | referenced by routine slots/workout entries; custom/version stamps, not string label |
| Routine | id, name, emoji, ordered ex[] slots, folder, prog, note, archive/fav metadata | 1:N slots; one exercise may appear in N routines; schedule refs |
| RoutineSlot / ExerciseCfg | id, sets/reps/repsMin/repsMax/setsMax, sec/m, weight/inc/prog/deloadFactor/restSec/restMin, intensifier/backoff, tm/tmU/tmInc, mode/unit/assisted/band/unilateral/tempo/bar/plate, note, backups, supergroup | plan, not actual; copied into frozen session plan |
| Week / DayPlan | weekdays 0–6→IDs array; dayPlan per ISO date overrides routine ID/rest/queue selection; dayPlanIds array multi-routine, rotation and queue overrides | resolve day -> session candidate |
| Workout | id, d ISO day, start/end ms, name, bodyweight snapshot bw, routineIds[], legacy routineId, note,tz, entries[], vol, prs, excludeFromProgression | 1:N entries, N source routines, active vs completed |
| Entry | id of catalog/custom exercise, sets[], note, target (config), planned (prescription), rid (source), noProg, notePin, sg (adjacent superset) | 1:N set rows; preserve target at start when routine later changes |
| SetRow | w (nullable), r (nullable), sec, m, done, phase/warmup, type, drops[], clusters[], cluster, rir/rpe/failure, sides{L,R}, min/speed/km, side, act,max,edited,weightOrigin; open-ended keys | actual row; timed per side may be separate row, unilateral L/R actual records, null distinct 0 |
| Weigh-in/Measurements | dated weight, target, measurement metadata, unit | state entries; no bodyweight invented for missing |
| Progress/media | photo ID/date/source/EXIF refs, video/set refs, custom media, thumbnails, import reference | separate blob and profile references |
| Gym/equipment | gym IDs, location and marker, bars by type/unit, dumbbells/plates available, machine ladders/bands, presets/basis | context-specific rounding & target generation |
| Programme / rotation / queue | program cycles/targets, training max, deload, order, profile queue strict/since/startsOn/label | references routine IDs; date resolution |
| Check-in/journal/health/vitals | day & timestamp, user form answers, measurement/device/source، journal content؛ gym membership code مستقل است | can inform recovery, not same as workout set |
| Non-gym activity | S.activities[id] و d/sport/min/km/at/title/note/src/_ts؛ شناسه derived from health source در داده واردشده، حذف با stamped empty entry | مستقل از S.workouts؛ حجم/PR/sets ندارد، streak opt-in و stimulus recovery تخمینی؛ source hc/ah/import/manual/or (or آینده) |
| Streak/challenges/recap | derived stats + freeze/seen/award/preferences | history inputs with explicit settings |
| Shared/trainer/coach | grant, scope, consent, share log, budget, provider settings, queue suggestions, undo snapshots | role & per-profile access; not one shared S |
| API/session/device token | owner, purpose/scope/expiry, OAuth grants, watch pairing, webhooks | distinct from data; revoke/rotate |
| Sync document | record/field stamps, deleted IDs/tombstones, revisions, reset IDs, local extras | merge independently of transient UI |

~~~mermaid
erDiagram
 PROFILE ||--o{ ROUTINE : owns
 ROUTINE ||--o{ ROUTINE_SLOT : plans
 EXERCISE ||--o{ ROUTINE_SLOT : is_selected
 PROFILE ||--o{ WORKOUT : logs
 WORKOUT ||--o{ ENTRY : contains
 EXERCISE ||--o{ ENTRY : identifies
 ENTRY ||--o{ SET_ROW : records
 PROFILE ||--o{ MEASUREMENT : measures
 PROFILE ||--o{ OBSERVATION : imports
 PROFILE ||--o{ CONSENT_GRANT : authorizes
~~~
Conceptual; no literal DB schema implied. Workouts may hold multiple routines; routineId retained legacy. Stable exercise id crucial; individual set row stable semantic position rather than claiming explicit unique ID in all old versions. Media lifecycle, timestamp and deletion cannot be derived from filename.

## 3. Sync semantics and failure modes
1. mutate local state (optimistic), persist to localStorage/native file mirror, debounce push when signed in. Local extras and transient UI need not be mirrored to account. HTTP GET/PUT profile state with dataset revision.
2. Client sends baseRev; server accepts current rev or responds 409 with current doc. Client merges by record/field stamps, per-key fields (module toggles, weights), tombstones, legacy stamps; retries with new rev. Server stamps older writer or API client. Deletions preserved, explicit undo/reset and conflict semantics.
3. Example A edits routine note, B changes scheduled day; merges both. Same key concurrent edit uses stamp policy. Delete stale routine must not resurrect via offline client; clock skew/failed partial network: test required. 
4. Atomic storage writes (api/durable.js) + restart retention; media has own queue/refs/store/fs/IndexedDB, pending media recovery, cleanup; watch relay and native snapshots separate. Backup ZIP/JSON/WebDAV & CSV; check import review before apply.
5. Domain events & integrations: provider webhook after state change, durable outbox/retry/backoff/ID, signed/sealed config, no late send for paused webhook module. No assumption of exactly-once network delivery. 
6. FitAtlas D1 normalized + R2 blobs can support transaction/row version and per-sync event. Do not copy whole-profile JSON replacement; keep per-user tenant scope, optimistic base version, append revisions, idempotency, source originals and audit. Use pending outbox and server-side grant checks. No automatic deletion or production reconciliation in this audit.

## 4. Contract surface
OpenAPI snapshot 157 distinct documented paths / 170 HTTP operations from YAML (see [09](09-API-Inventory.md)); exact actual handler may differ, conditional feature/deployment flags. Group areas health/version/bootstrap, passkey/password/auth/OIDC/device link, data/rev/profile/preferences, users/admin, coach, API tokens/OAuth, workout/routine/write, gym/trainer permission/queue/consent/share log, uploads/media/community/moderation, integration/webhook, calendar, watch/relay, notifications, privacy/account/export/recovery. Read against code for route authorization; spec ≠ penetration test.
Local MCP direct state read (read-only folder mount recommended) vs API writes; remote MCP scoped OAuth. Distinct auth, direct write requirements. See 05.

## 5. Catalog and sources
Metadata corpus counts from full repo tree, not source author claims. One exercise JSON keyed stable ID. Source checked sample IDs 0001 & 6554 by independent agent; source text/MIT attribution split; media paths catalogue/media/clip, still; generated frontend packages Exercise names/desc/instr and exercises-data. Alias/muscles/secondary fallback/legacy deltoids+upper-back versions; custom movement may use mode/metadata/asset independently. Catalog search uses alias/localized data, filters/equipment/muscle and variants. Library relationship to community can import exercise/routine and review; provenance loss risk if copied to bare name. Catalog updates need migration/stable ID mapping and pinned versions.
   
## 6. Security, consistency and scalability recommendation
A single-account JSON document simplifies offline but large documents increase write conflict/transfer and record-level history complexity. FitAtlas already has D1 + R2, so use separate domain tables and row-level revision for sessions/entries/sets, meals/intakes, reference versions/sources, observations, completeness; no storage of DB key in client. Keep approved revision boundary; draft objects not queried as confirmed. Server checks owner/consent on every route independent of UI. For multi-source wearable, one canonical session + many source observations and energy strategy; not additive duplicates. Historical snapshot/identity/version, timestamps UTC+IANA/time-only provenance, calendar Jalali/Gregorian; raw input private. Separate anonymous analytics opt-in from sensitive health logs. Public source never includes real health data.

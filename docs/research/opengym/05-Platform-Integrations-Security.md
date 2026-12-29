# 05 — Platforms, integrations, security, permissions and deployment

References pinned docs/MOBILE.md, WATCH_SYNC.md, WEAR_OS.md, GARMIN.md, ZEPP_OS.md, APP_STORES.md, API_TOKENS.md, MCP_REMOTE.md, AI_COACH.md, TRAINERS.md, CALENDAR.md, DATA_IMPORTS.md, WEBDAV_BACKUP.md, INTEGRATIONS.md, SECURITY.md, api/*, frontend/android, frontend/ios. These are CODE/DOC evidence, not end-to-end hardware testing.

## 1. Platform matrix
| Platform/channel | Functionality mechanism | Limitation / verify |
|---|---|---|
| Web/PWA connected | React single app; login cookie; local state + rev sync; web manifest/cache; keyboard/gesture | Browser cannot directly access native Health Connect/HealthKit or guarantee background timer |
| Public demo | sample data browser-only, config gates | not backend/auth proof, no real wearable tested |
| Android normal standalone | Capacitor WebView & plugin bridges, native private storage, timer foreground/background alarms, media, widgets, Health Connect, NFC, shortcuts/intents | install permission/app version, OS limits, network/flavour differ |
| Android connected | host + pair token, local sync, bearer, optional Cloudflare Access client credentials as docs | Access token scope/secret security and app login separate |
| Offline Android | manifest no INTERNET in offline flavour; offline exercise pack; no network integrations/Coach/community | not equivalent to default PWA offline; install test absent |
| App stores/F-Droid/sideload | standard/plus/HD media pack channels and packaging; release notes; permission gates | different commercial rights/SDK distribution; build not tested |
| iOS standalone/connected | Capacitor, Apple Health, App Group widgets & Live Activity, WatchConnectivity; background limits | permission, App Store rules, watch phone companion |
| Apple Watch | snapshot/commands, current workout, set logging & rest, watch/phone relay, complications | watchOS native, phone authoritative; disconnected reconciliation |
| Wear OS | companion APK, current workout/notification, data layer, phone sync | supported OS & package/flavour, watch hardware |
| Garmin | Connect IQ app & plugin, snapshot/relay, vendor SDK; limited support | SDK closed, not F-Droid, model/channel restrictions |
| Zepp OS | watch mini app + side service in Zepp phone app، pairing via user-owned openGym server، snapshot/actions و ack/outbox | الزاما server relay؛ standalone phone بدون server فاقد Zepp link. Device/build/network test لازم |

Snapshot and event IDs ensure action replay rather than substituting complete history; settings for what watch shows, unit, rest, quick launch. App widget timeline with select fields; live strip and OS live notification glance; speech/cues/rest alerts, haptic/flash and DND/alarm choices. Gym membership QR/barcode برای ورود باشگاه است؛ NFC routine tags می‌توانند routine ذخیره‌شده را شروع کنند; geofence check-in reminder with location permission; Siri/Shortcuts and Google Assistant documented. Each runtime capability gated; do not promise PWA identical to native.

## 2. Health & imports / exports
- Health Connect (Android): OFF default and asks native permissions when enabled; writes finished workouts and weigh-ins, possible segments with fallback if segment rejected. client record IDs, updates/deletions reflected, turning off asks whether retain own exports. Android14 built-in per docs, Android9–13 app; Android7/8 absent. Read options separately off by default for source health metrics / imported activities; first sync range & origin protection as documented. Apple Health/HealthKit analogous native write/read with permission, workouts/HR/weight, not same fields. 
- Fitbit/Google Health and Samsung Health can read/write compatible Health Connect records depending actual app authorization/type. This does **not** prove direct Fitbit cloud integration, synchronization of every zone/calorie, or Samsung/Google import/export file compatibility. User's PWA must use approved native bridge or file import/connector; verify current APIs with official docs before deployment. Existing FitAtlas screenshot fields should be preserved as independent source observations.
- Import review: file adapters for Hevy, Strong, Liftosaur, Liftoff, StrongLifts 5x5, Fitbod, JEFIT and other formats enumerated in docs/DATA_IMPORTS.md; preview/mapping choices, aliases, unknown exercise handling, duplicate concerns, date/unit transformations, invalid rows. Hevy direct API with user key/provider conditions; Strava runs/rides as activities; Apple Health bodyweight. CSV own template, JSON backup import, ZIP plus media, PDF performance report, FIT/export where source supports, share routine QR/link/print; calendar feed token .ics read-only; WebDAV scheduled auto backup with retention; restore preview required.
- Sister openNutrition: read-only summary via pair/device-scoped token, daily history cache 30 minutes/up to 400 days and Home freshness <6h (docs/dev/SISTER_APPS.md); report و Your month Fuel و Fasting window on Home هرکدام قابل انتخاب‌اند. API summary انرژی/ماکرو/targets/complete و optional proteinMeals/fasting را حفظ می‌کند؛ no full food reference/intake/meal/nutrition-edit. api/sources/nutrition.js trainer adapter دارد، ولی انتقال لینک/توکن device به سرور trainer طبق docs هنوز ساخته نشده؛ openRunning planned only. 
- Home Assistant webhook connector and integrations directory; branded or user-configured URLs, event subscriptions and secrets; durable delivery with idempotency/backoff; pause not retroactive send. Live network status/log, errors, local telemetry; not same as FitAtlas admin analytics.

## 3. 19 MCP tools (13 read, 6 write)
Source mcp/src/tools.js, routine-tools.js, write-tools.js, bodyweight-tools.js + docs/MCP_REMOTE.md. Local stdio optional service reads local data, writes via server API; remote via OAuth2 authorization with PKCE, scopes and token refresh/revoke; supports client selection for supported assistants, compatibility is not proven for user's actual ChatGPT plan/current policy. Marketing website calls it read-only in places; pinned source writes exist. 
| Tool | Intent and data |
|---|---|
| list_routines | summary list IDs/names |
| get_routine | exact plan with slots/targets |
| get_week_plan | calendar assignment |
| list_workouts | filtered session history |
| get_workout | one session and sets |
| get_bodyweight | weigh-in series |
| get_measurements | measurement history |
| estimate_1rm | per-exercise estimated performance |
| muscle_balance | training distribution |
| preview_session | planned session and progression output |
| get_programme | programme and active structure |
| search_exercises | catalog search/pick ID |
| list_favourites | saved favourite exercises |
| create_routine | validated write creates plan |
| update_routine | mutate existing routine |
| delete_routine | destructive write |
| create_exercise | custom movement |
| log_workout | validated history log |
| log_bodyweight | record weigh-in |

Scope grant separates read/write and owner; server checks scopes/origin and session or bearer. Read categories plans/workouts/bodyweight/measurements: view و write categories plans/workouts/bodyweight: apply؛ search_exercises و list_favourites با view هر یک از plans یا workouts. Dry-run offered/encouraged; no mandatory universal user final approval gate like FitAtlas. delete_routine نیازمند confirm=true و expected_revision اجباری است؛ update_routine expected_revision اختیاری؛ log_bodyweight اختلاف بیش از 15% را بدون confirmed=true رد می‌کند. log_workout دارای duplicate guard (allow_duplicate فقط جلسه واقعی دوم با start/name متفاوت)، rate limit و CAS retries است؛ اگر start مشخص نشود طبق contract جلسه گذشته ممکن است 18:00 ثبت شود و زمان امروز inferred است؛ superset در MCP log_workout پشتیبانی نمی‌شود. اینها برای FitAtlas که ساعت باید منبع واقعی/unknown و حرکت/تصویر تأییدشده داشته باشد نقض نیاز است. No native food write tools in OpenGym. FitAtlas MCP needs separate capabilities: list/search reference & aliases, prepare food/meal/water/training/body/health drafts, resolve device/equipment, report estimates/missing, attach private visual, get revision, explicitly user approve exact revision, commit idempotently, query history, correction with reason and revision, partial day vs complete only user says, export, privacy/share scope. Permission not identical to approval. MCP session/token revoke must not delete data; no direct bypass admin or other users. Import source raw input and exact revision. No automatic log until user confirmation even when image generated; image user confirms equipment/technique as required.
   
## 4. AI Coach separate from MCP
Provider direct key/API (OpenAI/Anthropic/Gemini/compatible, OpenRouter sign-in) or runtime inside server container (Agent SDK/Codex CLI), optional plan sign-in preview per docs; on-device owner key possible. AI setup, intake, training goal, ask from Plan/workout, session review, scheduled reviews, streaming, proposal validated then accepted/rejected/undo; provider budgets and credentials, server admin and user billing. Context rules: selected history/config, optional recovery, library; scope checks, minimal payload, disclose what's sent, approval for new consent categories, prompt/tool restrictions. Model suggestions not measured truth. Off disables schedules; no claim user-specific clinical safety. Native inference model/camera pose counting from legacy Android not same function. 
   
## 5. Identity, authorization, sharing and privacy
- Web passkeys, password mode, optional OIDC, session cookie; pairing phone/token, device/watch links, revoke, logout/all, account deletion, recovery; server first-user/admin policy and feature flags. Cloudflare Access docs cover connected native client; upstream uses Access as edge gate, not full SaaS end-user identity and onboarding replacement. 
- Auth separate from access: user ID stable; session, API token scopes, OAuth MCP, trainer grant and calendar token have different purposes. Owner/role checks, CSRF/origin guards, rate limits, token revocation, secret sealing, media checks/size/sniff, private uploads, atomic writes/ audit log; consult SECURITY and api sources. Not audited penetration, encryption-at-rest guarantees, regulatory compliance, nor actual secret rotation.
- Trainer permissions: roles (member/trainer/admin), user grants by category/level, shared plan and queue suggestions, accept/undo, revoke/share log, budgets; visible categories consent, no unauthorized across accounts. Community separate: published exercises/routines/sounds, shared library/import/moderation, server controls. No assumption trainer role admin can read all raw health. FitAtlas implement narrow read-only share invitation to person plus optional expires/revoke/audit/notifications; admin aggregates not raw privileged health access. Consent requires independent research/training choice.
- Anonymous telemetry: upstream is selfhost and privacy oriented; no verified production growth analytics/dashboard or training data warehouse. FitAtlas analytics separate device type, coarse country count, route/perf event; no full IP/health raw event; retention & opt-out. De-identification not automatically anonymous; health data model training via explicit informed opt-in, consent version, minimization, cohort thresholds, no raw images/text/identifiers, deletion policy before any dataset export.
   
## 6. Deployment and cost trade-offs
| Target | Actual OpenGym | FitAtlas choice |
|---|---|---|
| backend | Node http, fs JSON/files, nginx, Docker/K8s/Nix | new Worker API and D1 normalized; no direct deploy of node filesystem app |
| Cloudflare worker | pinned cloudflare/worker.js failover static website only. Cron minute / 4 probes 15s spaced; two fail add route, two success remove; try origin, fallback GET/HEAD no-store, writes 503 | don't confuse with app D1 backend; static fallback useful separately |
| images | 180px web clips/stills and build packs, licensed; custom media blob storage | R2 private scoped keys + metadata D1, WebP conversion/limit & PDF compression; never re-encode protected media as licensing workaround |
| database | per-user JSON and revision, not SQL | D1 row versioned & indexes, backup/restore tested |
| compute | selfhost container/server memory/CPU + disk, optional AI/runtime | Worker request/CPU & DB read/write volume; free tiers conditional, cost validate with official current billing before launch; AI model/provider separate |
| auth | local passkey/password/OIDC + Cloudflare Access optional | Access edge for admin or owner-gated area; actual app identity/signup, role/subject/consent; onboarding multistep; guest synthetic |
| offline | native first/local sync | PWA IndexedDB draft/active queue, conflict tests; native bridge later for health/watch |
| observability | audit/log network, selfhost operations | aggregate dashboard privacy-preserving, frontend perf/errors, audit and restore |

No hosting change; costs not priced here because quotas and premium integration terms need explicit current vendor verification later. Cloudflare Access policy is not equivalent to individual app accounts or free unlimited DB/storage. Data migration: original checksum/snapshot, idempotent dry-run, reconcile counts/relationships/aggregates and provenance, approval then switch. 

## 7. Exact file adapter registry per documentation
FitNotes Android spreadsheet; FitNotes 2 iOS CSV; Strong CSV; Hevy CSV (separate Hevy Pro API path); Anneal CSV; Gravl export; Liftosaur history CSV/JSON (JSON supports plans); Liftoff via external exporter; StrongLifts 5x5 export; Fitbod WorkoutExport.csv; JEFIT export; own CSV with date, movement, measured weight/reps/time/distance. Existing workout days left alone on documented history import; means same-day multiple sessions may need explicit review rather than assume full dedup by ID. Workouts import separately from plan. Apple Health export for weight; Strava activities.csv for runs/rides. Preview before write and reject malformed known formats. This is DOC/source, not file fixture execution by this audit. 
Remote MCP transport documented stateless Streamable HTTP JSON-RPC POST /mcp, GET /mcp/health, no GET stream/session ID. Plan See: list/get routines/week/preview/programme; Workout See: list/get workouts/estimate1rm/muscle balance; search/favourites either workout or plan read; Body weight See and Measurement See; write tool direct per category. update routine expected_revision supported, delete requires expected_revision + confirm true; ignored_fields returned to avoid claiming unsupported data applied. Assistant instructions encourage dry_run and save after agreement; not equivalent to mandatory FitAtlas approval workflow.

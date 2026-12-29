# OpenGym — کنترل مستقل پوشش ممیزی

**بازبین مستقل**: ساب‌ایجنت پوشش، بدون تغییر در ریپو یا سامانه زنده.  
**مرجع نسخه:** [main@1160bc003c7f568482331a089dcba18e6a472036](https://github.com/DuarteSantos8/openGym/tree/1160bc003c7f568482331a089dcba18e6a472036) — ۱۳ دسامبر ۲۰۲۶. Tree SHA: `73beab6c0586359b52afbf4f33f17222351d0998`.  
**متد:** بررسی مستقل root tree و subtreeها با GitHub API، برداشتن inventory، خواندن README و NOTICE و راهنماهای عمده، کد App/routes، settings registry، typeها، OpenAPI، MCP، UI icon CSS/brand guide و cloudflare worker. این قسمت اجرای اپ و ممیزی نفوذ یا verify تک‌تک توابع نیست. تصاویر/ویدئوهای دارای محدودیت کپی نشده‌اند.

> علامت‌های باز این فهرست **gate پذیرش سند اصلی** هستند؛ نشانه عدم وجود قابلیت در محصول نیستند. تعداد فایل با تعداد قابلیت یکی نیست. README قدیمی‌تر از snapshot است؛ اگر اختلاف عدد یا طبقه‌بندی وجود دارد inventory واقعی به‌عنوان شاهد جدا ثبت شود.

## ۱. مواردی که به‌سادگی در ممیزی جا می‌افتند

| مورد | شاهد و تصحیح |
|---|---|
| اندازه واقعی بانک تمرین | در همین tree تعداد ۶۵۵۴ JSON تمرین، ۶۵۵۴ MP4، ۶۵۵۴ WebP وجود دارد. README می‌گوید ۵۶۰۰+ و landing عدد ۵۶۳۲ قدیمی دارد؛ شمارش باینری‌ها اثبات معتبر بودن تک‌تک فایل‌ها نیست. |
| معماری اصلی | Node.js `http`، nginx، React/Vite/Zustand، per-profile JSON و revision؛ دیتابیس SQL، Cloudflare D1 یا Firestore ندارد. `ROADMAP.md` دیتابیس را بعداً فهرست کرده. |
| Cloudflare | `cloudflare/worker.js` فقط failover استاتیک opengym.ch در زمان outage homelab، نه موتور برنامه یا API و نه ذخیره اطلاعات سلامت. Cron هر دقیقه، چهار بررسی به فاصله ۱۵ ثانیه، دو شکست پیاپی route Worker را اضافه می‌کند؛ دو موفقیت حذف می‌کند؛ هنگام outage ابتدا origin، fallback GET/HEAD، writeها ۵۰۳؛ no-store. این الگو برای استاتیک مفید است، نه الگوی انتقال backend Node/fs به Worker. |
| سه حالت و چند flavour | Web/PWA با سرور، Android/iOS standalone یا connected، demo browser-only. Android Offline (no INTERNET)، F-Droid، sideload، Play، wear/Garmin CIQ feature تفاوت دارند؛ دمو همه قابلیت‌ها را نشان نمی‌دهد. |
| دامنه تغذیه | openNutrition sister app مستقل است؛ خلاصه read-only پس از pairing/token. غذا/وعده/مرجع کامل داخل openGym نیست. openRunning هنوز planned است. |
| تفاوت اطلاعات set با plan | Entry به exercise ID پایدار، target و planned frozen، routine source rid/noProg، و sets متصل است؛ Workout دارای routineIds array و legacy routineId است. per-side، assisted، bodyweight اضافه، weight unit، rest/hold/distance/cardio، failure و cluster/drop/restpause همه semantics متفاوت‌اند. |
| اشتراک‌گذاری | trainer/gym = permissions/consent/share log/budgets/suggest+undo؛ community exercise/routine/sounds = shared library/moderation؛ MCP scoped token ≠ trainer grant ≠ session bearer ≠ pairing. |
| AI Coach ≠ MCP | Coach provider/runtime مستقل با validation و approval؛ MCP ۱۹ ابزار (۱۳ read، ۶ write) با scope؛ برخی writeها مستقیم و dry-run پیشنهادی، نه approval اجباری سرور برای همه. برای خواسته کاربر FitAtlas باید gate تأیید تصویر/دستگاه حفظ شود. |
| Modules | ۱۳ module قابل پیاده‌سازی، ۳ preset؛ off حذف داده نیست و بعضی sync/notificationها pause می‌شوند؛ MCP و Coach هنوز data را می‌خوانند. |
| لایسنس | AGPLv3 کد؛ App Store/Play exception نویسنده فقط builds خود Duarte Santos (به fork نمی‌رسد). Gym visual 180px در repo غیر AGPL؛ fork غیرتجاری openGym فقط نسخه بدون تغییر با notice؛ محصول مستقل/تجاری مجوز مستقیم؛ صراحتاً ممنوعیت AI train، prompt، feed و basis. MuscleMap MIT attribution، ۱۳۲۴ ExerciseDB text MIT؛ باقی توسعه و ترجمه AGPL. |
| مراقبت از داده | body fat/heart rate/recovery estimations را به activation واقعی/تشخیص پزشکی تعبیر نکنید. خاموش بودن module و عدم ثبت، صفر نیست. |
| امکانات کم‌پیدا | journal، daily check-in، recovery sessions، fatigue model، photo timelines، progress report PDF، live widget، NFC routine start، gym membership QR/barcode، assistants، gym geofence، network log، seasons/advent، recap/month story، voice/haptic/rest timer، forgotten workout/backfill. |

## ۲. پوشش اطلاعات معماری، UI و جریان کار

- [ ] Landing، nav/section، call-to-action، hero/screens، demo، community/download/self-host، docs/privacy/about/API viewer و برند، routine directory/routine detail، link routes، QR/NFC/redirect/deep links، localized صفحات مستقل. شواهد: `website/index.html`, `website/styles.css`, `website/site.js`, `website/docs.html`, `website/api.html`, `website/privacy.html`, `website/routines/`, `website/.well-known/`, `website/it/`.
- [ ] منبع طراحی مستقل از UI اپ: `website/brand.html`، Brand guidelines Logo/Construction/Clear space/min-size/versions/misuse/contrast/type/app icon/imagery/voice/banners/usage/changelog؛ `website/brand/kit`، `scripts/brand/` تولید فایل brand book/kit؛ تم طراحی برند ink/paper/lime و رنگ کاربردی اپ را مخلوط نکنید.
- [ ] App CSS پایه، light/dark/accent/seasonal، responsive/safe area، دسترس‌پذیری، contrast و کاهش motion، typography scale/tabular numeric، spacing/radius، surface + hierarchy، tap targets/dismiss/undo، `frontend/src/index.css`, `admin.css`, `coach.css`, `views/FocusView.css`, `components/Tour.css`, `components/Wrapped.css`.
- [ ] آیکون‌ها: `components/Icon.jsx` custom 24×24، currentColor، round 1.7 stroke، active/tab variants، standard/emojis/chrome distinction، `Glyph.jsx`, `glyphs.js`, icon settings/app icon variants، `resources/icon.svg` و assets؛ مجوز مستقل از Gym visual.
- [ ] Navigation/tabs/desktop/phone و state route: `App.jsx`, `TabBar.jsx`, `lib/nav.js`, `useUI.js`, `lib/page-motion.js` push/pop فقط depth route، fade هم‌سطح، native back، edge swipe-back، scroll restore، sheets، gestures، keyboard، onboarding.
- [ ] همه viewها، routeهای شرطی، alias route، subsettings مستقل، admin conditional/role، login gate و mobile onboarding، حالات guest/demo/standalone/offline/connected؛ مسیر History/Stats/Muscles/StructuralBalance/Journal/Tools جدا.
- [ ] Search Settings واقعی: registry `views/settings-pages.js`، ۳۱ PAGES، ROOT_GROUPS training/set once/connections/housekeeping، translated title/keywords/option/search flash، page visibility by capability (OS/build/admin/user/demo/module/server flags).
- [ ] UI state conventions و independent state store `useUI.js` (transient modal/sheet/toasts/timers؛ نباید با persistent profile یکی شود)، `useStore.js`، `useCircuit.js` state machine، components، `sheets.jsx`.
- [ ] A11y/RTL: locale runtime و native localization، AR/FA/HE UI، CJK، locale fallback، Bidi, numeric/units؛ tests for contrast/names/focus; verify UI locales vs translated exercise corpus separately.
- [ ] کاربر journey کامل با pick→edit→preview→confirm→undo/history، error/loading/empty/permissions، sample demo reset؛ تفاوت قابلیت live demo و native.

## ۳. صفحه و دامنه تمرین

- [ ] **Home**: امروز، plan/today or rest/next/rotation، resume active، routine shortcuts، muscle mini-map، weekly sets، recovery hint، weight trend، activity/nudge/forgotten, stamina/check-in/seasonal/motivation, customizable display order.
- [ ] **Plan**: calendar/weekday table+Sunday/Monday، overrides و rest day، rotation، queue/coach week، routine folders/favourites/archive، starter plans، multi-routine session، programmes cycles/targets/active week, deload, runtime resolver precedence، edit/create/clone/delete/import/share/print/QR/NFC.
- [ ] **RoutineEdit**: search catalog, custom insert, ordering, supersets adjacent sg, set style/intensifier, per-exercise progression, targets/time/distance/cardio, rep range, training max, equipment presets, notes/backups/substitutes, exclude from progression.
- [ ] **Start/session builder**: today's resolver vs manual/freestyle/circuit, preview, add routine mid-session, session merge with source rid, planned and target values, previous session lookup/lastFrom policy, initial set generation.
- [ ] **Workout**: card/list/compact/focus modes, active state, header/minibar/live volume, set rows, set menu/notes/video, exercise menu/swap/fallback/remove/move, collapse/skipping, gestures copy/delete+Undo; optional old controls, keyboard/scroll anchor, orientation/keep-awake.
- [ ] **Load and performance semantics**: kg/lb per profile/exercise, typed increments vs inventory actual plates/bar/bar defaults/new exercise defaults, band ladder, machine stack, per-hand/total, assisted reverse progression, bodyweight no load/add belt, unilateral count left/right, timed holds/metres/cardio minutes+speed/incline, supersets/rest-pause/drops/cluster/pyramid/failure/warmups/work.
- [ ] **Timer and state**: actual completed reps, planned/actual, set done and tick timestamp, rest between warmups/sets/exercises/rest-pause, auto-start/skip/add sec/pause, local countdown/notification/memory/cancel, audio/vibration/flash/voice, app background and watch one shared rest, conflict reconciliation, forgotten session/geofence auto prompt.
- [ ] **Finish**: finish summary/comparisons, PRs, completed sets, session notes/time/timezone/date, save on correct day, edit after finish/backfill/paper log/repeat routine/from workout, re-compute personal records from corrected history; avoid duplicate import.
- [ ] **Progression**: pure helpers `progression.ts`, `history/`, `build-sets`, `workout-model.ts`, `onerm.ts`, `training-max.ts`, `pyramid.js`, `failure-selection.ts`; exact available algorithms (linear/double/triple/Greyskull/etc. training-max variants from code), missed reps/deload/stalls, why context, sets/RPE/RIR no unsafe prescription.
- [ ] **Circuits**: `useCircuit.js`, `CircuitPlayer.jsx`, `CircuitCard.jsx`, `lib/circuit.js`; distinguish regular superset and interval circuit.
- [ ] **Stats/History**: selectable window/day/workout, PRs/trends/1RM formula and spread, effort, relative strength, structural balance ratios, weekly sets/heatmap/year, recovery/map volume/recovering/untrained, activities, sport recovery/unknown, edit/history, bodyweight overlay, cardio/energy/time/zone, motivation/reports.
- [ ] **Fatigue**: sets-based per-muscle half-life + session cap/RIR quality/acute chronic gain, source and tests `docs/dev/FATIGUE_SETS_MODEL.md`; map weights/target+secondary not physiological measurement; recovery sessions and daily form/check-in distinct from fatigue scores.
- [ ] **Tools**: plate calculator, one-rep max, strength standards, calculators, standalone tool page; structural balance templates; report PDF and share cards.
- [ ] **Catalog**: ids immutable; per exercise JSON, category/bodyPart/equipment/target/secondary muscles/description/instructions; optional hold/side/assisted/track/needs/machineKind/muscleMap/femaleVariant/variantOf/textSource. Alias/language fallback/custom exercises/favourites/merge/substitute/own media and filtering by owned equipment/machine/gym.
- [ ] **Media**: 180 px licensed still/clip, larger private package builds and managed packs, image/webp conversion, prefetch/bundle/cache, local custom photo/GIF/video ingest/EXIF location strip/orientation, set filming/videos, own sounds/voice cue recordings, hashes/ref/owed sync/sweep; separate from catalog licensed art.
- [ ] **Gym profiles**: multiple inventory locations, per-gym bar/bench/plates/dumbbells/bands/machines/active profile/auto location selection and marker, per-entry timestamp and older client merge semantics.
- [ ] **Routine library**: starter+project official/community portal schemas+hashes+build/validate/render/submit QR and import; no private data leakage; local library vs server community distinction.

## ۴. حساب، بدن، سلامت، داده و ادغام

- [ ] Body weight: several/day, selected daily value (morning/avg/last), goal line/deltas/trend/rate, units; body photos direct compare timeline with local/private attachments, Measurements keys/unit notes and body composition/vitals, measurements vs estimates.
- [ ] Activities: standalone sport per-session IDs, d/sport/min/km/at/title/note/src/_ts، tombstones, no workout volume/PR, optional streak and recovery equivalents. `docs/dev/SISTER_APPS.md` and `lib/activities.js`.
- [ ] CheckIn/Daily form: gym membership code separate from daily subjective check-in, QR scanner/local decode, wearable APIs, automated reminders/notifications, streak/challenges/badges/freeze/recovery/travel and stats recaps/wrapped/seasonal.
- [ ] Journal/day notes/photos; workout vs separate support records; view sharing permissions.
- [ ] Apple Health and Health Connect bidirectional data with permission/integration toggles, weigh-in/heart rate/workout/sport and dedupe, source read/training writes, failure/retry, per-set HR, not every vendor direct integration. Samsung/Google Health must distinguish Health Connect path vs direct API.
- [ ] openNutrition link read-only per-device token/cache/report/month story/Fasting Home line, opt-ins/date completeness; no native meal logging. `api/sources/nutrition.js` trainer source adapter, server-side nutrition link not built (check actual code/doc), openRunning planned.
- [ ] Imports: FitNotes/Strong/Hevy file+API, Anneal, Liftosaur/Liftoff/StrongLifts/Fitbod/JEFIT, Apple Health weight/activities, Strava where enabled, preview choice/unit/date/dedup, duplicate import rules, own CSV parser. List unsupported cases from DATA_IMPORTS not implied by import list.
- [ ] Export backup JSON + media ZIP, CSV workout/body, report PDF, print/share plan, local auto-backup changes/folder + WebDAV daily and CORS (backup not concurrent sync), selective delete workouts vs reset vs delete account, restore validation and data ownership.
- [ ] Calendar private ICS token/subscription/revoke, not 2-way calendar editing; webhooks signed payload/idempotency/outbox/backoff/retry/error, Home Assistant/n8n/ntfy, optional provider; `api/integrations/`.
- [ ] API tokens scopes + revocation + rate limits, token/me/data/rev; credentials isolated, access token storage and device pairing; don't confuse Cloudflare Access with app membership.
- [ ] Profile/session/auth: passkey WebAuthn challenge/origin/RP ID, optional password, link/reset/recovery, native credential platform, OIDC login/link/unlink/group role/autoprovision, device-link statuses, pairing/QR/one-time codes, session cookie/bearer/revoke/sign-out all, guest/invite/first admin/rate limit. 
- [ ] Security/privacy: per-owner state and media hash authorization, temp rename fs durability/backups, sessions/cookies, origin checks, CSRF, file sniff/size, SSRF net guard and optional LAN settings, rate limits, permission consent, audit log with retention/no IP default, push VAPID and endpoint protection, runtime credentials/budget/cost, account deletion and logs; actual code vs policies/tests.
- [ ] Admin and trainer separate roles: users/invites/disable/delete/role/owner/audit/coach/oidc/shared moderation/gyms/staff/categories permissions; trainer/gym/member connection/privacy, invitation approval/revoke/disconnect/move, direct vs suggest, inbox, notes/photos/report, undo log, budgets, limited nutrition adapter, admin data-view mode.
- [ ] Community server library: shared routines/exercises/sounds, publish/import/report/moderation/metadata/immutable origin/clean hashes, category/linking, access settings. `api/library`, `frontend/src/views/Community.jsx`, `AdminCommunity.jsx`, `types/library.ts`.
- [ ] AI Coach: server/phone provider types, adapters OpenAI/Anthropic/Gemini/OpenRouter-compatible/runtime optional Claude/Codex; credentials, budgets, scope disclosure, schedules/debrief/ask/adapt/plan/warmup/coach context/pending resolve/actions, dry-run suggestions+approval, validation and consent-before-egress, cohorts compare anonymized/opt-in, streaming/timeouts/retry, data not sent media, provider-specific capabilities.
- [ ] MCP: stdio file mode vs remote HTTPS OAuth/PKCE/metadata vs scoped API token; exact 19 tools and scopes; remote per request binding, revocation, limits, dry_run/expected_revision/idempotent log, ignored field feedback, direct apply vs user approval, unsupported editing/history and body data edgecases. Remote server optional deployment not same as app AI Coach.
- [ ] Analytics: user reports/body/training in product, self-host audit and admin metrics; README claims no telemetry; official marketing may show site traffic? no claim without evidence. Do not infer anonymized training export or SaaS analytics from cohort comparison.

## ۵. بومی موبایل و ساعت

- [ ] Native Capacitor Android/iOS bridge, account-less and paired mode, filesystem mirror/localStorage eviction recovery, app updates/release signing per flavour APK standard plus HD, Play asset packs/Apple hosted packs, app icon/splash variants, background permissions, store disclosures and F-Droid limitations.
- [ ] Android HealthConnectPlugin/HealthRead/HealthWrite, AppIcon/BarIcons/Orientation/RestAlert/Reminder/Speech/Channel/Install/BackupFolder/Gym/NFC/Widget/Watch/LiveActivity native plugins. Offline flavour excludes Internet; mobile network log.
- [ ] iOS AppDelegate/MainViewController/SceneDelegate, AppleHealthPlugin/HealthReadCore/HealthWriteCore, PhoneWorkout/AirPods, LiveActivity/AppGroup/Widget, VoiceIntents/Shortcuts, GymReminder/Core/GymMapPicker/NFC, custom icon and animation downloader; Apple Watch native Swift WatchCore SessionCore, rest/snapshot ordering/event outbox/crown/complications/haptics.
- [ ] Wear OS Android wearable package, WatchLogic/SessionCore, PhoneLink/watch data layer, event queue/ack/rest sync, tiles and complications, native haptics, health rate/zone, platform-specific standalone capability. 
- [ ] Garmin Connect IQ Monkey C code + phone closed SDK, native link/settings, source/i18n/stand-in device/CI simulator tests; F-Droid no SDK. 
- [ ] Zepp OS watch app with app-side relay client, app-widget/page/settings, server required, pairing token/revoke/snapshot/events/ack/box, retained outbox and stale/conflicts; `watch-zepp/` & docs. 
- [ ] Watch protocol v2 shared rest identity, event id/day/session/set identity, out-of-order retry, merge, last-heard, end workout behavior, native app/watch tested separately; do not equate availability with device-tested.
- [ ] Gym reminder location only phone, geofence/data stays on device, opt-in and time guard, once/day, don't nudge already trained; NFC tags/deep links/Siri/Assistant, notification lockscreen/timer/haptics/kbd accessibility.
- [ ] Widget live snapshot/current workout, iOS Live Activity/Dynamic Island; Android widget/notification action, watch, app route deep links; native bridge unsupported in pure web/PWA.

## ۶. فنی، performance و انتشار

- [ ] Architecture `frontend/src/App.jsx`, `views/`, `sheets.jsx`, `store/useStore.js`, `useUI.js`, `useCircuit.js`, pure `lib/` + generated source; React19/Vite/router/Zustand, backend Node http and JSON, one origin nginx, build/dev flags, service worker/cache/offline.
- [ ] Profile JSON schema: `types/model.ts`, `types/history.ts`, `types/training.ts`, `types/sync.ts`, `types/library.ts`, `types/watch.ts`; defaults `DEF` in useStore, roots/stamped maps/arrays (profile/entries/workout/routine/week/queue/programme/overrides/body/measurements/media/settings/activities/checkin), IDs and optional backward-compatible keys. Document relationships rather than treating JSON as SQL.
- [ ] Sync: server revision PUT baseRev, 409 current document, field-level timestamps and tombstones, per-field merge/known fields, older clients, serialize/coalesced/debounce and restore/disconnect unsent edits, binary media separate, server stamps parity tests; subtle sync dual copies (gym inventory, queue, nudge); client native mirror.
- [ ] API: OpenAPI 157 path entries, 170 method operations identified from indentation; server route table/test coverage; permissions per group, schemas, status and error path, cache/control; not claim 157 "functions".
- [ ] Durability/security: `api/durable.js`, db.json.bak, state per uid, media uploads reference/hash, rate guard; JSON file performance trade-offs, one server locking, no DB/Migrations SQL, horizontal scale limitations; compare with D1/R2 owner boundaries.
- [ ] Self-host options Docker Compose, env, reverse proxy HTTPS (Cloudflare Tunnel/Caddy/Traefik/nginx/Tailscale), subpath BASE, ARM64/AMD64, Nix, Kubernetes manifests and Helm, backups/preserving state; cloudflare website failover not backend.
- [ ] CI: GitHub workflows, GitLab mirror/CI tests/security scans/SBOM, platform build signing local, catalog/i18n consistency tests, API routes coverage, test distribution and simulator fixtures; no claim tests rerun. 
- [ ] Assets and dependencies: source/license/version/size of all relevant root groups; generated copies and raw sources distinguished, icon set and brand attribution, Gym visual restriction, app store exception, Garmin, QR, catalog text translations, fonts/system type, no asset extraction or prompt use.
- [ ] Benchmark/integration into FitAtlas: reuse/adapt/rebuild/skip with architecture fit, license restrictions, maintenance, security, effort, per feature old Android & nutrition, actual FitAtlas gaps. Must preserve existing confirmed-data approval, advanced nutrition sources/daily complete, Google Health evidence, user RTL text and settings independent.

## ۷. معیارهای پذیرش گزارش نهایی

- [ ] سه URL درخواستی عنوان مستقل، زمان بررسی زنده/commit و حدود شواهد.
- [ ] ثبت صفحه‌ها با navigation/حالت‌ها و تصاویر مجاز (فقط مشاهده UI، بدون کپی مجدد دارایی اختصاصی Gym visual)؛ تصاویر یا تست‌هایی که حاصل نشده‌اند مشخص شوند.
- [ ] Design tokens واقعی نه صرفاً سلیقه؛ native و web، لایسنس/brand/asset provenance.
- [ ] قرارداد domain + function inventory + API/MCP + diagram relationships, not only UI.
- [ ] مسیرهای workflow با empty/error/loading/confirmation، evidence source paths و limits.
- [ ] Native capabilities not presented as demonstrated on phones/watch.
- [ ] Document exact inconsistencies, skipped/unsupported sources and non-verified features.
- [ ] Final 4-way comparison and safe reuse matrix; no production changes.


## ۸. ضمیمه شواهد ماشینی استخراج‌شده از snapshot

در نبود recursive root (بزرگی media)، تک‌تک subtreeها بررسی شدند؛ تعداد root entries=37 و جمع root + زیرشاخه‌ها=23637. تعداد بایت‌ها اندازه Git blob ثبت‌شده است، نه runtime/download واقعی. تعداد tree شامل directory entry هاست. 

| زیرشاخه | تعداد entry | تعداد blob | حجم بایت مجموع blob |
|---|---:|---:|---:|
| `.github` | 19 | 17 | 96372 |
| `.gitlab` | 6 | 4 | 3046 |
| `api` | 282 | 268 | 4677383 |
| `assets` | 16 | 14 | 3075147 |
| `catalogue` | 19708 | 19702 | 240632866 |
| `cloudflare` | 4 | 4 | 9806 |
| `contrib` | 9 | 8 | 29618 |
| `docs` | 53 | 49 | 1503104 |
| `fastlane` | 174 | 126 | 3810247 |
| `frontend` | 2976 | 2592 | 71661427 |
| `helm` | 18 | 16 | 26869 |
| `kubernetes` | 6 | 6 | 5860 |
| `mcp` | 36 | 33 | 474047 |
| `routines` | 26 | 23 | 37740 |
| `scripts` | 71 | 61 | 521055 |
| `watch-zepp` | 78 | 66 | 568193 |
| `web` | 5 | 5 | 31070 |
| `website` | 113 | 96 | 10364999 |

### Route های مستقیم (29 با fallback)

- `/home`
- `/checkin`
- `/plan`
- `/plan/r/:id`
- `/plan/programmes`
- `/plan/prog/:id`
- `/workout`
- `/stats`
- `/history`
- `/library`
- `/muscles`
- `/community`
- `/structural-balance`
- `/tools`
- `/journal`
- `/progress-photos`
- `/measurements`
- `/connect/:id`
- `/assistants`
- `/settings`
- `/settings/:page`
- `/coach`
- `/coach/intake`
- `/coach/proposal`
- `/coach/setup`
- `/admin`
- `/trainer`
- `/trainer/m/:id`
- `*`

### صفحات Settings (31) و نمونه موارد جستجو

جدول پایین از literalهای page/title استخراج شده؛ entryهای conditional و expression-built ممکن است آیتم‌های بیشتری بسازند. این یک شمارش دقیق UI visible نیست.

| page key | مثال‌های عنوان ثبت‌شده در search index |
|---|---|
| `modules` | Start from |
| `workout` | Automatic warm-ups، Rest timer، Rest-pause rest، Rest between warm-ups، Rest before the next exercise، Effort per set، Rate warm-ups too، Shown under each exercise، Compare sets with last time، Record trophies، Cheer on a record، How close to a record، New exercises start with، Your warm-up ramp، Live widget، Layout، Collapse completed exercises، Skip completed exercises، Next exercise when the rest ends، Start button، Preview before starting، Daily check-in، Weigh in before workouts، Keep screen awake، Screen orientation، Exercise animations، Animation quality، Ask “Still training?”، End by itself when I leave the gym، Time to answer، Fine-tuning |
| `alerts` | Play a sound، Sound، Play even on silent، Vibrate، Vibrate on silent too، Flash the screen، Light up the screen at rest end، Spoken cues، Voice |
| `reminders` | Workout day reminder، Reminder time، Nudge me when I skip a planned workout، Nudge tone، Check-in reminders، Your year in openGym، Gym reminder، Send test notification |
| `plan` | How you train، Workouts per week، Week starts on، Weekly sets per muscle، Load starter plan |
| `units` | Language، English exercise names، English names only، Weight unit، Weight decimals، Weight step، Speed unit، 1RM formula، Daily weigh-in value، About you، Count warm-ups in volume، Count body weight in bodyweight lifts |
| `equipment` | Plates، Dumbbells، Your bars، Bench، Resistance bands، Filter by equipment، Active gym، Add equipment profile |
| `look` | Theme، Accent color، Icons، Streak flame، Sick and travel weeks، Streak freezes، Recovery counts for the streak، Sport counts for the streak، Streak freeze، App icon، Body diagram، Exercise drawings، Set up an NFC sticker، Body weight، Customize، Recovery tips، Body weight in my year، Week and month recap، Weekly sets on Home، Monthly challenges، Seasonal themes، Motion، Text size، Show connection status |
| `coach` | سطح والد/ویژگی شرطی؛ بررسی رندر ضروری |
| `watches` | سطح والد/ویژگی شرطی؛ بررسی رندر ضروری |
| `watch` | سطح والد/ویژگی شرطی؛ بررسی رندر ضروری |
| `integrations` | Apple Health، Health Connect، Webhooks، Hevy، Import a file، Spreadsheet (CSV)، MCP server، WebDAV backup، Calendar feed، AI Coach |
| `wear` | سطح والد/ویژگی شرطی؛ بررسی رندر ضروری |
| `garmin` | Send workouts to the watch |
| `zepp` | Pair a watch، Connect to my server |
| `data` | Export backup (JSON)، Export with photos & videos (.zip)، Performance report (PDF)، Export as spreadsheet (CSV)، Auto-backup on changes، Backup folder، Back up to WebDAV، Import backup، Import from another app، Import from Hevy، Photos & videos، Delete workouts only، Reset everything |
| `about` | Check for updates، Get the Android app، Show the tour again، Build your first plan، Create your own exercise، Edit your data، Export & import، What’s new in this version، Report a problem، Version، In Chrome: ⋮ menu → Add to Home screen، In Safari: Share → Add to Home Screen، In Chrome or Edge: the install icon in the address bar |
| `network` | سطح والد/ویژگی شرطی؛ بررسی رندر ضروری |
| `account` | Sync now، Cloudflare Access، Passkeys، Add another device، Pair the mobile app، Password، Sign out، Sign out everywhere، Delete my account، Choose a photo، Pick an icon، Badges on your profile، Account ID، Admin dashboard، Disconnect، Connect to my server، Sign in with passkey، Sign in with password، Create passkey profile، Reset demo data |
| `advanced` | Deload weeks، Suggest a deload when I need one، Default progression، Planned sessions start from، Last time means، Keep timing after target، Timed holds start by themselves، Weight and reps buttons، Drop and burst shortcuts on every set، Swipe actions، Exercise chips at the top، Muscle map at the top، Superset buttons in the exercise header، Move, swap and remove buttons below the exercise |
| `live` | Not showing up?، Heart rate، What’s next، Time since start، Record hints، Calories، Exercise picture، Weight and reps، +15 s on rests، Next exercise، Pause، Show a strip in the workout |
| `live-custom` | سطح والد/ویژگی شرطی؛ بررسی رندر ضروری |
| `voice` | Speed، Pitch، Hype man، Just the facts، Calm coach، Drill sergeant، Deadpan، Your own lines، When the rest is over، When a rest starts، 10 seconds left، Before the last set، New record |
| `api-tokens` | سطح والد/ویژگی شرطی؛ بررسی رندر ضروری |
| `trainer` | سطح والد/ویژگی شرطی؛ بررسی رندر ضروری |
| `gym` | Only between certain hours |
| `gym-find` | سطح والد/ویژگی شرطی؛ بررسی رندر ضروری |
| `gym-edit` | سطح والد/ویژگی شرطی؛ بررسی رندر ضروری |
| `themes` | Halloween، Also during workouts، Spooky colors، Christmas، Festive colors، Shake for a snow globe، Advent calendar |
| `apple-health` | Birth date, for heart-rate zones |
| `health-connect` | سطح والد/ویژگی شرطی؛ بررسی رندر ضروری |

### Icon keys (141 بر اساس JSX declaration)

`house`، `calendar`، `chart`، `magnifier`، `gear`، `dumbbell`، `barbell`، `figureRun`، `figureStrength`، `scale`، `flame`، `snowflake`، `timer`، `clock`، `trophy`، `medal`، `target`، `star`، `starFill`، `crown`، `bolt`، `bed`، `stairs`، `battery`، `shield`، `heart`، `rocket`، `sparkles`، `lightbulb`، `arm`، `abs`، `legs`، `pullup`، `kettlebell`، `bench`، `plate`، `machine`، `machineOff`، `bike`، `swim`، `boxing`، `stretch`، `plus`، `minus`، `check`، `checkCircle`، `xmark`، `pencil`، `trash`، `link`، `linkSlash`، `help`، `bars`، `linkDashed`، `play`، `pause`، `mic`، `stop`، `skipForward`، `reset`، `undo`، `bell`، `bellSlash`، `chevronRight`، `chevronLeft`، `chevronDown`، `chevronUp`، `arrowUp`، `arrowDown`، `expand`، `minimize`، `person`، `personCircle`، `clipboard`، `list`، `grid`، `folder`، `globe`، `pumpkin`، `gift`، `apple`، `moon`، `sun`، `key`، `lock`، `envelope`، `cloud`، `cloudSlash`، `download`، `wrench`، `flag`، `chartLine`، `dot`، `more`، `grip`، `chevronsUpDown`، `repeat`، `share`، `note`، `history`، `signOut`، `shuffle`، `info`، `qr`، `nfc`، `camera`، `image`، `warning`، `speaker`، `vibrate`، `phoneScreen`، `ruler`، `palette`، `swap`، `layout`، `sides`، `hourglass`، `gauge`، `chartLineSlash`، `sunrise`، `plusCircle`، `stopwatch`، `watch`، `slider`، `compact`، `calculator`، `merge`، `steps`، `pin`، `mapPin`، `location`، `map`، `copy`، `fingerprint`، `plug`، `webhook`، `ring`، `chat`، `tree`، `smile`، `flameHat`

### MCP — ۱۹ ابزار

| فایل | ابزارها |
|---|---|
| `mcp/src/tools.js` | `list_routines`، `get_routine`، `get_week_plan`، `list_workouts`، `get_workout`، `get_bodyweight`، `get_measurements`، `estimate_1rm`، `muscle_balance`، `preview_session`، `get_programme`، `search_exercises`، `list_favourites` |
| `mcp/src/routine-tools.js` | `create_routine`، `update_routine`، `delete_routine`، `create_exercise` |
| `mcp/src/write-tools.js` | `log_workout` |
| `mcp/src/bodyweight-tools.js` | `log_bodyweight` |

### OpenAPI — همه مسیرها و methodهای spec

| مسیر | method |
|---|---|
| `/api/health` | GET |
| `/api/config` | GET |
| `/api/me` | GET |
| `/api/register/options` | POST |
| `/api/register/verify` | POST |
| `/api/login/options` | POST |
| `/api/login/verify` | POST |
| `/api/logout` | POST |
| `/api/oidc/start` | GET |
| `/api/oidc/callback` | GET |
| `/api/oidc/app/redeem` | POST |
| `/api/oidc/link` | POST |
| `/api/oidc/unlink` | POST |
| `/api/logout/all` | POST |
| `/api/account/delete` | POST |
| `/api/pair/create` | POST |
| `/api/pair/redeem` | POST |
| `/api/watch/pair` | POST |
| `/api/watch/redeem` | POST |
| `/api/tokens` | GET, POST |
| `/api/tokens/revoke` | POST |
| `/api/calendar` | GET, POST |
| `/api/calendar/revoke` | POST |
| `/api/calendar/{token}.ics` | GET |
| `/api/token/me` | GET |
| `/api/token/data` | GET, PUT |
| `/api/token/data/rev` | GET |
| `/api/watch/links` | GET |
| `/api/watch/unlink` | POST |
| `/api/watch/snapshot` | PUT |
| `/api/watch/events` | GET |
| `/api/watch/ack` | POST |
| `/api/watch/box` | GET, POST |
| `/api/login/password` | POST |
| `/api/register/password` | POST |
| `/api/login/password-reset` | POST |
| `/api/account/password` | GET, POST, DELETE |
| `/api/account/email` | POST, DELETE |
| `/api/admin/user/recovery` | POST |
| `/api/admin/user/password-reset` | POST |
| `/api/account/passkeys` | GET, DELETE |
| `/api/account/passkeys/options` | POST |
| `/api/account/passkeys/verify` | POST |
| `/api/account/passkeys/rename` | POST |
| `/api/account/device-link` | POST |
| `/api/device-link/options` | POST |
| `/api/device-link/verify` | POST |
| `/api/data` | GET, PUT |
| `/api/data/rev` | GET |
| `/api/nudge-check` | GET |
| `/api/media/{hash}` | GET, PUT |
| `/api/media/missing` | POST |
| `/api/media/sweep` | POST |
| `/api/shared` | GET, POST |
| `/api/shared/{id}` | GET, PATCH, DELETE |
| `/api/shared/{id}/import` | POST |
| `/api/shared/{id}/report` | POST |
| `/api/shared/media/{hash}` | GET |
| `/api/admin/shared` | GET |
| `/api/admin/shared/{id}` | POST |
| `/api/admin/users/{uid}/sharing` | POST |
| `/api/push/public-key` | GET |
| `/api/push/subscribe` | POST |
| `/api/push/status` | GET |
| `/api/push/unsubscribe` | POST |
| `/api/push/test` | POST |
| `/api/push/rest-timer` | POST |
| `/api/push/rest-timer/cancel` | POST |
| `/api/integrations` | GET |
| `/api/integrations/connect` | POST |
| `/api/integrations/update` | POST |
| `/api/integrations/disconnect` | POST |
| `/api/integrations/test` | POST |
| `/api/integrations/retry` | POST |
| `/api/integrations/oauth/start` | GET |
| `/api/integrations/oauth/callback` | GET |
| `/api/integrations/log` | GET |
| `/api/activity` | POST |
| `/api/admin/users` | GET |
| `/api/admin/user` | GET |
| `/api/admin/user/disable` | POST |
| `/api/admin/user/delete` | POST |
| `/api/admin/user/role` | POST |
| `/api/admin/owner` | POST |
| `/api/admin/invites` | GET |
| `/api/admin/invites/new` | POST |
| `/api/admin/invites/revoke` | POST |
| `/api/admin/audit` | GET |
| `/api/admin/audit/clear` | POST |
| `/api/coach/disclosure` | GET |
| `/api/coach/status` | GET |
| `/api/coach/plan` | POST |
| `/api/coach/review` | POST |
| `/api/coach/ask` | POST |
| `/api/coach/adapt` | POST |
| `/api/coach/debrief` | POST |
| `/api/coach/pending/resolve` | POST |
| `/api/coach/cohort` | GET |
| `/api/coach/cohort/share` | POST |
| `/api/coach/account` | GET |
| `/api/coach/forget` | POST |
| `/api/admin/oidc` | GET |
| `/api/admin/oidc/check` | POST |
| `/api/admin/coach` | GET |
| `/api/admin/coach/config` | POST |
| `/api/admin/coach/test` | POST |
| `/.well-known/oauth-authorization-server` | GET |
| `/.well-known/openid-configuration` | GET |
| `/.well-known/oauth-protected-resource` | GET |
| `/.well-known/oauth-protected-resource/mcp` | GET |
| `/api/oauth/register` | POST |
| `/api/oauth/authorize` | GET |
| `/api/oauth/request` | GET |
| `/api/oauth/approve` | POST |
| `/api/oauth/deny` | POST |
| `/api/oauth/token` | POST |
| `/api/oauth/revoke` | POST |
| `/api/admin/coach/chatgpt/start` | POST |
| `/api/admin/coach/chatgpt/finish` | POST |
| `/api/admin/coach/discover` | POST |
| `/api/admin/coach/models` | POST |
| `/api/admin/coach/connect` | POST |
| `/api/admin/coach/disconnect` | POST |
| `/api/sharing` | GET |
| `/api/sharing/code` | POST |
| `/api/sharing/connect` | POST |
| `/api/sharing/decline` | POST |
| `/api/sharing/update` | POST |
| `/api/sharing/disconnect` | POST |
| `/api/sharing/leave` | POST |
| `/api/sharing/log` | GET |
| `/api/sharing/export` | GET |
| `/api/trainer` | GET |
| `/api/trainer/codes` | POST |
| `/api/trainer/codes/revoke` | POST |
| `/api/trainer/requests/answer` | POST |
| `/api/trainer/disconnect` | POST |
| `/api/trainer/members` | GET |
| `/api/trainer/member` | GET |
| `/api/trainer/member/photo` | GET |
| `/api/trainer/ops` | POST |
| `/api/trainer/assign` | POST |
| `/api/trainer/comment` | POST |
| `/api/trainer/leave-gym` | POST |
| `/api/gym` | GET |
| `/api/gym/code` | POST |
| `/api/gym/staff` | POST |
| `/api/sharing/inbox` | GET |
| `/api/sharing/inbox/answer` | POST |
| `/api/sharing/inbox/seen` | POST |
| `/api/sharing/undo` | POST |
| `/api/sharing/preview` | GET |
| `/api/admin/gyms` | GET |
| `/api/admin/gyms/new` | POST |
| `/api/admin/gyms/update` | POST |
| `/api/admin/gyms/staff` | POST |
| `/api/admin/user/trainer` | POST |

## ۹. ماتریس سطح ریسک و کیفیت شواهد

تعریف ریسک در این جدول برای **انتقال قابلیت به FitAtlas** است، نه رتبه‌بندی کیفیت یا ادعای آسیب‌پذیری قطعی openGym. بحرانی = می‌تواند به تضییع حقوق دارایی، افشای داده سلامت، یا از دست رفتن داده منجر شود؛ بالا = نیازمند تغییر معماری یا جریان مهم؛ متوسط = اثبات کیفیت تجربه/سازگاری لازم؛ پایین = عمدتاً مستنداتی/ترجیحی. بدیهی نیست که همه ریسک‌ها در openGym محقق شده‌اند.

| حوزه | سطح ریسک | پوشش شواهد مستقل | اثبات نشده / تست پذیرش بعدی |
|---|---|---|---|
| لایسنس AGPLv3 و استثنای فروشگاه | بحرانی | README، LICENSE در tree، NOTICE.md: استثنای انتشار App/Play مخصوص صاحب اثر؛ سایر کد AGPL | بررسی حقوقی سازگاری با مدل تجاری، انتشار corresponding source و مجوزهای برند/دارایی به‌صورت مستقل. هیچ مجوز دیگری از روی وجود فایل نتیجه‌گیری نشده. |
| تصویر و انیمیشن تمرین | بحرانی | NOTICE.md و catalogue/media/NOTICE.md (محدودیت Gym visual)، شمارش Git tree و حجم | هیچ دانلود/پخش مجدد برای ممیزی مستقل، هیچ hotlink/extraction یا استفاده در AI. احراز مجوز مستقل برای FitAtlas؛ حتی fork غیرتجاری شرایط خاص دارد. |
| MuscleMap و ExerciseDB text | بالا | NOTICE.md: MIT geometry و ۱۳۲۴ متن اولیه؛ متن‌ها/ترجمه‌های بقیه AGPL | حسابرسی منشأ per asset/version و قرارداد attribution، مخلوط نکردن مجوزها؛ صحت ترسیم و تناسب جنسیت/شکل بدن بررسی جدا. |
| احراز هویت و tenant isolation | بحرانی | SECURITY.md، OpenAPI، server.js، auth/passkeys/OIDC و media/token modules در درخت | تست حداقل دو tenant، unauthenticated/read/write/revoked، object/file access، brute-force، replay، origin/CSRF، session invalidation، SSRF، backup isolation. این سند penetration test نیست. |
| حریم خصوصی health/coach/MCP/share | بحرانی | consent، API scope و trainer docs، Coach/Sister app contracts و OpenAPI | trace واقعی داده ارسالی به provider، revoke/withdraw consent، no accidental sharing، provider retention، redaction، user approval و cross-account isolation. |
| مهاجرت و بازگردانی | بحرانی | types/model.ts، store، architecture، sync semantics و imports/backup docs | replay deterministic، مقایسه داده real user با snapshot قدیمی، tombstone/unknown vs zero، media restore، offline conflicts، بستن حساب/عدم اختلاط داده. |
| مدل تمرین و محاسبه | بالا | types/، workout domain docs، store/route و inventory pure helpers، MCP tool implementation | آزمون golden dataset (assistance، each set، per-side، machine/bands، time/distance/cardio، drop/restpause، warmup، PR/progression، imported activities)؛ رفتار قدیمی FitAtlas باید به روش مستقل سنجیده شود. |
| اطلاعات تغذیه | بالا | docs/dev/SISTER_APPS.md و API adapter، openNutrition summary v1 | roundtrip با openNutrition واقعی، رفتار ناقص/بدون داده؛ عدم برآورد از summary به Food Master, Meal یا Intake Log. openGym را محصول مدیریت تغذیه کامل تلقی نکنید. |
| MCP remote | بالا | ۱۹ ابزار و scopes؛ docs/remote، MCP src/server و read/write definitions | اتصال ChatGPT و سرویس OAuth واقعی، revoke و scope enforcement، repeat writes، stale revision، direct apply و بازبینی انسانی. Compatibility نوشته‌شده معادل تست عملی نیست. |
| health store | بالا | native bridge در tree، mobile/docs integrations | Health Connect و Apple Health با گوشی واقعی و permission‌های granular، رفت و برگشت data و dedup؛ Samsung/Fitbit/Google Health مستقیم یا واسطه‌ای با سخت‌افزار حقیقی سنجیده شود. |
| Watch (Apple/Wear/Garmin/Zepp) | بالا | source native و watch sync protocol docs، paths و flavours | device/OS واقعی، background sync، stale/snapshot/order/rest/ack/crown/LTE-offline، pairing و permissions. چهار ecosystem جدا، نه یک قابلیت عمومی در PWA. |
| AI Coach | بالا | provider/runtime docs، adapters/module inventory/permissions | آزمون credential boundaries، prompts، output guard، user consent، forbidden destructive calls، privacy و هزینه. دسترسی به provider یا training model خود openGym اثبات نشده. |
| Cloudflare Worker / hosting | بالا | worker.js، wrangler config، Node/fs architecture و self-host docs | اجرای کامل backend روی Worker/D1/R2 در این محصول وجود ندارد؛ مهاجرت مستقل fs->D1/R2، auth/WebAuthn، queues، media، outbound, cron و لبه هزینه باید جدا اثبات شود. |
| web demo/landing | متوسط | HTML/CSS/brand source و routes/source lineage خوانده شد | کنترل مستقل زنده مرورگر را این ساب‌ایجنت انجام نداده؛ نتیجه walkthrough اصلی جداگانه با screen/state/time ثبت شود. demo sample ≠ account-backed feature. |
| native UI و accessibility | متوسط | routes، PAGES، icons، architecture، i18n path inventory | دستگاه موبایل، screen reader، tap targets، contrast/keyboard/RTL native/web، motion preference و settings reachability؛ کد test وجود دارد ولی این ساب‌ایجنت اجرا نکرده است. |
| asset pack و performance | متوسط | media size tally، docs/MOBILE، script & build flavour paths | bundle/download واقعی، cold/warm cache، memory on low-end device، offline install/update، photo/video upload cost؛ Git tree blob sum معیار مصرف runtime نیست. |
| محصول و navigation | متوسط | ۲۹ route/۳۱ settings/۱۳ modules، source registry و icon inventory | screen coverage اصلی برای journey، وضعیت empty/loading/error/approval، تمرین واقعی، rtl/fa text and inputs. |
| CI/tests/docs | متوسط | workflows tree، source test file inventory و docs؛ ۷۵/۷۵ blob match | CIهای واقعی snapshot و اجرای تست‌/coverage بومی مستقل انجام نشده؛ وجود فایل test ≠ نتیجه pass. |
| رنگ و طراحی | پایین تا متوسط | brand guide/css/assets، icon source، native path/CSS inventory | verify computed styles و responsive screens واقعی، تم قابل‌دسترس؛ برند openGym نباید بی‌اجازه به FitAtlas منتقل شود. |

### پوشش مستقل انجام‌شده در برابر تست‌های هنوز لازم

| سطح | نتیجه این بازبین |
|---|---|
| GitHub نسخه/درخت | ✅ pin دقیق و ۱۸ subtree، ۲۳۶۳۷ entry (شامل دایرکتوری). root request recursive به دلیل بزرگی یک‌بار خطا داد؛ با breakdown کامل بازیابی شد. |
| خواندن فایل‌های واقعی | ✅ ۷۵ فایل متنی بازیابی و ۷۵ SHA از ۷۵ blob upstream تطبیق شد. این پوشش انتخابی است، نه خواندن تک‌تک ۲۳۶۳۷ entry. |
| شمارش assets/corpus | ✅ ۶۵۵۴ JSON، ۶۵۵۴ MP4 و ۶۵۵۴ WebP؛ فقط metadata. اعتبارسنجی content/schema کل catalog اجرا نشد. |
| Routes/settings/MCP/API/icon inventory | ✅ استخراج ۲۹ route (یک fallback)، ۳۱ PAGES، ۱۳ module، ۱۹ MCP tool، ۱۵۷ OpenAPI path/۱۷۰ operation، ۱۴۱ icon pattern؛ inventory با regex، محدود به declarationهای قابل استخراج. |
| Public website source | ✅ فایل‌های marketing/brand/API/privacy و CSS؛ runtime visual test مستقل انجام نشده. |
| Live website/demo | ⏳ تحت بررسی عامل اصلی؛ این سند نباید شاهد زنده مستقل جا زده شود. |
| عملکرد Android/iOS/Wear/Garmin/Zepp | ⚪ منبع و docs؛ اجرا/نصب/تست دستگاه صورت نگرفته. |
| مبانی امنیت، حریم خصوصی و لایسنس | 🟡 source/contracts/notice inspected؛ نه ممیزی امنیتی عملی، نه مشاوره یا clearance حقوقی. |
| تست code، CI و performance | ⚪ اجرا نشده؛ inventory و منابع طراحی‌شده برای تست شناسایی شده‌اند. |
| Shared multi-user server، cloud data، AI/MCP live | ⚪ هیچ account واقعی ایجاد نشد، هیچ داده محرمانه‌ای خوانده/ارسال نشد، credential و عملیات نوشتن آزمایش نشد. |
| FitAtlas production | ⚪ write/deploy/schema changes ممنوع و انجام نشده؛ مقایسه عامل اصلی با ممیزی قبلی جدا خوانده شود. |

**نتیجه بازبین:** inventory و انتخاب منبع مستقل برای پیدا کردن موارد جامانده معتبر است. تضمین «هیچ چیزی جا نمانده» باید محدود به gateهای مشخص و شواهد خوانده‌شده باشد؛ پوشش تمام رفتارهای runtime و device بدون آزمون واقعی قابل ادعا نیست.


## ۱۰. مسیرهای اصل منابع و کنترل عدم انتقال دارایی ناسازگار

| دارایی/وابستگی | مسیر مرجع upstream | ملاحظه |
|---|---|---|
| کد و license | `LICENSE`، `NOTICE.md`، package.jsonهای `frontend/`، `api/`، `mcp/` | AGPL-3.0-or-later در packageها؛ review دقیق متن و استثناها پیش از استفاده. |
| نام و لوگوی openGym | `website/brand.html` بخش «Using the brand»، `website/brand/kit/`، `website/brand/preview/`، `scripts/brand/` | نام/لوگو خارج از مجوز کد است. استفاده در نوشته، review و معرفی integration مجاز توصیف شده؛ محصول مستقل نباید ادعای حمایت/تأیید openGym داشته باشد یا name/mark را در نام محصول/آیکون/دامنه خود بیاورد. Fork باید brand مستقل داشته باشد. |
| UI icons | `frontend/src/components/Icon.jsx`، `Glyph.jsx`، `frontend/src/lib/glyphs.js`، `frontend/src/lib/app-icon-variants.js` | دست‌ساز کد openGym؛ انتقال کد AGPL و brand rules با یکدیگر فرق دارند. مستندسازی اصل visual system بلامانع است، انتقال لوگو و فایل branded دارایی دیگری است. |
| MuscleMap | `NOTICE.md` بخش Body diagram geometry، `frontend/src/lib/body-paths.js`، `body-geometry.js`، `components/BodyMap.jsx` | MIT از MuscleMap by Melih Colpan؛ نسبت داده و code/visual assembly را جدا کنید. |
| Gym visual | `NOTICE.md` بخش Exercise media، `catalogue/media/NOTICE.md`، `catalogue/media/clip/`، `catalogue/media/still/` و `scripts/media/`، `scripts/catalogue/stage-media.mjs` | فقط metadata در manifest؛ عدم کپی، hotlink، train، prompt یا تولید بر مبنای رسانه. مجوز تجاری مستقل لازم برای محصول مستقل. |
| Catalogue text | `catalogue/README.md`، `catalogue/exercises/<id>.json` و `catalogue/i18n/<lang>.json`، `NOTICE.md` | منشأ MIT فقط entry دارای textSource=exercisedb اولیه، باقی AGPL؛ نسخه و مجوز per source. |
| QR/Barcode | `NOTICE.md`، `frontend/package.json` و lockfile، `lib/qr.js`، `lib/barcode.js`، `lib/scan.js` | lean-qr MIT؛ jsQR و Capacitor MLKit Apache 2 در NOTICE. **ناهمخوانی نسخه**: NOTICE اشاره به MLKit 7.x دارد، ولی package.json واقعی snapshot Capacitor ^8.5.3 و MLKit ^8.2.1 را نشان می‌دهد؛ lockfile و license نسخه واقعی مرجع بررسی باشد. |
| Garmin SDK | `NOTICE.md` بخش Garmin، `frontend/garmin/`، platform-specific `frontend/android/app/src/ciq/`، iOS GarminLink، `scripts/android/check-fdroid.sh` | proprietary SDK جدا و مدخل additional permission برای link closed libraries؛ F-Droid build فاقد SDK. |
| Web app / store media | `frontend/public/`، `frontend/resources/`، `assets/screenshots/`، `assets/readme/`، `fastlane/metadata/android/`، `website/` | آیکون، عکس محصول و اسکرین‌شات دارای brand و احتمالاً motion stills هستند؛ مستندسازی مسیر/متادیتا، نه انتقال بی‌قید. |
| Version declarations | `frontend/package.json`, `api/package.json`, `mcp/package.json`, `mcp/src/server.js` | frontend و api 1.4.7؛ package MCP 0.1.0 ولی server VERSION=0.2.0. در اسناد به‌صورت اختلاف declaration ثبت شوند، نه تصحیح فرضی. |

Manifest مستقل: `full-tree-manifest.tsv` (۲۳۶۳۷ سطر داده، شامل ۲۳۱۰۹ blob و ۵۲۸ tree): path/type/mode/SHA/bytes. SHA تطبیق سورسهای خوانده‌شده: `source-sha-verification.tsv`، ۷۵/۷۵ match. فایل‌های نقل شده از مسیر عمومی repo برای مرور هستند؛ **هیچ سورس خام یا دارایی رسانه‌ای نباید به branch مستندات FitAtlas منتقل شود.**


## ۱۱. نتیجه بازبینی مستقل اسناد نوشته‌شده (Revision review)

این بازبین پس از بررسی مستقل upstream، متن README و اسناد 01–06 عامل اصلی را نیز با رجیستر بالا تطبیق داد. این جدول verdict **کیفیت پوشش مستندات** است، نه ادعای پاس شدن آزمون محصول. «Covered» یعنی حوزه اصلی، روابط و محدودیت‌ها با مرجع مشخص پوشش دارد؛ «Partial» یعنی سطح مفید برای طراحی وجود دارد اما ریز همه رفتارها/شرایط اثبات نشده؛ «Untested» یعنی اجرای end-to-end یا device نشده است. ضمیمه‌های 07/09/10/11 در زمان این بازبینی عامل اصلی هنوز در حال تولید بودند؛ محتوای نهایی آن‌ها در این verdict مستقل تأیید نشده و نباید به‌عنوان دوباره‌خوانی همه فایل‌ها تلقی شود.

| سند / بخش | Verdict | پوشش و موارد باقیمانده |
|---|---|---|
| README — منشأ و دامنه | Covered | commit ثابت، ۲۳۶۳۷ inventory و ۱۱۶۰ فایل دریافت‌شده عامل اصلی در برابر ۷۵ فایل بازبین مستقل، تمایز LIVE/CODE/DOC/UNTESTED و baseline چهار محصول روشن. تعداد فایل=پوشش سورس، نه تعداد آزمون پاس. |
| 01 §1 — Landing / public site | Covered در سطح معماری اطلاعات؛ Partial جزئیات | مسیر سایت، معرفی، مزیت‌ها، تصویر نمایشی، دانلود، لینک‌های جدا، دمو؛ source صفحه‌ها/برند خوانده شد. بازبینی مستقل مرورگر انجام نشد؛ لینک‌های locale/popup/download و تمام حالت‌های خطا/موبایل سایت آزموده نشده‌اند. |
| 01 §2–4 — Navigation / main journey | Covered در سطح حوزه‌ها | ۲۹ route و ۳۱ صفحه settings در 08؛ جمع اصلی صفحـه‌ها، برنامه، session، stats، history، auth، Coach، trainer، community، watch. پس از بازبینی، تمایز /checkin membership QR/barcode و DailyCheckin sheet؛ /muscles explorer و Stats MusclesCard اصلاح شد. LIVE یک تیک set در دمو + rest؛ finish/persist/export مشاهده نشد. |
| 01 §4–5 — Settings / modules / accessible behavior | Partial | تنظیمات مستقل searchable و ۱۳ module، gated visibility، presets و مسیرها مستند‌اند؛ 31 PAGES و نمونه عنوان search index فهرست شدند ولی همه مقادیر default، گزینه‌ها، visibility predicates و error/keyboard state تک‌تک تنظیمات در همه OSها به‌طور اجرایی verify نشده‌اند. |
| 02 §1–5 — Design/material/icon/Responsive | Covered app tokens، Partial brand/interaction exhaustiveness | توکن‌های light/dark، accent، typography/radius/material، ۱۴۱ icon key، motion و breakpoint واقعی و ریسک UI بیان شده. منشأ brand guide مستقل و asset counts روشن. هنوز تحلیل computed styles/نسبت contrast واقعی هر component، keyframe و screenshot در تمام breakpointهای mobile RTL و همه platform themes کامل نیست؛ برند را عیناً منتقل نکنید. |
| 02 §6 — asset/license | Covered در سطح source notice، Untested حقوقی | AGPL/store exception/MIT/Gym visual/proprietary Garmin/brand separate؛ ناسازگاری نسخه MLKit اصلاح شد. ۶۵۵۴ MP4/WebP/JSON از Git metadata، هیچ playability/content validation همه assetها انجام نشد. هیچ asset مجوزدار برای استفاده در AI/اپ دیگر استخراج نشده. مجوز بازاستفاده یا clearance حقوقی ادعا نشده. |
| 03 §1–3 — Architecture/data relationships/sync | Covered بخش بنیادین، Partial همه کلیدهای مدل | document JSON/semantic keys نه FKs SQL، ارتباط plan/actual/entry/set و state، revision+409+stamps/tombstones و storage/media. فعالیت‌های non-gym به‌صورت S.activities جدا اضافه شد؛ typeها optional و backward compatible. لیست جامع field، همه defaults/migrations و replay/restore روی چند device اجرا نشده. |
| 03 §4–6 — API/catalog/scalability | Covered inventory، Partial contract runtime | ۱۵۷ path/۱۷۰ method spec مستقل؛ catalog counts و source/ID و media قابل تفکیک؛ cloud migration مستقیم مناسب نیست. OpenAPI خام دارای scalar URL بدون quote در خط 772 (schema مثال URL OIDC) است؛ parser سخت‌گیر در منبع به خطا می‌رسد. برای استخراج structured inventory عامل اصلی فقط در حافظه URL را quote کرد؛ upstream تغییر نکرد. وجود spec ≠ تست همه route/authorization. |
| 04 §1–3 — runtime training/progression | Covered مفهومی و منطق مهم | set shape، برنامه و actual، ۱۲ policy و deload، weights، side/assistance، equipment، rest و correction منطق‌مند ثبت شد. تمام ترکیب‌های rule/equipment/target با داده golden یا جلسات live کامل اجرا نشدند. |
| 04 §4–5 — metrics/muscles/measurement | Covered مهم‌ترین مدل‌ها، Untested physiologic claims | ۲۱ region canonical، PR/1RM/RIR/volume و fatigue proxies؛ اصلاح مدل strength (recency-only، ۱۴ روز plateau سپس ۲۸ روز half-life/floor 0.5)، cap effective rep، fallback 75kg فقط تخمین RIR bodyweight، gain شامل جلسه جاری و فعالیت ورزشی جدا. هیچ عضله فعال واقعی، پزشکی/EMG، تحلیل دقت یا توصیه فردی از این محاسبات اثبات نمی‌شود. |
| 05 §1 — Android/iOS/watch/PWA | Partial source-only / Untested devices | flavourها و capabilityهای bridge، Apple/Wear/Garmin/Zepp جدا، Zepp نیاز قطعی server relay، NFC tags جدا از membership code. ماتریس همه view/state هر ساعت و گوشی واقعی، OS permission و reconnect هنوز آزموده نشده. |
| 05 §2 — Health/import/export/sister apps | Covered سطح integration، Partial فرمت/round-trip | health-store bidirectional/permissions، Hevy/import preview، WebDAV/CSV/PDF/ZIP/ICS، read-only openNutrition و عدم دسترسی کامل غذا، نبود لینک server-side trainer nutrition، openRunning planned. Google Health/Samsung direct API، تأیید همه source record IDs، import فایل‌های واقعی و جلوگیری از duplicate با داده واقعی آزموده نشده. |
| 05 §3 — MCP | Covered tool set/permissions، Untested live | ۱۹ read/write ابزار (۱۳/۶)، scoped token و OAuth، dry-run/update expected revision، delete confirm+revision، bodyweight 15% confirmation، duplicate/rate/CAS و default inferred start در log؛ unsupported supersets. نه تأیید اجباری تصویری FitAtlas، نه اتصال ChatGPT واقعی؛ محدودیت مهم برای انتقال. |
| 05 §4–5 — AI/identity/permissions | Covered architecture، Partial behavior/security | Coach و MCP جدا، provider/runtime/consent، account/passkey/password/OIDC/role/pair، trainer/community/admin از هم متمایز، privacy scope و no raw health data. جزئیات تمام permission edge cases، credential egress، revoked token، latency/provider bills، cohort opt-in/anonymous median thresholds و نفوذ واقعی نیاز به مطالعه/تست بیشتر دارند؛ security certification نیست. |
| 05 §6 — Deployment/cost | Covered topology، Partial quantified economics | self-host Node/nginx JSON و Cloudflare static failover، تضاد Worker+D1/R2، storage/identity/offline migration. هزینه واقعی و quota جاری، SLA، concurrency، sized storage و API/AI billing با workload واقعی هنوز محاسبه/verify نشده‌اند. |
| 06 — Four-way comparison / reuse priorities | Covered | ماتریس ۴طرفه و تصمیم Reuse/Adapt/Rebuild/Skip، P0–P3، حفظ Nutrition legacy مستقل از OpenGym، حفظ requirement تایید تصویر/تکنیک/تاریخ، طراحی برند جدا، health data governance، roadmap و پذیرش. فقط مرور اسناد گذشته برای سه محصول دیگر؛ وضعیت خصوصی داده/مهاجرت و deployment تازه بررسی نشده. |

**نتیجه مستقل:** اسناد 01–06 پس از اصلاحات بالا در سطح ممیزی جامع محصول و نقشه معماری برای تصمیم‌گیری FitAtlas قابل استفاده‌اند. بخش‌های بسیار مهمی که در یک مرور ساده‌ UI جا می‌افتادند در اسناد وجود دارند، از جمله modules، الگوریتم‌های progression و fatigue، سرویس AI مستقل، MCP scope و direct writes، trainer vs community، watch relay، health import، برند و مرز مجوزها. با این حال «همه رفتارها کاملاً تأیید شد» درست نیست. سطح کامل‌تر موردنیاز برای اجرای آینده شامل اثبات ریز همه تنظیمات/شرایط، journeyهای ناموفق/خالی، test matrix چند tenant و native، اجرا و پوشش CI، performance/mobile/reference screenshots، کنترل حقوقی/هزینه و reconciliation داده است. از این ممیزی فقط برای تدوین requirements و تصمیم‌های قابل ردیابی استفاده شود، نه مجوز rollback یا release خودکار.


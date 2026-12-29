# ممیزی تکمیلی OpenGym — ثبت تعاملی تنظیمات

**مرجع ثابت:** `DuarteSantos8/openGym@1160bc003c7f568482331a089dcba18e6a472036`؛ خواندن کد محلی استخراج‌شده از همین commit. مسیرهای زیر نسبت به `frontend/src/` هستند مگر خلاف آن ذکر شود. این سند طراحی یا دستور بازسازی عینی رابط نیست؛ استخراج رفتار برای تعریف مشخصات محصول مستقل است. شماره صفحات از registry واقعی می‌آید، نه تعداد نمونه‌های بصری. هیچ تنظیم یا رفتار اپ زنده تغییر داده نشده.

## ۱. مدل اطلاعات و تجربه ناوبری تنظیمات

* `views/settings-pages.js:18–65` شامل **۳۱ شناسه صفحه**؛ `SettingsRoute` در `views/Settings.jsx:146–159` route و parent آن را از نظر capability چک می‌کند، صفحه نامعتبر/ممنوع را به root می‌برد و coach را به `/coach/setup` هدایت می‌کند. root صفحه مستقل است نه modal. چهار گروه: Training (Workout, Timer alerts, Plan & schedule, Reminders)، Set once (Units & language, Equipment, Look & Home, Modules)، Connections (Watches، Zepp در web، Integrations، Coach)، housekeeping (Data، About). Account card بالای root. ارزش فعلی کنار چند ردیف از state استخراج می‌شود؛ nested pages back و parent fallback دارند.
* `SEARCH` در همان فایل خطوط ۱۵۰–۳۹۷، index دستی تنظیمات: title، icon/tint، keywords، options قابل جستجو در زبان کاربر و انگلیسی، condition و module gate و گاهی target جایگزین (`via`). Search اصطلاحات را normalize می‌کند و به صفحه و ردیف واقعی scroll/highlight می‌رساند؛ native unavailable و feature off پنهان‌اند. این فهرست خودش تضمین وجود همه تعاملات در nested sheet یا runtime نیست.
* `store/useStore.js:95–296` پیش‌فرض‌های profile (`DEF`) را با persisted state جمع می‌کند. `freshState()` برای کاربر تازه با legacy default فرق دارد: پیش‌فرض weigh-in before workout خاموش؛ animation کوچک؛ accent برند جدید، نه lime قدیمی. فیلدهایی که در DEF نیستند ممکن است implicit default و migration داشته باشند؛ به همین دلیل «کلید absent» معادل false نیست. اغلب کنترل‌ها `update(s => ...)` روی profile قابل sync؛ native permissions، locale calendar OS، backup directory، geofencing، watch local prefs، provider credential، server account/token، push subscription را نباید یک preference مشترک فرض کرد.
* معماری settings به سه سطح تفکیک می‌شود: انتخاب یا toggle در row؛ Sheet برای picker/توضیح/ویرایش چندفیلدی/confirm؛ nested page برای موضوع مفصل. صفحات همگی از primitiveهای Row/Section/Switch/Segmented/SelectRow/Button استفاده می‌کنند؛ رنگ آیکون و title سازمان‌یافته‌اند؛ quantity و state UI محلی مستقل از داده تمرین.

## ۲. فهرست ۳۱ صفحه و register کنترل‌ها

در جدول/بخش‌ها، «پیش‌فرض» پیش‌فرض کد است نه مقدار یک حساب واقعی. هر gate در این commit است؛ server config و platform در زمان اجرا ممکن است availability را عوض کند. بخش ۵، register استخراج‌شده با نام کنترل، binding و ref خط را نیز می‌دهد.

### 1. Modules — `views/Modules.jsx:66–118` و `lib/modules.js:1–135`
* سه preset: Just training = effort/plates/watch؛ Training and body = همان + strength/body/health؛ Everything = تمام IDها. Start from با گزینه Custom نتیجۀ وضعیت فعلی (نه preset مستقل برای reset)؛ هر module row icon، شرح، switch. Community row فقط وقتی server library دارد. Offline coach/integrations/community اصلا در build موجود نیستند.
* `S.modules` map boolean؛ کلیدهای absent پیش‌فرض روشن (حتی unknown module)؛ استثنا checkin تا وقتی تصمیم explicit نگرفته `S.checkIn !== false`. preset تمام کلیدها را explicit می‌کند؛ preset matching برای unavailableها آن‌ها را نادیده می‌گیرد. تغییر per-key sync می‌شود. UI هنگام خاموش کردن module متصل درباره آثار connection هشدار می‌دهد؛ خاموش یعنی hide/pause نه erase. بخش ۳ تفصیلی.
### 2. Workout — `views/Settings.jsx:540–786`
| Control | State / default | Option / رفتار |
|---|---|---|
| Automatic warm-ups | warmupAuto=off | off/compounds/all؛ module plates؛ work weight و inventory، override هر exercise |
| Rest timer | restSec=90s | duration sheet و 0 یعنی off؛ REST_MAX |
| Rest-pause rest | restPauseSec=15s | 5–300s؛ برای burst عادی، cfg planned override |
| Rest between warm-ups | warmupRestSec absent | like work sets / no timer=0 / pick time seed 30؛ آخر warm-up rest کامل work |
| Rest before next exercise | nextRestSec absent | like work sets / no timer / pick time seed 120 |
| Effort per set | effort=null، fallback showRir | off/RIR/RPE؛ پاک‌کردن legacy showRir؛ help sheet؛ module effort |
| Rate warm-ups too | warmupEffortOn(S) | فقط effort ≠ none |
| Shown under each exercise | logRef=last | last/best؛ مقایسه با last set یا PR |
| Compare sets with last time | setTrend ≠ false | ↑ = ↓ در workout/history |
| Record trophies | liveRecords ≠ false | PR feedback؛ History |
| Cheer on a record | recordSound ≠ false | فقط trophies on؛ صدا به S.sound وابسته |
| How close to a record | recordHints ≠ false | درصد e1RM و reps لازم |
| New exercises start with | new defaults sheet | sets/reps و نوع exercise، نه تغییر روتین قبلی |
| Your warm-up ramp | warmupRamp | plates module؛ custom ramp sheet |
| Layout | workoutView=cards در DEF | cards/list/compact/focus؛ session override مستقل |
| Collapse completed | collapseCompleted=false | list/compact؛ پاک کردن override active هنگام تغییر |
| Skip completed | skipCompleted === true، پیش‌فرض off | cards/focus؛ وقتی off کلید حذف |
| Next exercise after rest | autoNextExercise ≠ false | cards/focus؛ بعد rest set آخر |
| Start button | startPick=today (absent) | today's plan/ask؛ long-press همیشه picker |
| Preview before starting | previewStart=false | پیش‌نمایش exercise/load سپس start |
| Weigh-in before workouts | weighIn true legacy؛ fresh false | Body module؛ quick weigh-in flow |
| Daily check-in | dailyForm unset تا سؤال اولیه | health، explicit true/false؛ خواب/energy/soreness/stress، پیشنهاد سبک‌تر |
| Ask on watch | dailyFormWatch ≠ false | health mobile و dailyForm true |
| Keep screen awake | keepAwake=true | فقط wake support؛ unsupported disabled |
| Screen orientation | local native orientation | auto/portrait/landscape؛ فقط اپ خود، نه تنظیم OS |
| Exercise animations | gifSize=full DEF؛ fresh mini | full/mini/off |
| Live widget + Fine-tuning | navigation | nested pages live/advanced |
### 3. Timer alerts — `Settings.jsx:868–938`, `:1640–1719`
sound=true (هنگام روشن unlock audio)؛ Sound picker وقتی sound on: built-in sounds، import/select custom/community، preview؛ `soundOnSilent=false` iPhone؛ vibrate implicit on در دستگاه capable، disabled و توضیح در unsupported؛ `vibrateOnSilent=false` gate iOS؛ `timerFlash=false`؛ Android `restLightScreen !== false` برای light screen at rest end؛ spoken cues `spokenCues===true` پیش‌فرض off، speech capability gate؛ هنگام فعال نمونه می‌خواند و Voice nested page. Rest-kind sounds sheet تنظیم cue مجزا برای انواع پایان timer، تنظیم صدا را فقط یک global notification فرض نکنید.
### 4. Reminders — `Settings.jsx:940–949,1742–1900`; `components/ReminderSounds.jsx`
Page user یا mobile. Native: OS permissions request/retry؛ web: server Web Push capability و subscription status، نه صرفاً boolean profile. push on/off، test notification؛ workout day reminder `reminder.on=false,time=08:00,tz=null,nudge=false,tone=friendly`؛ زمان با localTZ ثبت؛ nudge فقط reminder enabled، tone friendly/guilt/drill. Wrapped notify و body weight in yearly recap مستقل (module motivation/body؛ هر دو default true). Gym reminder لینک mobile capability؛ Android reminder notification sounds (OS channels) مستقل.
### 5. Plan & schedule — `Settings.jsx:951–982,232–257`; `lib/rotation.js`, `lib/queue.js`
How you train fixed week یا rotation (scheduleMode null، derived from live queue که اولویت دارد)؛ external queue کنترل تغییر mode را read-only می‌کند؛ programme می‌تواند schedule را مدیریت کند (تعاملات programme خارج از همین selector)؛ rotation بدون queue لینک ساخت loop؛ weekly target off/1..7 فقط internal rotation، `weekTarget` null وقتی off؛ weekStart=getDay index 1 (Monday) یا Sunday(0)/Saturday(6)؛ Weekly sets per muscle sheet ranges، Home/Stats bar targets؛ Load starter plan picker، confirm و plan mutation. Separate reusable rotation، live queue و programme saved state؛ نباید به یک weekly routine table فروکاسته شود.
### 6. Units & language — `Settings.jsx:985–1096`
Language list `languageOptions()`، lang=en DEF، تغییر `langAuto=false`؛ non-English toggles `enParens[baseLang]??true` و `enOnly[baseLang]===true`؛ weight kg default یا lb؛ switchUnit asks: convert all persisted numbers OR keep numeric values and change label (confirm picker, no change on dismiss)، wdec 1/2 (0.5 / 0.25 display style)، per-unit profile weight step `wstep[kg|lb]` automatic=0 یا STEPS، Apply to all فقط override وجود دارد (confirm پاک‌کردن exercise-specific steps)؛ cardio speed `speedUnit` null (همراه unit) km/h یا mph، stored km/h؛ e1RM formula: Epley, Brzycki, Lombardi, O'Conner, Mayhew, Wathan, Lander, weighted blend؛ `volumeWarmups=false` (records ignore)، `volumeBodyweight=false` (nearest weigh-in + carried load، records logged load)؛ About you for strength (module gate، sheet)، daily weigh-in `bwDaily` first/avg/last، change calls settleAll recalculating daily display from entries. Measurement cm/in مستقل از weight unit در body data. Default helpers appendix.
### 7. Equipment — `Settings.jsx:2012–2118`; `lib/gym-inventory.js`, `lib/equipment.js`, `lib/plates.js`, `lib/dumbbells.js`, `lib/bar.js`, `lib/bands.js`
Active gym picker فقط profiles؛ switchGym swaps per-gym inventory into top-level copy؛ equipment profile create/edit/delete name/list; confirm delete، if active choose next. `equipProfiles=[];activeEquipId=null;equipFilterOn=false`. Plates per-unit pair inventory (absent standard; own none explicit); Dumbbells per-unit individual weights (any if absent, none explicitly hides DB lifts); bar weights per bar type; resistance band name/color/strength inventory؛ Bench adjustable/flat/none، if filtering update active profile else `S.bench`؛ Filter by equipment flags unavailable exercise in plans and filters Library + picker؛ each gym stores own machine stack; weights on stored workouts unchanged on switching. Sheet control evidence below.
### 8. Look & Home — `Settings.jsx:1099–1223,1933–2006`
Theme dark/light/system (DEF dark)، Accent color swatches and custom palette / reset (brand new, DEF lime legacy)، icon style openGym custom or Emoji (absent openGym)، streak recovery and sport opt-in `recoveryStreak/activityStreak`; body diagram male/female `body`; exercise drawings `exFigure` independent figure, workouts unchanged; season theme nested page; App icon variants native capability; NFC sticker (device support/checkin module) action start workout or show code; voice shortcuts (platform native); Home/Stats Customize layout sheet reorder/show-hide; `showWeightCard!==false` body module; `recoveryHint!==false` health incl setter effects; `recap!==false` motivation, turning on clears recapSeen; `homeMuscleSets===true` default off; `monthlyChallenges!==false` on clears challengesHidden; `connStatus!==false` !demo, on also enables connLocal, off banner hides but sync warning dot remains.
### 9. AI Coach — `views/CoachSetup.jsx:55–408`
Phone/non-offline/coach module; web coach server admin managed, separate view. Three entry paths assistant account (instructions, MCP rather than direct use of subscription), self-host server (discover/find local host), own API key (provider/model selection, URL/key where applicable, OpenRouter auth/code vs manual, prepare/test then save); local per-device provider config, test requests and permissions, price/token limit controls; Turn off on this phone. Refer to actual provider metadata and exact source controls in appendix; model API availability and costs untested.
### 10. Watches — `Settings.jsx:597–599`
Aggregator, only mobile & at least one watch available, watch module on. No independent preference. Child list filtered using pageVisible. Zepp has root on web signed-in; watch submenu on mobile.
### 11. Apple Watch — `views/WatchSettings.jsx:27–145`, `lib/watch-settings.js`
iOS only; status available/paired/installed; send workouts enabled true; autoShow true; Apple Health shortcut; `show.clip,hr,last,kcal,next,zones` defaults true; rest ring vs alternatives; crown reps as default in preference schema (not necessarily a visible control); restHaptics=true. Watch-specific settings and on-device bridge; gate health features / watch presence. Does not delete sessions when switched off.
### 12. Integrations — `views/Integrations.jsx:116–569`
Directory and capability-derived status cards, server retry/load, health connection setup/open/disconnect (keep/remove), Works with third-party devices via Health store, import file (.csv/.xml), scoped API tokens and assistant setup, WebDAV sheet؛ Calendar feed private ICS link (generate, include finished workouts, copy, webcal, renew/revoke)، openNutrition summary connector؛ CSV export card؛ sister openRunning فقط اعلان roadmap. Server webhook list/add/edit: label URL, event toggles, secret one-time copy, send test, pause, last success/error, delivery log, delete/rotate according to detail actions; Strava OAuth/setup, strength upload opt-in, pause, last upload/error/disconnect. Integration module gate affects server connections, not whole directory nor health child. Exact callback/API references extracted below. Fits provider-specific state and server capability; never infer direct Samsung/Garmin cloud integration from "Works with" label.
### 13. Wear OS — `views/WearSettings.jsx:33–103`
Android native !demo, module watch. Build/channel/install status, unsupported F-Droid info, linked devices, Get Wear OS app; enabled/autoShow/show fields/rest style/haptics from WATCH_DEFAULTS; page for no-support build remains explanatory not functional.
### 14. Garmin — `views/GarminSettings.jsx:33–77`
mobile !demo, bridge availability varies build. Enabled/autoShow same common watch prefs; list connected/disconnected devices; device picker or refresh depending SDK status; Get Garmin app. A supported real device is not verified.
### 15. Zepp OS — `views/ZeppSettings.jsx:22–112`
mobile or signed-in non-demo and non-offline; actual relay requires server. If local device only, explain Connect to my server; Store install link; Pair a watch obtains temporary code; server address/code copy; existing linked watch list + unpair. Not equivalent to Bluetooth pairing directly from web; LAN path may need reachable server.
### 16. Data & backup — `Settings.jsx:1275–1322,2200+`; `components/WebDavBackup.jsx`
JSON without photos/video; ZIP with media only if exists; PDF report picker; CSV export sheets; WebDAV non-demo/non-offline; daily option while open on this device, manage/test backup/restore list, credentials and paths; auto-backup native `autoBackup=false` keep 14, Android backup folder system picker if enabled; health shortcuts (mobile/module gate); import JSON/ZIP validated, from other apps supported CSV/XML registry, Hevy Pro API import online, photos/video queue row; delete workouts only retains other data, reset everything confirmation and media cleanup after sync; reset is destructive not passkey sign-out. Media sweep server after push succeeds; local retain stashed other-user media. Import/password/backup security boundaries documented in source evidence, not operational restore exercised.
### 17. About & updates — `Settings.jsx:1323–1390`
Version/build/APK quality/offline status; native self-update where enabled, browser install/download link; manual check update, What's new, issue/report link, network log native, Wear OS unsupported warning; tour again and individual walkthroughs (blocked while active workout); rate in relevant store; support links dependent distribution; share app. Static app/version links and current build not assumed same as hosted demo.
### 18. Network log — `views/NetworkLog.jsx:33–75`, `lib/net-log.js`
Mobile only. Read-only current runtime request count, hosts, recent method/host/path, status, purpose; no data feed into aggregate admin analytics implied. Menu summary/network page; inspected instrumentation scope not a comprehensive packet capture. Request path/privacy verification and externally sent data not runtime measured.
### 19. Account — `Settings.jsx:1391–1484,2144–2207`
Multiple distinct states: signed-in mobile (profile, passkeys, ID, community/admin/trainer gates, Disconnect); local mobile (local-only note, connect self-host if online); demo (reset demo data confirmation, self-host link); signed-in web (passkeys, account ID, pair app QR, Sign out, Sign out everywhere); signed-out web (Create passkey, passkey sign-in, password signup/login if server enabled, device link code; unsupported passkeys fallback password). Account ID copy, manage passkeys, registration input error handling; admin link only user.admin, trainer link server enabled/account and dashboard role checks. No inference that admin may read all logs indiscriminately.
### 20. Fine-tuning — `Settings.jsx:788–865`
Default progression `progDefault=linear` choices ROUTINE_POLICIES; planned sessions from plan vs last (`startFrom=plan`), last time routine vs any (`lastFrom=routine`); overtime timed set `timedSetOvertime=false` up to 15 extra min log actual; auto holds `autoHolds===true` 3–2–1 after rest; `wc` per-key display controls: steppers, setShortcuts, swipeSets, exerciseChips, muscleMap, pairButtons, exerciseButtons. Off hides persistent buttons, equivalent ⋯ / set-number menu available; swipe copy/remove affects set/routine/loop. Defaults extracted in appendix.
### 21. Live widget — `components/LiveWidgetSettings.jsx:263–400`, `lib/live-glance.js`
Preview surface switching (native iOS lock screen/island, Android notification, in-app card; web preview), sample rest/active/hold modes; master local toggle native status + old OS warning; try-it sample actual device/stop; look and details/button presets, see exact Opt keys below; in-workout card `G.card`; customize by type; not showing help includes permission/open Settings, locked-device permission, island only outside app, iOS 8h limit/swipe behavior. Reset defaults. Widget options are profile choices, platform limitations can remove buttons/fields.
### 22. Per exercise type — `LiveWidgetSettings.jsx:435–497`
Choose type strength/bands/holds/cardio/carries; each own setup on/off (otherwise use default); per-kind details and buttons toggles, explanation why field unavailable, priority constraints; sample preview; dynamic controls from constants not duplicated fixed rows. Validation/normalization in live-glance.js; source-derived register below includes exact key vocabulary.
### 23. Voice — `components/VoiceSettings.jsx:58–263`, `lib/spoken-cues.js`, `lib/voice-styles.js`, `lib/voice-clips.js`
Voice picker native/browser voice list plus default; rate/pitch sliders, try sample; styles plain/calm/drill/hype/deadpan/own; moments restStart, tenLeft, restOver, lastSet, record. Each moment preview/edit own text lines, add/delete, recordings or audio-file upload (MP3/M4A/WAV/AAC/OGG) with 10-second max per clip, limits and normalization; custom clips override style moment line; permission/error status and unsupported microphone. User consent explicit in import guidance. Voice config and local media pipeline separate from rest sound picker.
### 24. API tokens — `views/ApiTokens.jsx:22–130`, `docs/API_TOKENS.md`
Server feature enabled, signed in non-demo non-offline, integrations module. Shows MCP endpoint copy, setup steps for Claude/ChatGPT/Gemini; existing token hint timestamps/expiry/last used/scope, revoke one/all with confirmation; create named token with independent category scopes and expiry default server config, one-time value copy; no full saved secret displayed thereafter. Token creation and revoke API, server cap; actual scope and duration constants in source appendix. Distinguish app sign-in credentials and personal scoped external automation tokens.
### 25. Trainer & gym — `views/MyTrainer.jsx:28–287`, `docs/TRAINERS.md`
Server TRAINERS on, user signed in, !demo/offline. Enter/check code, trainer consent and gym join separate flows; choose scope levels (capped by server relation), preview what trainer sees, disconnect, member gyms; Inbox accept/reject plans and ongoing connections; undo accepted changes, access trail last 30, Download sharing record. Consent per category, change request/preview; account trainer dashboard separate route with role gates. Not inferred as friend/general read-only share (different model).
### 26. Gym reminder — `views/GymReminder.jsx:71–180`, `lib/gym-reminder.js`
Native per-device only; default config on=false, gyms=[], window=null; toggle background location and permissions; add/edit up to cap; custom allowed hours when enabled default 06:00–22:00; permissions state + settings, quick arrival check where supported; module gate is capability ctx.gymReminder (not same as checkin QR module). Keep location local unless gym search service uses query; actual background behavior untested.
### 27. Add a gym — `GymReminder.jsx:182–271`
Search place input (debounced), loading/empty/error/result states, current location choice, manual current-location fallback; selection opens editor holding coordinates; platform location permission failure handling. Source of place data from findPlaces helper; network availability and maps keys matter. No permanent gym until save.
### 28. Your gym — `GymReminder.jsx:273–399`
Editable map position/marker, name <=60, remind here toggle (`off` reverse), equipment profile association picker, radius options, notification text <=120, Save requires position; open external Apple/Google Maps; Remove (with confirm where specified). Gym config separate per-device and equipment profile sync ID links into shared state. Device and permission gates.
### 29. Seasonal themes — `Settings.jsx:1225–1273`, `lib/seasonal.js`
Rendered only seasonal module; per theme Auto/On/Off, Christmas hidden date-window theme Auto/Off (December 1–31 only), Halloween Auto/On/Off (October 1–31 auto), optional season colors opt-in, workout effects implicit on, shake snow if motion supported permission request; calendar with entry progress (24 doors); seasonal icon shortcut to look; state `S.seasonal[id/Colors/Workout/Shake]`, sample date window; disabled module suspends visuals, leaves choices.
### 30. Apple Health — `Settings.jsx:2208–2362`, `lib/health-sync.js,health-read.js,health-caps.ts`
iOS native health module, permissions and separate local `h.on/readHr/readWeight/readBody/readVitals/readSport` flags; opt in finished workouts and weigh-ins (phone writes), separate watch HR per set, imported scale weights favor manual entry, read body fat/lean mass separate from manual measurements, read sleep/resting HR/HRV/steps local only where capabilities, sport calendar imported no sets/volume; Apple Watch age zones Date of Birth permission watch gate; turning off can keep or remove data openGym wrote, not unrelated data; permission withdrawn allow again; open Health settings.
### 31. Health Connect — same source
Android native Health module. Availability status update/install links if required, Android permissions; same write and separate reads; extra body measures where supported (bone mass, water, BMR); manual weigh-in overrides; read imported sports and HR and daily vitals when capability. On/off keep/delete app-written records; platform-specific permissions and native integration distinguish Fitbit/Galaxy Watch indirectly via phone Health Connect. No claimed direct Google Health, Samsung cloud or raw device API.


## ۳. کنترل‌های غیرآشکار و defaults دقیق از helperها

| موضوع | داده/رفتار دقیق | Evidence |
|---|---|---|
| Profile fresh vs legacy | fresh: detectedLang, langAuto=true, weighIn=false, gifSize=mini, streakRuleAsk/layoutAsk=true, accent=brand؛ DEF lang=en, gifSize=full, weighIn=true, accent=lime | store/useStore.js:95–296,346–365; lib/accent.js:27–28 |
| Effort scale | unset fallback showRir→RIR یا none; module off مؤثر none; RIR step=.5, 0–10؛ RPE step=.5, 6–10؛ empty differs from 0؛ typed value فقط upper cap، scale switch historical RIR/RPE را rewrite نمی‌کند؛ warmupEffort default true | lib/history/effort.ts:1–66 |
| Rest | 0..900s؛ rest-pause 5..300s | lib/duration.js; Settings:540–595 |
| WC defaults | steppers=true, exerciseChips=true, muscleMap=true, swipeSets=true; setShortcuts=false, pairButtons=false, exerciseButtons=false؛ overlay پرچم‌های partial روی default | lib/workout-controls.js:6–21 |
| Default progression | off, linear, greyskull, double, steady, triple, undulating, density, ladder؛ time/cardio محدود، wendler/accumulation فقط exercise training-max | lib/progression.ts:33–43,120 |
| Weight step | kg .1/.25/.5/1/1.25/2/2.5/5؛ lb همان +10؛ 0=automatic، absent override null | lib/weight-step.js:11–22 |
| 1RM | epley default; weighted blend option؛ persisted key oneRmFormula | lib/onerm.ts:39–53 |
| Daily weigh-in | first default, avg, last؛ settles stored per-day aggregate from raw entries | lib/weigh-ins.js:44,186 |
| New-ex defaults | Sets range 1–10, reps 1–50, hold 5–600s in steps 5؛ defaults 3×10 and 45s hold (reset button)، timed hold field independent | components/NewExDefaultsSheet.jsx:18–33 |
| Weekly muscle target | dual steppers min/max enforce low≤high؛ reset deletes muscleTargets؛ per-muscle override synced | components/WeeklySets.jsx:30–55 |
| Home & Stats layout | per-card order (drag), card visibility/state (segmented), quick links show/hide, Reset page-only and Done | components/PageLayout.jsx:75–172 |
| About you | optional sex not set/female/male; year of birth 1920..currentYear−10, placeholder year−30 not saved until change, clear; not comprehensive health registration | components/StrengthLevel.jsx:88–112 |
| Inventory sheets | PlateInventorySheet, DumbbellInventorySheet, BarDefaultsSheet, EquipmentProfileSheet nested editors; starter plan chooser | sheets.jsx:364,1334–1471,2399–2463 |
| Watch preferences | local storage gym_watch_v1; status gym_watch_status_v1؛ Garmin seen gym_garmin_link_v1؛ show defaults clip/hr/last/kcal/next/zones=true, rest=ring (option plain)، enabled/autoShow/restHaptics=true; crown=reps schema | lib/watch-settings.js:17–42; views/WatchSettings.jsx:19–45 |
| Gym geofence | gym_reminder_v1 local؛ max20 across iOS/Android؛ radii small75m medium120m large200m؛ custom old radius retained, bounded 50..500m; default legacy100m, new Medium; active stale 12h؛ local window 06–22 | lib/gym-reminder.js:20–45 |
| API token scopes | view/apply for workouts/plans/bodyweight/measurements؛ off/view only notes. default new token workouts/plans view; bodyweight/measurements/notes off. Expiry 7,30,90,365d, 0=until revoke; server default fallback90; name max40, nonempty scope required; secret one-time | lib/api-tokens.js:8–15; views/ApiTokens.jsx:81–129 |
| Trainer scopes | off/view/suggest/apply؛ metrics/photos/notes/nutrition max view؛ workouts/plans/bodyweight/measurements max apply. defaults metrics/workouts/bodyweight=view, plans=suggest, rest off. Lead row/mirror/none separately capped read. Consent and sharing records are server state | lib/sharing-scopes.js:4–41; views/MyTrainer.jsx |
| Voice | 6 styles/5 moments; max 8 lines per moment, line max120 chars; max3 audio clips per moment, 10s each; clip name max40; normalized WAV PCM, one picked; voice selection uses device-installed voice and local preference | lib/voice-styles.js:21–24; voice-clips.js:14–45; components/VoiceSettings.jsx:58–263 |
| Live widget v2 | S.liveWidget normalized; v1 S.liveLayout not discarded for old clients; defaults look=detailed, card=false, show heart/next/effort/record=true, elapsed/picture/calories=false; buttons adjust=false/addRest=true/nextEx=true/pause=false. Per-kind overrides absent default | lib/live-glance.js:18–149 |
| Live per-kind detail keys | lift effort/record/partner/equip/notes; band effort/record/partner/notes; hold partner/equip/notes; cardio partner/notes; carry partner/equip/notes | lib/live-glance.js:49–57 |
| Live per-kind button keys | lift wDown,wUp,rDown,rUp,effort,next,warm,addSet,pause; band rDown,rUp,effort,next,addSet,pause; hold next/addSet/pause; cardio next/pause; carry wDown/wUp/next/addSet/pause. Log always there; available max buttons lock4,island3,android3; priority keeps log and pairs | lib/live-glance.js:57–70 |
| Integrations directory | **۱۲ cards/۶ groups** health & devices: AppleHealth/HC; training: Hevy,Strava,files,CSV; backup: WebDAV,Calendar; automation:webhooks; AI & API: coach,MCP; sister:openNutrition. Card status connected/off/attention/device/server; calendar separate private token | lib/integrations.js:12–109 |
| Webhooks | New default events=workout.finished; others workout.started/workout.pr/weighin.logged؛ name max60 URL max2048; secret one-time; retries failed deliveries, pause, delivery log up to 50 displayed, test | views/Integrations.jsx:368–499; lib/integrations.js:210–227; api/integrations/index.js:237–270 |
| openNutrition | direct sibling summary **not** a full nutrition logger inside openGym؛ local key gym_sister_nutrition_v1, token key gym_sister_nutrition_token, schema opennutrition.summary.v1, refresh freshness30min, keep400days؛ Home/Stats visibility control; link + token management | lib/sister-nutrition.js:28–34,114–138,208–260; components/SisterApps.jsx |
| WebDAV | local gym_webdav_v1 config; webdav.password secret key via storage path; actual daily backup when app open on device; restore via standard import/confirmation | lib/webdav.js:24–25; components/WebDavBackup.jsx:72–202 |
| Orientation | gym_orientation local preference, not shared profile | lib/orientation.js:11–15 |
| Health read/read-write | multiple independent permissions/flags, platform availability; local health vitals not sent anywhere; imported sport calendar not equivalent strength sessions | Settings.jsx:2228–2362; lib/health-read.js, health-sync.js |

## ۴. Module × data × side effects

| Module ID | Visible feature impact | Non-destructive behavior / cross dependency |
|---|---|---|
| effort | per-set column, effort Stats and widget details, warm-up ratings | stored ratings remain; effortOf returns none when off; legacy showRir kept unless user changes |
| plates | plate calculations, automatic warm-ups; ramp sheet | inventory retained; warmupAutoOf returns off; per-exercise settings and plan history remain |
| strength | strength level panels, About you | sex/birthYear and training history retained; core stats remain |
| videos | form video attach/play inside workout and History | media refs retained (disabling module not cleanup); backup/media separate |
| watch | watches/settings/workout bridge/watch surfaces | local prefs unchanged; bridge sees enabled false while module off (watch-sync.ts:1339); paired devices remain; Health + motivation separately gate HR and streak snapshot |
| checkin | membership cards/QR + NFC entry | gymCards persist; legacy checkIn default true. Geofence reminder own device state, not same feature |
| body | weigh-ins, measurement/photo goal, Home card | stored measurements/weights retained; health reading separately controlled |
| health | Apple Health/HC integrations, health reads, daily form/recovery | native permissions retained; health-sync.js:131,378 early return while off; catches up on re-enable; no automatic revoke/delete |
| motivation | streaks, seasonal-independent challenges/recaps/wrapped/badges | old records remain; workout records still part of core |
| coach | coach page/chat/reviews | server cadence skips while S.modules.coach=false; config/chats kept; separate explicit consent and cadence/provider target required (api/coach/cadence.js:48–62) |
| integrations | automation providers, webhook, Strava, calendar, MCP UI, openNutrition | core directory remains; no new events queued during module off (api/integrations/index.js:256–267); *not* webhook backlog replay; new events resume after re-enable; connection persists; tokens/credentials distinct |
| community | shared library and upload/share surfaces where server LIBRARY enabled | no delete of shared records merely by hiding; server capability independent |
| seasonal | seasonal appearance/activity/calendar | stored choices remain, no effects when off. Time windows/availability separate |
| core (not module) | logging, plans, History, exercise library, basic stats | cannot switch off via modules |

Module control does not imply data access revocation. `lib/modules.js:6–20` states Coach/MCP may read existing data whatever module state. Backend and scope authorization therefore must be treated independently from presentation toggle. Unlike a hosted SaaS feature flag, state is per profile and per-key merges; unavailable build capabilities override it but preserve data. `views/Modules.jsx:55–118` confirmation notes when health/watch/webhooks/Coach connected; enabling immediate. Exact backend source for integration pause blocks **event creation** while disabled; general comment «sync catch-up» is not true for events never queued. Existing queued deliveries while off require separate runtime/server test; not proven canceled here.

## ۵. Source-grounded interactions index (supplement)
Every row below is extracted from the pinned source, limited to source label, state/read/write expressions, picker choices and handler metadata. Dynamic labels/mapped controls are indicated; table is a reproducible cross-check with the narrative above, not a count of simultaneously visible rows nor a substitute for manual runtime testing. Where a binding is an imported helper, follow the indicated source and section 3; current user state intentionally not read.

### `views/Settings.jsx` — 270 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 540 | Row | Rest timer | value={fmtRest(S.restSec)} accessory="chevron"; onClick={() => durationSheet({ |
| 550 | Row | Rest-pause rest | value={fmtDuration(S.restPauseSec \|\| 15)} accessory="chevron"; onClick={() => durationSheet({ |
| 561 | Row | Rest between warm-ups | value={warmAll === null ? t('Like the work sets') : warmAll > 0 ? fmtRest(warmAll) : t('No timer')}; onClick={() => menuSheet({ |
| 580 | Row | Rest before the next exercise | value={nextAll === null ? t('Like the work sets') : nextAll > 0 ? fmtRest(nextAll) : t('No timer')}; onClick={() => menuSheet({ |
| 597 | Row | dynamic / unlabeled | onClick={() => open(id)} |
| 621 | SelectRow | Automatic warm-ups | value={warmupAutoOf(S)}; onChange={v => update(s => { s.warmupAuto = v })}; options={[; choices: off; choices: compounds; choices: all |
| 638 | Row | Effort per set | gate: {on('effort') &&; onClick={effortHelpSheet}><Icon name="info"; options={[{ value: 'none', label: t('Off') }, { value: 'rir', label: t('RIR') }, { value: 'rpe', label: t('RPE') }]}; choices: none,rir,rpe; value={effortOf(S)}; onChange={v => update(s => { s.effort = v; delete s.showRir })} |
| 640 | Segmented | dynamic / unlabeled | options={[{ value: 'none', label: t('Off') }, { value: 'rir', label: t('RIR') }, { value: 'rpe', label: t('RPE') }]}; choices: none,rir,rpe; value={effortOf(S)}; onChange={v => update(s => { s.effort = v; delete s.showRir })} |
| 645 | Row | Rate warm-ups too | gate: {effortOf(S) !== 'none' &&; checked={warmupEffortOn(S)}; onChange={v => update(s => { s.warmupEffort = v })} |
| 647 | Switch | Rate warm-ups too | checked={warmupEffortOn(S)}; onChange={v => update(s => { s.warmupEffort = v })} |
| 651 | SelectRow | Shown under each exercise | value={S.logRef === 'best' ? 'best' : 'last'}; onChange={v => update(s => { s.logRef = v })}; options={[; choices: last; choices: best |
| 659 | Row | Compare sets with last time | checked={S.setTrend !== false}; onChange={v => update(s => { s.setTrend = v })} |
| 661 | Switch | Compare sets with last time | checked={S.setTrend !== false}; onChange={v => update(s => { s.setTrend = v })} |
| 665 | Row | Record trophies | checked={S.liveRecords !== false}; onChange={v => update(s => { s.liveRecords = v })} |
| 667 | Switch | Record trophies | checked={S.liveRecords !== false}; onChange={v => update(s => { s.liveRecords = v })} |
| 669 | Row | Cheer on a record | gate: {S.liveRecords !== false &&; checked={S.recordSound !== false}; onChange={v => update(s => { s.recordSound = v })} |
| 671 | Switch | Cheer on a record | checked={S.recordSound !== false}; onChange={v => update(s => { s.recordSound = v })} |
| 673 | Row | How close to a record | checked={S.recordHints !== false}; onChange={v => update(s => { s.recordHints = v })} |
| 675 | Switch | How close to a record | checked={S.recordHints !== false}; onChange={v => update(s => { s.recordHints = v })} |
| 678 | Row | New exercises start with | value={newExLine(S)} accessory="chevron"; onClick={() => useUI.getState().openSheet(close => <NewExDefaultsSheet close={close} |
| 681 | Row | Your warm-up ramp | gate: {on('plates') &&; value={rampLine(S)} accessory="chevron"; onClick={() => useUI.getState().openSheet(close => <WarmupRampSheet close={close} |
| 686 | Row | Layout | options={[{ value: 'cards', label: t('Cards') }, { value: 'list', label: t('List') }, { value: 'compact', label: t('Compact') }, { valu; choices: cards,list,compact,focus; value={layout}; onChange={v => update(s => { s.workoutView = v })} |
| 687 | Segmented | dynamic / unlabeled | options={[{ value: 'cards', label: t('Cards') }, { value: 'list', label: t('List') }, { value: 'compact', label: t('Compact') }, { valu; choices: cards,list,compact,focus; value={layout}; onChange={v => update(s => { s.workoutView = v })} |
| 694 | Row | Collapse completed exercises | checked={!!S.collapseCompleted}; onChange={v => update(s => { s.collapseCompleted = v; if (s.active) delete s.active.collapseCompleted })} |
| 696 | Switch | Collapse completed exercises | checked={!!S.collapseCompleted}; onChange={v => update(s => { s.collapseCompleted = v; if (s.active) delete s.active.collapseCompleted })} |
| 701 | Row | Skip completed exercises | checked={S.skipCompleted === true}; onChange={v => update(s => { if (v) s.skipCompleted = true; else delete s.skipCompleted })} |
| 703 | Switch | Skip completed exercises | checked={S.skipCompleted === true}; onChange={v => update(s => { if (v) s.skipCompleted = true; else delete s.skipCompleted })} |
| 709 | Row | Next exercise when the rest ends | checked={S.autoNextExercise !== false}; onChange={v => update(s => { if (v) delete s.autoNextExercise; else s.autoNextExercise = false })} |
| 711 | Switch | Next exercise when the rest ends | checked={S.autoNextExercise !== false}; onChange={v => update(s => { if (v) delete s.autoNextExercise; else s.autoNextExercise = false })} |
| 718 | Row | Start button | options={[{ value: 'today', label: t('Today’s plan') }, { value: 'ask', label: t('Let me pick') }]}; choices: today,ask; value={S.startPick === 'ask' ? 'ask' : 'today'}; onChange={v => update(s => { if (v === 'ask') s.startPick = 'ask'; else delete s.startPick })} |
| 720 | Segmented | dynamic / unlabeled | options={[{ value: 'today', label: t('Today’s plan') }, { value: 'ask', label: t('Let me pick') }]}; choices: today,ask; value={S.startPick === 'ask' ? 'ask' : 'today'}; onChange={v => update(s => { if (v === 'ask') s.startPick = 'ask'; else delete s.startPick })} |
| 725 | Row | Preview before starting | checked={S.previewStart === true}; onChange={v => update(s => { if (v) s.previewStart = true; else delete s.previewStart })} |
| 727 | Switch | Preview before starting | checked={S.previewStart === true}; onChange={v => update(s => { if (v) s.previewStart = true; else delete s.previewStart })} |
| 732 | Row | Weigh in before workouts | gate: {on('body') &&; checked={S.weighIn !== false}; onChange={v => update(s => { s.weighIn = v })} |
| 734 | Switch | dynamic / unlabeled | checked={S.weighIn !== false}; onChange={v => update(s => { s.weighIn = v })} |
| 737 | Row | Daily check-in | gate: {on('health') &&; checked={S.dailyForm === true}; onChange={v => update(s => { s.dailyForm = v })} |
| 739 | Switch | Daily check-in | checked={S.dailyForm === true}; onChange={v => update(s => { s.dailyForm = v })} |
| 743 | Row | Ask on the watch too | gate: {on('health') && MOBILE && S.dailyForm === true &&; checked={S.dailyFormWatch !== false}; onChange={v => update(s => { if (v) delete s.dailyFormWatch; else s.dailyFormWatch = false })} |
| 745 | Switch | Ask on the watch too | checked={S.dailyFormWatch !== false}; onChange={v => update(s => { if (v) delete s.dailyFormWatch; else s.dailyFormWatch = false })} |
| 749 | Row | Keep screen awake | checked={wakeOK && S.keepAwake !== false}; disabled={!wakeOK}; onChange={v => update(s => { s.keepAwake = v })} |
| 751 | Switch | dynamic / unlabeled | checked={wakeOK && S.keepAwake !== false}; disabled={!wakeOK}; onChange={v => update(s => { s.keepAwake = v })} |
| 758 | Row | Screen orientation | options={[{ value: 'auto', label: t('Follow phone') }, { value: 'portrait', label: t('Portrait') }, { value: 'landscape', label: t('Lan; choices: auto,portrait,landscape; value={orient}; onChange={v => { setOrient(v); setOrientation(v) }} |
| 760 | Segmented | dynamic / unlabeled | options={[{ value: 'auto', label: t('Follow phone') }, { value: 'portrait', label: t('Portrait') }, { value: 'landscape', label: t('Lan; choices: auto,portrait,landscape; value={orient}; onChange={v => { setOrient(v); setOrientation(v) }} |
| 768 | Row | Exercise animations | options={[{ value: 'full', label: t('Full') }, { value: 'mini', label: t('Small') }, { value: 'off', label: t('Hidden') }]}; choices: full,mini,off; value={S.gifSize === 'mini' \|\| S.gifSize === 'off' ? S.gifSize : 'full'}; onChange={v => update(s => { s.gifSize = v })} |
| 769 | Segmented | dynamic / unlabeled | options={[{ value: 'full', label: t('Full') }, { value: 'mini', label: t('Small') }, { value: 'off', label: t('Hidden') }]}; choices: full,mini,off; value={S.gifSize === 'mini' \|\| S.gifSize === 'off' ? S.gifSize : 'full'}; onChange={v => update(s => { s.gifSize = v })} |
| 782 | Row | Live widget | value={MOBILE && liveOff() ? t('Off') : undefined} accessory="chevron"; onClick={() => open('live')} |
| 784 | Row | Fine-tuning | onClick={() => open('advanced')} |
| 797 | SelectRow | Default progression | value={profileRule(S)}; onChange={v => update(s => { s.progDefault = v })}; options={ROUTINE_POLICIES.map(p => ({ value: p, label: t(POLICY_NAME[p]), subtitle: t(POLICY_DESC[p]) }))} |
| 807 | SelectRow | Planned sessions start from | value={S.startFrom === 'last' ? 'last' : 'plan'}; onChange={v => update(s => { s.startFrom = v })}; options={[; choices: plan; choices: last |
| 816 | SelectRow | Last time means | value={S.lastFrom === 'any' ? 'any' : 'routine'}; onChange={v => update(s => { s.lastFrom = v })}; options={[; choices: routine; choices: any |
| 822 | Row | Keep timing after target | checked={!!S.timedSetOvertime}; onChange={v => update(s => { s.timedSetOvertime = v })} |
| 824 | Switch | Keep timing after target | checked={!!S.timedSetOvertime}; onChange={v => update(s => { s.timedSetOvertime = v })} |
| 829 | Row | Timed holds start by themselves | checked={S.autoHolds === true}; onChange={v => update(s => { s.autoHolds = v })} |
| 831 | Switch | Timed holds start by themselves | checked={S.autoHolds === true}; onChange={v => update(s => { s.autoHolds = v })} |
| 838 | Row | Weight and reps buttons | checked={wc.steppers}; onChange={v => setWc('steppers', v)} |
| 839 | Switch | dynamic / unlabeled | checked={wc.steppers}; onChange={v => setWc('steppers', v)} |
| 841 | Row | Drop and burst shortcuts on every set | checked={wc.setShortcuts}; onChange={v => setWc('setShortcuts', v)} |
| 842 | Switch | dynamic / unlabeled | checked={wc.setShortcuts}; onChange={v => setWc('setShortcuts', v)} |
| 846 | Row | Swipe actions | checked={wc.swipeSets}; onChange={v => setWc('swipeSets', v)} |
| 847 | Switch | Swipe actions | checked={wc.swipeSets}; onChange={v => setWc('swipeSets', v)} |
| 851 | Row | Exercise chips at the top | checked={wc.exerciseChips}; onChange={v => setWc('exerciseChips', v)} |
| 852 | Switch | Exercise chips at the top | checked={wc.exerciseChips}; onChange={v => setWc('exerciseChips', v)} |
| 855 | Row | Muscle map at the top | checked={wc.muscleMap}; onChange={v => setWc('muscleMap', v)} |
| 856 | Switch | Muscle map at the top | checked={wc.muscleMap}; onChange={v => setWc('muscleMap', v)} |
| 858 | Row | Superset buttons in the exercise header | checked={wc.pairButtons}; onChange={v => setWc('pairButtons', v)} |
| 859 | Switch | dynamic / unlabeled | checked={wc.pairButtons}; onChange={v => setWc('pairButtons', v)} |
| 861 | Row | Move, swap and remove buttons below the exercise | checked={wc.exerciseButtons}; onChange={v => setWc('exerciseButtons', v)} |
| 862 | Switch | dynamic / unlabeled | checked={wc.exerciseButtons}; onChange={v => setWc('exerciseButtons', v)} |
| 872 | Row | Play a sound | checked={!!S.sound}; onChange={v => { if (v) unlock(true); update(s => { s.sound = v }) }} |
| 875 | Switch | dynamic / unlabeled | checked={!!S.sound}; onChange={v => { if (v) unlock(true); update(s => { s.sound = v }) }} |
| 881 | Row | Sound | gate: {S.sound &&; value={slotSound(S, 'rest')?.name \|\| t(REST_SOUND_LABEL[restSoundOf(S)])}; onClick={restSoundSheet} |
| 889 | Row | Play even on silent | checked={!!S.soundOnSilent}; onChange={v => update(s => { s.soundOnSilent = v })} |
| 891 | Switch | dynamic / unlabeled | checked={!!S.soundOnSilent}; onChange={v => update(s => { s.soundOnSilent = v })} |
| 899 | Row | Vibrate | checked={canVibrate && S.vibrate !== false}; onChange={v => update(s => { s.vibrate = v })}; disabled={!canVibrate} |
| 901 | Switch | dynamic / unlabeled | checked={canVibrate && S.vibrate !== false}; onChange={v => update(s => { s.vibrate = v })}; disabled={!canVibrate} |
| 907 | Row | Vibrate on silent too | checked={!!S.vibrateOnSilent}; onChange={v => update(s => { s.vibrateOnSilent = v })} |
| 909 | Switch | dynamic / unlabeled | checked={!!S.vibrateOnSilent}; onChange={v => update(s => { s.vibrateOnSilent = v })} |
| 912 | Row | Flash the screen | checked={!!S.timerFlash}; onChange={v => update(s => { s.timerFlash = v })} |
| 913 | Switch | dynamic / unlabeled | checked={!!S.timerFlash}; onChange={v => update(s => { s.timerFlash = v })} |
| 917 | Row | Light up the screen at rest end | gate: {MOBILE && android &&; checked={S.restLightScreen !== false}; onChange={v => update(s => { s.restLightScreen = v })} |
| 919 | Switch | Light up the screen at rest end | checked={S.restLightScreen !== false}; onChange={v => update(s => { s.restLightScreen = v })} |
| 929 | Row | Spoken cues | checked={S.spokenCues === true}; disabled={!speechSupported()}; onChange={v => { update(s => { s.spokenCues = v }); if (v) speak(sampleCue(S.unit), voiceOpts(S)) }} |
| 931 | Switch | Spoken cues | checked={S.spokenCues === true}; disabled={!speechSupported()}; onChange={v => { update(s => { s.spokenCues = v }); if (v) speak(sampleCue(S.unit), voiceOpts(S)) }} |
| 936 | Row | Voice | gate: {S.spokenCues === true &&; value={t(STYLE_COPY[cueStyleOf(S)][0])} accessory="chevron"; onClick={() => nav('/settings/voice')} |
| 944 | Row | Gym reminder | value={gymOn ? t('On') : t('Off')} accessory="chevron"; onClick={() => nav('/settings/gym')} |
| 954 | Row | How you train | options={[{ value: 'week', label: t('Fixed Week') }, { value: 'rotation', label: t('Rotation') }]}; choices: week,rotation; value={mode}; onChange={setScheduleMode} |
| 957 | Segmented | dynamic / unlabeled | options={[{ value: 'week', label: t('Fixed Week') }, { value: 'rotation', label: t('Rotation') }]}; choices: week,rotation; value={mode}; onChange={setScheduleMode} |
| 962 | Row | Build your loop in Plan | gate: {mode === 'rotation' && !liveQ &&; onClick={() => nav('/plan')} |
| 966 | SelectRow | Workouts per week | gate: {mode === 'rotation' && !externalQ &&; value={weekTargetOf(S) \|\| 0}; onChange={v => update(s => { s.weekTarget = v \|\| null })}; options={[{ value: 0, label: t('Off'), subtitle: t('No weekly countdown on Home.') },; choices: 0 |
| 972 | Row | Week starts on | options={[{ value: MONDAY, label: t('Monday') }, { value: SUNDAY, label: t('Sunday') }, { value: SATURDAY, label: t('Saturday') }]}; value={weekStartOf(S)}; onChange={v => update(s => { s.weekStart = v })} |
| 973 | Segmented | dynamic / unlabeled | options={[{ value: MONDAY, label: t('Monday') }, { value: SUNDAY, label: t('Sunday') }, { value: SATURDAY, label: t('Saturday') }]}; value={weekStartOf(S)}; onChange={v => update(s => { s.weekStart = v })} |
| 980 | Row | Weekly sets per muscle | onClick={muscleTargetsSheet} |
| 981 | Row | Load starter plan | onClick={starterPlanSheet} |
| 987 | SelectRow | Language | value={lang}; onChange={v => update(s => { s.lang = v; s.langAuto = false })}; options={languageOptions()} |
| 993 | Row | English exercise names | checked={S.enParens?.[baseLang(lang)] ?? true}; disabled={S.enOnly?.[baseLang(lang)] === true}; onChange={v => update(s => { s.enParens = { ...(s.enParens \|\| {}), [baseLang(lang)]: v } })} |
| 995 | Switch | dynamic / unlabeled | checked={S.enParens?.[baseLang(lang)] ?? true}; disabled={S.enOnly?.[baseLang(lang)] === true}; onChange={v => update(s => { s.enParens = { ...(s.enParens \|\| {}), [baseLang(lang)]: v } })} |
| 999 | Row | English names only | checked={S.enOnly?.[baseLang(lang)] === true}; onChange={v => update(s => { s.enOnly = { ...(s.enOnly \|\| {}), [baseLang(lang)]: v } })} |
| 1001 | Switch | dynamic / unlabeled | checked={S.enOnly?.[baseLang(lang)] === true}; onChange={v => update(s => { s.enOnly = { ...(s.enOnly \|\| {}), [baseLang(lang)]: v } })} |
| 1007 | Row | Weight unit | options={[{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }]}; choices: kg,lb; value={S.unit}; onChange={v => switchUnit(v)} |
| 1008 | Segmented | dynamic / unlabeled | options={[{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }]}; choices: kg,lb; value={S.unit}; onChange={v => switchUnit(v)} |
| 1015 | Row | Weight decimals | options={[{ value: 1, label: t('0.5') }, { value: 2, label: t('0.25') }]}; choices: 1,2; value={S.wdec === 2 ? 2 : 1}; onChange={v => update(s => { s.wdec = v })} |
| 1016 | Segmented | dynamic / unlabeled | options={[{ value: 1, label: t('0.5') }, { value: 2, label: t('0.25') }]}; choices: 1,2; value={S.wdec === 2 ? 2 : 1}; onChange={v => update(s => { s.wdec = v })} |
| 1023 | SelectRow | Weight step | value={profileStep(S) ?? 0}; onChange={v => update(s => { s.wstep = { ...(s.wstep \|\| {}), [S.unit === 'lb' ? 'lb' : 'kg']: v > 0 ? v : 0 } })}; options={[{ value: 0, label: t('Automatic'), subtitle: t('Each lift steps by its usual amount, a bigger one for legs.') },; choices: 0 |
| 1032 | Row | Apply to all exercises | onClick={() => confirmSheet({ |
| 1048 | Row | Speed unit | options={[{ value: 'kmh', label: 'km/h' }, { value: 'mph', label: 'mph' }]}; choices: kmh,mph; value={speedUnitOf(S)}; onChange={v => update(s => { s.speedUnit = v })} |
| 1049 | Segmented | dynamic / unlabeled | options={[{ value: 'kmh', label: 'km/h' }, { value: 'mph', label: 'mph' }]}; choices: kmh,mph; value={speedUnitOf(S)}; onChange={v => update(s => { s.speedUnit = v })} |
| 1055 | SelectRow | 1RM formula | value={formulaOf(S)}; onChange={v => update(s => { s.oneRmFormula = v })}; options={[; choices: epley; choices: brzycki; choices: lombardi; choices: oconner; choices: mayhew; choices: wathan; choices: lander; choices: weighted |
| 1070 | Row | Count warm-ups in volume | checked={S.volumeWarmups === true}; onChange={v => update(s => { s.volumeWarmups = v })} |
| 1072 | Switch | Count warm-ups in volume | checked={S.volumeWarmups === true}; onChange={v => update(s => { s.volumeWarmups = v })} |
| 1077 | Row | Count body weight in bodyweight lifts | checked={S.volumeBodyweight === true}; onChange={v => update(s => { s.volumeBodyweight = v })} |
| 1079 | Switch | Count body weight in bodyweight lifts | checked={S.volumeBodyweight === true}; onChange={v => update(s => { s.volumeBodyweight = v })} |
| 1083 | Row | About you | gate: {on('strength') &&; onClick={aboutYouSheet} |
| 1087 | SelectRow | Daily weigh-in value | gate: {on('body') &&; value={dailyModeOf(S)}; onChange={v => update(s => { s.bwDaily = v; settleAll(s, v) })}; options={[; choices: first; choices: avg; choices: last |
| 1101 | Row | Theme | options={[; choices: dark; choices: light; choices: system; value={S.theme \|\| 'dark'}; onChange={v => update(s => { s.theme = v })} |
| 1102 | Segmented | dynamic / unlabeled | options={[; choices: dark; choices: light; choices: system; value={S.theme \|\| 'dark'}; onChange={v => update(s => { s.theme = v })} |
| 1122 | Row | Icons | options={[{ value: 'opengym', label: 'openGym' }, { value: 'emoji', label: t('Emoji') }]}; choices: opengym,emoji; value={S.icons === 'emoji' ? 'emoji' : 'opengym'}; onChange={v => update(s => { if (v === 'emoji') s.icons = 'emoji'; else delete s.icons })} |
| 1123 | Segmented | dynamic / unlabeled | options={[{ value: 'opengym', label: 'openGym' }, { value: 'emoji', label: t('Emoji') }]}; choices: opengym,emoji; value={S.icons === 'emoji' ? 'emoji' : 'opengym'}; onChange={v => update(s => { if (v === 'emoji') s.icons = 'emoji'; else delete s.icons })} |
| 1134 | Row | Recovery counts for the streak | gate: {on('motivation') &&; checked={S.recoveryStreak === true}; onChange={v => update(s => { if (v) s.recoveryStreak = true; else delete s.recoveryStreak })} |
| 1136 | Switch | Recovery counts for the streak | checked={S.recoveryStreak === true}; onChange={v => update(s => { if (v) s.recoveryStreak = true; else delete s.recoveryStreak })} |
| 1140 | Row | Sport counts for the streak | gate: {on('motivation') &&; checked={S.activityStreak === true}; onChange={v => update(s => { if (v) s.activityStreak = true; else delete s.activityStreak })} |
| 1142 | Switch | Sport counts for the streak | checked={S.activityStreak === true}; onChange={v => update(s => { if (v) s.activityStreak = true; else delete s.activityStreak })} |
| 1150 | Row | Body diagram | options={[{ value: 'male', label: t('Male') }, { value: 'female', label: t('Female') }]}; choices: male,female; value={S.body === 'female' ? 'female' : 'male'}; onChange={v => update(s => { s.body = v })} |
| 1151 | Segmented | dynamic / unlabeled | options={[{ value: 'male', label: t('Male') }, { value: 'female', label: t('Female') }]}; choices: male,female; value={S.body === 'female' ? 'female' : 'male'}; onChange={v => update(s => { s.body = v })} |
| 1161 | Row | Exercise drawings | options={[{ value: 'male', label: t('Male') }, { value: 'female', label: t('Female') }]}; choices: male,female; value={figureOf(S)}; onChange={v => update(s => { s.exFigure = v })} |
| 1163 | Segmented | dynamic / unlabeled | options={[{ value: 'male', label: t('Male') }, { value: 'female', label: t('Female') }]}; choices: male,female; value={figureOf(S)}; onChange={v => update(s => { s.exFigure = v })} |
| 1173 | Row | Seasonal themes | value={activeSeasonTitle(S)} accessory="chevron"; onClick={() => open('themes')} |
| 1179 | Row | Set up an NFC sticker | gate: {nfcOK && on('checkin') &&; onClick={nfcStickerSheet} |
| 1182 | Row | dynamic / unlabeled | gate: {MOBILE && platformNow() &&; onClick={voiceShortcutsSheet} |
| 1185 | Row | Customize | value={t('Home')} accessory="chevron"; onClick={() => layoutSheet('home')} |
| 1186 | Row | Customize | value={t('Stats')} accessory="chevron"; onClick={() => layoutSheet('stats')} |
| 1188 | Row | Body weight | gate: {on('body') &&; checked={S.showWeightCard !== false}; onChange={v => update(s => { s.showWeightCard = v })} |
| 1190 | Switch | dynamic / unlabeled | checked={S.showWeightCard !== false}; onChange={v => update(s => { s.showWeightCard = v })} |
| 1194 | Row | Recovery tips | gate: {on('health') &&; checked={S.recoveryHint !== false}; onChange={v => update(s => { setRecoveryHint(s, v) })} |
| 1196 | Switch | Recovery tips | checked={S.recoveryHint !== false}; onChange={v => update(s => { setRecoveryHint(s, v) })} |
| 1201 | Row | Week and month recap | gate: {on('motivation') &&; checked={S.recap !== false}; onChange={v => update(s => { s.recap = v; if (v) s.recapSeen = null })} |
| 1203 | Switch | Week and month recap | checked={S.recap !== false}; onChange={v => update(s => { s.recap = v; if (v) s.recapSeen = null })} |
| 1207 | Row | Weekly sets on Home | checked={S.homeMuscleSets === true}; onChange={v => update(s => { s.homeMuscleSets = v })} |
| 1209 | Switch | Weekly sets on Home | checked={S.homeMuscleSets === true}; onChange={v => update(s => { s.homeMuscleSets = v })} |
| 1211 | Row | Monthly challenges | gate: {on('motivation') &&; checked={S.monthlyChallenges !== false}; onChange={v => update(s => { s.monthlyChallenges = v; if (v) s.challengesHidden = null })} |
| 1213 | Switch | Monthly challenges | checked={S.monthlyChallenges !== false}; onChange={v => update(s => { s.monthlyChallenges = v; if (v) s.challengesHidden = null })} |
| 1218 | Row | Show connection status | gate: {!DEMO &&; checked={S.connStatus !== false}; onChange={v => update(s => { s.connStatus = v; if (v) s.connLocal = true })} |
| 1220 | Switch | dynamic / unlabeled | checked={S.connStatus !== false}; onChange={v => update(s => { s.connStatus = v; if (v) s.connLocal = true })} |
| 1238 | Row | dynamic / unlabeled | checked={choice !== 'off'}; onChange={v => set(th.id, v ? 'auto' : 'off')}; options={[{ value: 'auto', label: t('Auto') }, { value: 'on', label: t('On') }, { value: 'off', label: t('Off') }]}; choices: auto,on,off; value={choice}; onChange={v => set(th.id, v)} |
| 1240 | Switch | dynamic / unlabeled | gate: ?; checked={choice !== 'off'}; onChange={v => set(th.id, v ? 'auto' : 'off')} |
| 1241 | Segmented | dynamic / unlabeled | options={[{ value: 'auto', label: t('Auto') }, { value: 'on', label: t('On') }, { value: 'off', label: t('Off') }]}; choices: auto,on,off; value={choice}; onChange={v => set(th.id, v)} |
| 1245 | Row | dynamic / unlabeled | gate: {th.colors &&; checked={S.seasonal?.[th.id + 'Colors'] === true}; onChange={v => set(th.id + 'Colors', v)} |
| 1246 | Switch | dynamic / unlabeled | checked={S.seasonal?.[th.id + 'Colors'] === true}; onChange={v => set(th.id + 'Colors', v)} |
| 1250 | Row | dynamic / unlabeled | gate: {th.workoutTitle &&; checked={S.seasonal?.[th.id + 'Workout'] !== false}; onChange={v => set(th.id + 'Workout', v)} |
| 1251 | Switch | dynamic / unlabeled | checked={S.seasonal?.[th.id + 'Workout'] !== false}; onChange={v => set(th.id + 'Workout', v)} |
| 1256 | Row | dynamic / unlabeled | gate: {th.shakeTitle && hasMotion() &&; checked={S.seasonal?.[th.id + 'Shake'] !== false}; onChange={v => { if (v) askMotion(); set(th.id + 'Shake', v) }} |
| 1257 | Switch | dynamic / unlabeled | checked={S.seasonal?.[th.id + 'Shake'] !== false}; onChange={v => { if (v) askMotion(); set(th.id + 'Shake', v) }} |
| 1264 | Row | Advent calendar | onClick={() => openSeasonal('christmas', 'advent')} |
| 1270 | Row | Back up | onClick={() => nav('/settings/look', { state: { find: 'App icon' } })} |
| 1277 | Row | Export backup (JSON) | onClick={doExport} tour="data-export" |
| 1278 | Row | Export with photos & videos (.zip) | gate: {hasMedia &&; onClick={doExportZip} |
| 1279 | Row | Performance report (PDF) | onClick={reportSheet} |
| 1281 | Row | Export as spreadsheet (CSV) | onClick={csvExportSheet} tour="data-csv" |
| 1286 | Row | Auto-backup on changes | gate: {MOBILE &&; checked={!!S.autoBackup}; onChange={v => update(s => { s.autoBackup = v })} |
| 1288 | Switch | dynamic / unlabeled | checked={!!S.autoBackup}; onChange={v => update(s => { s.autoBackup = v })} |
| 1296 | Row | Import backup | onClick={() => fileRef.current.click()} tour="data-import" |
| 1297 | Row | Import from another app | onClick={() => importRef.current.click()} tour="data-apps" |
| 1300 | Row | Import from Hevy | gate: {!offline &&; onClick={importFromHevy} |
| 1307 | Row | Delete workouts only | onClick={() => deleteWorkoutsSheet({ onBackup: doExport, signedIn: !!user })} |
| 1309 | Row | Reset everything | onClick={resetEverything} |
| 1311 | input | dynamic / unlabeled | onChange={doImport} |
| 1313 | input | dynamic / unlabeled | onChange={ev => { const f = ev.target.files[0]; if (f) importFromApp(f); ev.target.value = '' }} |
| 1325 | Row | Version | value={'v' + __APP_VERSION__} |
| 1328 | Row | dynamic / unlabeled | gate: ? selfUpdate &&; onClick={() => (updateInfo?.hasUpdate ? onUpdateRowClick() : checkNow())} |
| 1333 | Row | Get the Android app | onClick={() => window.open('https://opengym.ch/#download', '_blank', 'noopener')} |
| 1339 | Row | What’s new in this version | onClick={() => openWhatsNew()} |
| 1345 | Row | Report a problem | onClick={() => window.open(bugReportUrl({ |
| 1354 | Row | Wear OS watch | value={t('Not in this build')} |
| 1364 | Row | Show the tour again | onClick={() => (useStore.getState().S.active ? toast(t('Finish your workout first, then the tour is all yours.')) : startTour())} |
| 1368 | Row | Support openGym | value={tutorialDone(f) ? t('Done') : null}; onClick={() => (useStore.getState().S.active ? toast(t('Finish your workout first, then the tour is all yours.')) : startTour(null, f)) |
| 1379 | Row | Rate openGym on the App Store | gate: {MOBILE && ios &&; onClick={() => window.open('https://apps.apple.com/app/id6822275400?action=write-review', '_blank', 'noopener')} |
| 1381 | Row | Rate openGym on Google Play | gate: {play &&; onClick={() => window.open('https://play.google.com/store/apps/details?id=ch.duartesantos.opengym', '_blank', 'noopener')} |
| 1384 | Row | Buy me a coffee | onClick={() => window.open('https://buymeacoffee.com/duartesantos', '_blank', 'noopener')} |
| 1386 | Row | dynamic / unlabeled | onClick={() => window.open('https://ko-fi.com/opengym', '_blank', 'noopener')} |
| 1388 | Row | Tip | onClick={() => window.open('https://github.com/sponsors/DuarteSantos8', '_blank', 'noopener')} |
| 1396 | Row | to install openGym as a full-screen app. | label / information |
| 1420 | Row | Community | gate: {community &&; onClick={() => nav('/community')} |
| 1421 | Row | Admin dashboard | gate: {user.admin &&; onClick={() => nav('/admin')} |
| 1422 | Row | Trainer & gym | gate: {pageVisible('trainer', ctx) &&; onClick={() => nav('/settings/trainer')} |
| 1423 | Row | Trainer dashboard | gate: {pageVisible('trainer', ctx) && showsDashboard(config) &&; onClick={() => nav('/trainer')} |
| 1427 | Row | Disconnect | onClick={disconnect} |
| 1436 | Row | All data stays on this phone | label / information |
| 1438 | Row | Connect to my server | gate: {!offline &&; onClick={connectServer} |
| 1442 | Row | You’re in the demo | label / information |
| 1443 | Row | Reset demo data | onClick={() => confirmSheet({ title: t('Reset demo data?'), message: t('Puts the example plan, workouts and weigh-ins back the way they |
| 1445 | Row | Self-host openGym | onClick={() => window.open(REPO, '_blank', 'noopener')} |
| 1448 | Row | Community | gate: {community &&; onClick={() => nav('/community')} |
| 1449 | Row | Admin dashboard | gate: {user.admin &&; onClick={() => nav('/admin')} |
| 1450 | Row | Trainer & gym | gate: {pageVisible('trainer', ctx) &&; onClick={() => nav('/settings/trainer')} |
| 1451 | Row | Trainer dashboard | gate: {pageVisible('trainer', ctx) && showsDashboard(config) &&; onClick={() => nav('/trainer')} |
| 1455 | Row | Pair the mobile app | onClick={() => useUI.getState().openSheet(close => <PairSheet close={close} |
| 1458 | Row | Sign out | onClick={signOutHere} |
| 1459 | Row | Sign out everywhere | onClick={signOutEverywhere} |
| 1462 | Row | Create passkey profile | onClick={registerHere} |
| 1463 | Row | Sign in with passkey | onClick={passkeySignIn} |
| 1465 | Row | Create profile with a password | gate: {pwOn &&; onClick={openPasswordRegister} |
| 1466 | Row | Sign in with password | gate: {pwOn &&; onClick={() => openPasswordSignIn()} |
| 1467 | Row | Use a code from your other device | onClick={openDeviceLinkRedeem} |
| 1471 | Row | Create new profile | onClick={openPasswordRegister} |
| 1472 | Row | Sign in with password | onClick={() => openPasswordSignIn()} |
| 1475 | Row | Passkeys not supported in this browser. | label / information |
| 1649 | Segmented | dynamic / unlabeled | value={slot}; onChange={setSlotShown}; options={[{ value: 'rest', label: t('End of a rest') }, { value: 'hold', label: t('End of a hold') }]}; choices: rest,hold |
| 1653 | Row | Same as the rest | gate: {slot === 'hold' &&; onClick={() => { useStore.getState().update(s => { delete s.holdSound }); unlock(true); chime(true, toneFor(useStore.getState().S, 'res |
| 1655 | Row | dynamic / unlabeled | gate: {REST_SOUND_IDS.map(id => { const on = id === cur && (slot === 'rest' \|\| holdOwn); return; onClick={() => pickRestSound(id, slot)} |
| 1662 | Button | Done | onClick={close}>{t('Done')} |
| 1690 | Row | dynamic / unlabeled | value={own ? soundName(S, own) : null} accessory="chevron"; onClick={() => restKindSheet(k)} |
| 1705 | Row | Same as the rest ({0}) | onClick={() => set(null)} |
| 1707 | Row | Your own sounds | onClick={() => set(id)} |
| 1711 | Row | dynamic / unlabeled | onClick={() => set('u:' + e.id)} |
| 1715 | Button | Done | onClick={close}>{t('Done')} |
| 1766 | Row | Workout day reminder | checked={!!S.reminder?.on}; onChange={toggle} |
| 1767 | Switch | Workout day reminder | checked={!!S.reminder?.on}; onChange={toggle} |
| 1770 | Row | Reminder time | value={S.reminder?.time \|\| DEF.reminder.time}; onChange={e => setReminder({ time: e.target.value })} |
| 1771 | input | dynamic / unlabeled | value={S.reminder?.time \|\| DEF.reminder.time}; onChange={e => setReminder({ time: e.target.value })} |
| 1788 | Row | Your year in openGym | checked={on}; onChange={() => update(s => { s.wrappedNotify = !on })} |
| 1789 | Switch | Your year in openGym | checked={on}; onChange={() => update(s => { s.wrappedNotify = !on })} |
| 1797 | Row | Body weight in my year | checked={S.wrappedBody !== false}; onChange={v => update(s => { s.wrappedBody = !!v })} |
| 1798 | Switch | Body weight in my year | checked={S.wrappedBody !== false}; onChange={v => update(s => { s.wrappedBody = !!v })} |
| 1807 | Row | Nudge me when I skip a planned workout | checked={!!r.nudge}; onChange={() => setReminder({ nudge: !r.nudge })} |
| 1808 | Switch | Nudge me when I skip a planned workout | checked={!!r.nudge}; onChange={() => setReminder({ nudge: !r.nudge })} |
| 1811 | SelectRow | Nudge tone | value={toneOf(r)}; onChange={v => setReminder({ tone: v })}; options={NUDGE_TONES.map(k => ({ value: k, label: toneLabel(k), subtitle: t(NUDGE_COPY[k].title) }))} |
| 1859 | Row | Not supported in this browser. | label / information |
| 1872 | Row | Push notifications | checked={on}; onChange={toggle}; disabled={busy} |
| 1873 | Switch | dynamic / unlabeled | checked={on}; onChange={toggle}; disabled={busy} |
| 1876 | Row | Workout day reminder | checked={!!S.reminder?.on}; onChange={() => update(s => { s.reminder = { ...(s.reminder \|\| DEF.reminder), on: !s.reminder?.on, tz: localTZ() } })} |
| 1877 | Switch | dynamic / unlabeled | checked={!!S.reminder?.on}; onChange={() => update(s => { s.reminder = { ...(s.reminder \|\| DEF.reminder), on: !s.reminder?.on, tz: localTZ() } })} |
| 1881 | Row | Reminder time | value={S.reminder?.time \|\| DEF.reminder.time}; onChange={e => update(s => { s.reminder = { ...(s.reminder \|\| DEF.reminder), time: e.target.value, tz: localTZ() } })} |
| 1882 | input | dynamic / unlabeled | value={S.reminder?.time \|\| DEF.reminder.time}; onChange={e => update(s => { s.reminder = { ...(s.reminder \|\| DEF.reminder), time: e.target.value, tz: localTZ() } })} |
| 1892 | Button | Send test notification | gate: {on && <div style={{ marginTop: -12, marginBottom: 22 }}>; onClick={test}>{t('Send test notification')} |
| 1997 | input | dynamic / unlabeled | onChange={e => preview(e.target.value)} |
| 2059 | SelectRow | Active gym | value={gym?.id \|\| ''}; onChange={pickGym}; options={[...(gym ? [] : [{ value: '', label: t('Pick a gym') }]), ...profiles.map(p => ({ value: p.id, label: gymLabel(p) }))]} |
| 2063 | Row | Plates | onClick={() => plateInventorySheet()} |
| 2064 | Row | Dumbbells | onClick={() => dumbbellInventorySheet()} |
| 2065 | Row | Your bars | onClick={() => barDefaultsSheet()} |
| 2067 | Row | Resistance bands | onClick={() => bandsSheet()} |
| 2072 | SelectRow | Bench | value={benchKindOf(S)}; onChange={setBench}; options={[; choices: adjustable; choices: flat; choices: none |
| 2078 | Row | Filter by equipment | gate: {profiles.length > 0 &&; checked={!!S.equipFilterOn}; onChange={v => update(s => { s.equipFilterOn = v })} |
| 2079 | Switch | dynamic / unlabeled | checked={!!S.equipFilterOn}; onChange={v => update(s => { s.equipFilterOn = v })} |
| 2082 | Row | Delete {0} | onClick={() => equipmentProfileSheet(p)}>; onClick={ev => { ev.stopPropagation(); remove(p) }}><Icon name="trash" |
| 2088 | Row | Add equipment profile | onClick={() => equipmentProfileSheet(null)} |
| 2140 | Row | Photos & videos | onClick={remote ? () => syncMedia({ force: true, retryRejected: true }) : undefined} |
| 2148 | Row | Account ID | onClick={copy} |
| 2172 | TextField | Your name | label / information |
| 2175 | input | Invite code | value={code}; onChange={e => setCode(e.target.value.toUpperCase())} style={{ letterSpacing: '.14em', fontWeight: 600, textAlign: 'center' }} |
| 2179 | Button | Create passkey | onClick={go}>{t('Create passkey')} |
| 2209 | Row | This lives in the openGym phone app. | label / information |
| 2223 | Row | Now in Integrations | onClick={() => nav('/settings/' + (ios ? 'apple-health' : 'health-connect'))} |
| 2251 | Row | Not on this phone | gate: return page ? <Section> |
| 2257 | Row | Health Connect | onClick={() => openHealthConnect().catch(() => {})} |
| 2310 | Row | Finished workouts and weigh-ins, from this phone only. | checked={!!h.on}; onChange={v => (v ? turnOn() : askOff())}; disabled={busy} |
| 2312 | Switch | dynamic / unlabeled | checked={!!h.on}; onChange={v => (v ? turnOn() : askOff())}; disabled={busy} |
| 2314 | Row | Permission withdrawn. Tap to allow again | gate: {h.on && h.error === 'permission' &&; onClick={turnOn} |
| 2316 | Row | Heart rate from your watch | checked={!!h.readHr}; onChange={toggleRead('hr')}; disabled={busy} |
| 2318 | Switch | dynamic / unlabeled | checked={!!h.readHr}; onChange={toggleRead('hr')}; disabled={busy} |
| 2320 | Row | Weigh-ins from other apps | checked={!!h.readWeight}; onChange={toggleRead('weight')}; disabled={busy} |
| 2322 | Switch | dynamic / unlabeled | checked={!!h.readWeight}; onChange={toggleRead('weight')}; disabled={busy} |
| 2324 | Row | Body composition from your scale | checked={!!h.readBody}; onChange={toggleRead('body')}; disabled={busy} |
| 2326 | Switch | dynamic / unlabeled | checked={!!h.readBody}; onChange={toggleRead('body')}; disabled={busy} |
| 2330 | Row | Sleep, resting heart rate, HRV and steps | gate: {vitalsReadable(caps) &&; checked={!!h.readVitals}; onChange={v => (v; disabled={busy} |
| 2332 | Switch | dynamic / unlabeled | checked={!!h.readVitals}; onChange={v => (v; disabled={busy} |
| 2342 | Row | Runs, rides and matches from other apps | checked={!!h.readSport}; onChange={toggleRead('sport')}; disabled={busy} |
| 2344 | Switch | dynamic / unlabeled | checked={!!h.readSport}; onChange={toggleRead('sport')}; disabled={busy} |
| 2348 | Row | Birth date, for heart-rate zones | gate: {ios && isOn(S, 'watch') &&; checked={zones}; onChange={v => {; disabled={busy} |
| 2350 | Switch | Birth date, for heart-rate zones | checked={zones}; onChange={v => {; disabled={busy} |
| 2355 | Row | Permission withdrawn. Tap to allow again | gate: {reading && h.readError === 'permission' &&; onClick={() => toggleRead(h.readHr ? 'hr' : h.readWeight ? 'weight' : h.readBody ? 'body' : h.readVitals ? 'vitals' : 'sport')(true)} |
| 2358 | Row | dynamic / unlabeled | gate: {(h.on \|\| reading) &&; onClick={() => openHealthConnect().catch(() => {})} |

### `views/Modules.jsx` — 3 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 106 | SelectRow | Start from | value={preset}; onChange={pickPreset}; options={options} |
| 112 | Row | dynamic / unlabeled | checked={isOn(S, m.id)}; onChange={v => flip(m.id, v)} |
| 113 | Switch | dynamic / unlabeled | checked={isOn(S, m.id)}; onChange={v => flip(m.id, v)} |

### `views/Integrations.jsx` — 33 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 201 | Row | Could not reach your server | gate: {server.error && <Section>; onClick={() => server.load()} |
| 211 | Row | API tokens | onClick={() => nav('/settings/api-tokens')} |
| 213 | input | dynamic / unlabeled | onChange={ev => { const f = ev.target.files[0]; if (f) importFromApp(f); ev.target.value = '' }} |
| 267 | Row | How it gets here | label / information |
| 269 | Row | What openGym reads | label / information |
| 270 | Row | What it does not do | label / information |
| 273 | Button | Set up {0} | gate: ?; onClick={() => { close(); nav('/settings/' + store) }}>{t('Set up {0}', CARD[store].name)} |
| 285 | Button | How to set it up | gate: {link &&; onClick={() => window.open(link, '_blank', 'noopener')}>{t('How to set it up')} |
| 286 | Button | Done | onClick={close}>{t('Done')} |
| 306 | Row | Last sync | value={health.at ? fmtAgo(health.at) : t('Not yet')} |
| 307 | Row | Permission withdrawn | gate: {trouble &&; onClick={go(retry)}>{t('Retry')}</button> |
| 311 | Button | dynamic action | gate: {st.action &&; onClick={go(act)}>{t(ACTION[st.action])} |
| 338 | Button | Add a webhook | onClick={add}>{t('Add a webhook')} |
| 343 | Row | Add a webhook | onClick={() => { close(); webhookSheet(c, { server, lan, toast }) }}; onClick={add}; onClick={() => window.open(INTEGRATIONS_DOCS, '_blank', 'noopener')}; onClick={reload} |
| 362 | Row | dynamic / unlabeled | checked={events.includes(ev.id)}; onChange={v => onToggle(ev.id, v)}; disabled={disabled} |
| 364 | Switch | dynamic / unlabeled | checked={events.includes(ev.id)}; onChange={v => onToggle(ev.id, v)}; disabled={disabled} |
| 402 | Button | Copy secret | onClick={async () => { if (await copyText(secret)) toast?.(t('Copied')) }}>{t('Copy secret')} |
| 403 | Button | Done | onClick={close}>{t('Done')} |
| 415 | TextField | Webhook URL | value={url}; onChange={e => { setUrl(e.target.value); setProblem(null) }} inputMode="url" type="url" autoComplete="off" autoCapitalize="off" spellCh |
| 421 | TextField | Name | value={label}; onChange={e => setLabel(e.target.value)} maxLength={60} |
| 426 | Button | dynamic action | onClick={add}>{busy ? t('Adding…') : t('Add webhook')}; disabled={busy} |
| 471 | Row | Sending | checked={!c.paused}; onChange={v => call('/api/integrations/update', { paused: !v })}; disabled={busy} |
| 472 | Switch | Sending | checked={!c.paused}; onChange={v => call('/api/integrations/update', { paused: !v })}; disabled={busy} |
| 474 | Row | Last sync | value={c.lastOk ? fmtAgo(c.lastOk) : t('Not yet')} |
| 475 | Row | dynamic / unlabeled | gate: {c.lastError &&; onClick={retry}>{t('Retry')}</button>}; disabled={busy} |
| 487 | Row | dynamic / unlabeled | gate: {log.length ? log.slice(0, 50).map((e, i) => |
| 490 | Row | Nothing yet | label / information |
| 542 | Row | Strength workouts too | checked={c.info?.strength === 'on'}; onChange={v => call('/api/integrations/update', { strength: v })}; disabled={busy} |
| 543 | Switch | Strength workouts too | checked={c.info?.strength === 'on'}; onChange={v => call('/api/integrations/update', { strength: v })}; disabled={busy} |
| 545 | Row | Uploading | checked={!c.paused}; onChange={v => call('/api/integrations/update', { paused: !v })}; disabled={busy} |
| 546 | Switch | Uploading | checked={!c.paused}; onChange={v => call('/api/integrations/update', { paused: !v })}; disabled={busy} |
| 548 | Row | Last upload | value={c.lastOk ? fmtAgo(c.lastOk) : t('Not yet')} |
| 549 | Row | Check the connection | gate: {c.lastError &&; onClick={() => call('/api/integrations/test', {}, r => toast?.(r?.ok ? t('Strava is listening') : t('Test failed: {0}', r?.msg \|\| ''); disabled={busy}; onClick={() => startStrava({ icon: 'figureRun', name: 'Strava', state: {} })}; onClick={disconnect} |

### `views/WatchSettings.jsx` — 9 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 113 | Row | Send workouts to the watch | checked={prefs.enabled}; onChange={v => set({ enabled: v })} |
| 114 | Switch | Send workouts to the watch | checked={prefs.enabled}; onChange={v => set({ enabled: v })} |
| 119 | Row | Open on the watch | checked={prefs.autoShow}; onChange={v => set({ autoShow: v })} |
| 120 | Switch | Open on the watch | checked={prefs.autoShow}; onChange={v => set({ autoShow: v })} |
| 124 | Row | Apple Health | value={healthValue} accessory="chevron"; onClick={openHealth} |
| 130 | Row | dynamic / unlabeled | checked={!!prefs.show[k]}; onChange={v => set({ show: { [k]: v } })} |
| 131 | Switch | dynamic / unlabeled | checked={!!prefs.show[k]}; onChange={v => set({ show: { [k]: v } })} |
| 139 | Row | Tap the wrist when a rest is over | checked={prefs.restHaptics}; onChange={v => set({ restHaptics: v })} |
| 140 | Switch | Tap the wrist when a rest is over | checked={prefs.restHaptics}; onChange={v => set({ restHaptics: v })} |

### `views/WearSettings.jsx` — 9 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 71 | Row | Send workouts to the watch | checked={prefs.enabled}; onChange={v => set({ enabled: v })} |
| 72 | Switch | Send workouts to the watch | checked={prefs.enabled}; onChange={v => set({ enabled: v })} |
| 80 | Row | Get openGym for Wear OS | onClick={() => window.open(WEAR_DOCS, '_blank', 'noopener,noreferrer')} |
| 85 | Row | Open on the watch | checked={prefs.autoShow}; onChange={v => set({ autoShow: v })} |
| 86 | Switch | Open on the watch | checked={prefs.autoShow}; onChange={v => set({ autoShow: v })} |
| 91 | Row | dynamic / unlabeled | checked={!!prefs.show[k]}; onChange={v => set({ show: { [k]: v } })} |
| 92 | Switch | dynamic / unlabeled | checked={!!prefs.show[k]}; onChange={v => set({ show: { [k]: v } })} |
| 97 | Row | Tap the wrist when a rest is over | checked={prefs.restHaptics}; onChange={v => set({ restHaptics: v })} |
| 98 | Switch | Tap the wrist when a rest is over | checked={prefs.restHaptics}; onChange={v => set({ restHaptics: v })} |

### `views/GarminSettings.jsx` — 6 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 59 | Row | Send workouts to the watch | checked={prefs.enabled}; onChange={v => set({ enabled: v })} |
| 60 | Switch | Send workouts to the watch | checked={prefs.enabled}; onChange={v => set({ enabled: v })} |
| 67 | Row | dynamic / unlabeled | gate: {view.pick &&; onClick={pick} |
| 69 | Row | Get openGym for Garmin | gate: {view.getApp &&; onClick={getApp} |
| 72 | Row | Open on the watch | checked={prefs.autoShow}; onChange={v => set({ autoShow: v })} |
| 73 | Switch | Open on the watch | checked={prefs.autoShow}; onChange={v => set({ autoShow: v })} |

### `views/ZeppSettings.jsx` — 8 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 32 | Row | Install the watch app | onClick={() => window.open(ZEPP_INSTALL_DOCS, '_blank', 'noopener,noreferrer')} |
| 83 | Row | Connect to my server | onClick={connectServer} |
| 91 | Row | Pair a watch | onClick={busy ? undefined : newCode} |
| 94 | Row | Server address | label / information |
| 95 | Button | Copy address | onClick={() => copy(address)} |
| 97 | Row | Pairing code | label / information |
| 99 | Button | Copy code | onClick={() => copy(pair.code)} |
| 106 | Button | Unpair | onClick={() => unlink(l.id)}>{t('Unpair')} |

### `views/ApiTokens.jsx` — 18 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 42 | Row | Could not reach your server | gate: {error && <Section>; onClick={load} |
| 44 | Row | dynamic / unlabeled | value={t('Copy')}; onClick={async () => { if (await copyText(address)) toast(t('Copied')) }} |
| 46 | Row | Step by step for Claude, ChatGPT and Gemini | onClick={() => { window.location.hash = '#/assistants' }} |
| 49 | Row | dynamic / unlabeled | onClick={() => open(tok)} |
| 51 | Row | New token | onClick={add} |
| 53 | Row | Revoke all tokens | gate: {tokens.length > 1 && <Section>; onClick={revokeAll} |
| 69 | Row | Starts with | value={<span translate="no">ogt_{tok.hint}…</span>} |
| 70 | Row | Made | value={fmtAgo(tok.created)} |
| 71 | Row | Last used | value={tok.used ? fmtAgo(tok.used) : t('Never used')} |
| 72 | Row | Ends | value={endsLabel(tok.exp)} |
| 75 | Button | Revoke | onClick={revoke}>{t('Revoke')}; disabled={busy} |
| 76 | Button | Done | onClick={close}>{t('Done')} |
| 105 | Button | Copy | onClick={async () => { if (await copyText(token)) toast(t('Copied')) }}>{t('Copy')} |
| 106 | Button | Done | onClick={close}>{t('Done')} |
| 113 | TextField | For example: Claude | value={name}; onChange={e => setName(e.target.value)} maxLength={40} |
| 119 | SelectRow | dynamic / unlabeled | value={scopes[c.id]}; onChange={v => { setScopes(s => ({ ...s, [c.id]: v })); setProblem(null) }}; options={opts.map(lv => ({ value: lv, label: levelLabel(lv) }))} |
| 124 | SelectRow | Ends | value={days}; onChange={setDays}; options={TOKEN_DAYS.map(d => ({ value: d, label: d === 365 ? t('After a year') : d ? t('After {0} days', d) : t('When you revoke it') } |
| 128 | Button | dynamic action | onClick={make}>{busy ? t('Making…') : t('Make token')}; disabled={busy} |

### `views/MyTrainer.jsx` — 23 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 32 | Row | dynamic / unlabeled | value={levelLabel('off')} |
| 33 | SelectRow | dynamic / unlabeled | value={scopes[cat] \|\| 'off'}; onChange={v => onChange({ ...scopes, [cat]: v })}; options={opts.map(lv => ({ value: lv, label: levelLabel(lv) }))} |
| 82 | Button | Connect | onClick={yes}>{t('Connect')}; disabled={busy \|\| nothing} |
| 84 | Button | Not now | onClick={no}; disabled={busy}>{t('Not now')} |
| 101 | Button | You are in this gym already. | onClick={close}>{t('Close')} |
| 110 | Button | Join | onClick={yes}>{t('Join')}; disabled={busy} |
| 112 | Button | Not now | onClick={close}; disabled={busy}>{t('Not now')} |
| 125 | Button | Take it | onClick={() => onAnswer(item, true)}>{t('Take it')} |
| 126 | Button | No thanks | onClick={() => onAnswer(item, false)}>{t('No thanks')} |
| 132 | Button | Stay connected | onClick={() => onAnswer(item, true)}>{t('Stay connected')} |
| 133 | Button | End it | onClick={() => onAnswer(item, false)}>{t('End it')} |
| 179 | Button | Close | onClick={close}>{t('Close')} |
| 225 | Row | Try again | gate: if (err && !d) return <Section footer={err}>; onClick={load} accessory="chevron" |
| 237 | TextField | dynamic / unlabeled | value={code} autoComplete="off" autoCapitalize="characters" spellCheck={false}; onChange={e => setCode(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') check() }} |
| 240 | Button | Check code | onClick={() => check()}>{t('Check code')}; disabled={busy \|\| !code.trim()} |
| 259 | Row | See what {0} sees | gate: {c.status === 'active' &&; onClick={() => preview(c)} |
| 260 | Row | Disconnect | onClick={() => disconnect(c, name)} |
| 266 | Row | What your trainers changed | value={t('Leave')}; onClick={() => leave(g)} |
| 271 | Row | dynamic / unlabeled | value={u.undoneAt ? t('Undone') : null}> |
| 275 | Button | Undo | gate: {!u.undoneAt &&; onClick={() => undo(u)}>{t('Undo')} |
| 280 | Row | Nothing here yet. | gate: {log && !log.length && |
| 281 | Row | dynamic / unlabeled | value={e.n > 1 ? '×' + e.n : null} |
| 283 | Row | Download my sharing record | onClick={download} |

### `views/GymReminder.jsx` — 28 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 88 | Row | Checking… | label / information |
| 131 | Row | Gym reminder | checked={config.on}; onChange={toggle}; disabled={busy} |
| 132 | Switch | Gym reminder | checked={config.on}; onChange={toggle}; disabled={busy} |
| 138 | Row | dynamic / unlabeled | value={g.off ? t('Off') : null} accessory="chevron"; onClick={() => edit(g)} |
| 141 | Row | Add a gym | gate: {!full &&; onClick={add} |
| 144 | Row | Only between certain hours | checked={!!win}; onChange={v => save({ ...config, window: v ? { ...DEFAULT_WINDOW } : null })} |
| 145 | Switch | Only between certain hours | checked={!!win}; onChange={v => save({ ...config, window: v ? { ...DEFAULT_WINDOW } : null })} |
| 147 | Row | From | gate: {win &&; value={win.from}; onChange={e => e.target.value && setWin({ from: e.target.value })} |
| 148 | input | From | value={win.from}; onChange={e => e.target.value && setWin({ from: e.target.value })} |
| 150 | Row | Until | gate: {win &&; value={win.to}; onChange={e => e.target.value && setWin({ to: e.target.value })} |
| 151 | input | Until | value={win.to}; onChange={e => e.target.value && setWin({ to: e.target.value })} |
| 157 | Row | Location access | value={permLabel(perm)}; onClick={perm.background === 'granted' ? undefined : () => openAppSettings()} |
| 164 | Row | Quick arrival check | value={perm.quick === 'granted' ? t('On') : t('Off')}; onClick={perm.quick === 'granted' ? undefined : () => openAppSettings()} |
| 236 | Row | The search didn’t answer. Try again in a moment. | gate: : status === 'error' && !hits?.length ? |
| 237 | Row | Searching… | gate: : hits === null ? |
| 238 | Row | Searching… | gate: : !hits.length ? (status === 'busy' ? |
| 239 | Row | dynamic / unlabeled | onClick={() => pick(h)} |
| 248 | Row | Current location | onClick={here}; value={q}; onChange={e => setQ(e.target.value)} onClear={() => setQ('')} autoFocus |
| 260 | Row | Current location | onClick={here} |
| 363 | input | Name | value={gym.name} maxLength={60} placeholder={t('My gym')}; onChange={e => set({ name: e.target.value })} |
| 366 | Row | Remind me here | checked={!gym.off}; onChange={v => set({ off: !v })} |
| 367 | Switch | Remind me here | checked={!gym.off}; onChange={v => set({ off: !v })} |
| 373 | SelectRow | Equipment here | value={gymsOf(S).some(p => p.id === gym.equip) ? gym.equip : ''}; onChange={v => set({ equip: v \|\| '' })}; options={[{ value: '', label: t('Don’t switch') }, ...gymsOf(S).map(p => ({ value: p.id, label: gymLabel(p) }))]} |
| 379 | Segmented | dynamic / unlabeled | value={gym.radius}; onChange={v => set({ radius: v })}; options={radii.map(r => ({ value: r, label: <span |
| 385 | input | Notification text | value={gym.text} maxLength={120} placeholder={statusOf(null).body}; onChange={e => set({ text: e.target.value })} |
| 390 | Button | Save | onClick={save}; disabled={!pos}>{t('Save')} |
| 393 | Row | dynamic / unlabeled | onClick={mapsLink} |
| 396 | Row | Remove | onClick={remove} |

### `views/NetworkLog.jsx` — 2 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 36 | Row | Network log | value={String(log.total)} accessory="chevron"; onClick={() => nav('/settings/network')} |
| 62 | Row | Last at {0} | value={String(h.count)} |

### `views/CoachSetup.jsx` — 19 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 252 | Row | Use your Claude, ChatGPT or Gemini plan | onClick={() => nav('/assistants')} |
| 257 | Row | Use my self-hosted openGym | onClick={() => { if (!user \|\| serverHasCoach) useServer(); else setChoice('server') }} |
| 260 | Row | Bring my own API key | onClick={() => setChoice('byok')}; onClick={() => pick(c)}>; disabled={busy} aria-pressed={card === c.id} |
| 285 | Row | Find it for me | onClick={busy ? undefined : findLocal} |
| 287 | Row | dynamic / unlabeled | onClick={() => useFound(f)} |
| 302 | TextField | dynamic / unlabeled | value={baseUrl} placeholder="https://ollama.example.com" inputMode="url" autoCapitalize="none" autoCorrect="off"; onChange={e => setBaseUrl(e.target.value)} |
| 309 | Button | Sign in with OpenRouter | onClick={signInOpenRouter}>{t('Sign in with OpenRouter')}; disabled={busy} |
| 310 | Button | Paste a code instead | onClick={pasteInstead}>{t('Paste a code instead')}; disabled={busy} |
| 313 | TextField | Code from OpenRouter | value={orCode} placeholder={t('Code from OpenRouter')} autoCapitalize="none" autoCorrect="off"; onChange={e => setOrCode(e.target.value)} |
| 314 | Button | Use code | onClick={redeemOpenRouter}>{t('Use code')}; disabled={busy \|\| !orCode.trim()} |
| 320 | TextField | dynamic / unlabeled | value={key} type="password" placeholder={hasKey ? '••••••••  ' + t('(saved)') : (meta.keyPlaceholder \|\| 'sk-…')} autoCapitalize="none; onChange={e => onKey(e.target.value)} |
| 328 | Row | dynamic / unlabeled | gate: {meta.keyUrl &&; onClick={() => window.open(meta.keyUrl, '_blank', 'noopener')} |
| 329 | Row | Got Claude Max? Your plan includes monthly API credits: create a key here | gate: {provider === 'anthropic' &&; onClick={() => window.open('https://platform.claude.com/settings/keys', '_blank', 'noopener')} |
| 331 | Row | Paste the key | onClick={busy ? undefined : pasteKey} |
| 378 | Button | Test it | gate: ?; onClick={prepare}>{t('Test it')}; disabled={busy} |
| 379 | Button | Save and use the Coach | onClick={save}>{t('Save and use the Coach')}; disabled={busy} |
| 380 | Button | Test it | gate: {models &&; onClick={prepare}>{t('Test it')}; disabled={busy} |
| 387 | Row | Turn the Coach off on this phone | onClick={turnOff} |
| 404 | TextField | dynamic / unlabeled | value={value}; min={min}; max={max}; onChange={e => onChange(e.target.value)} onBlur={onCommit} |

### `components/VoiceSettings.jsx` — 22 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 70 | Row | Default voice | onClick={() => pick('')} |
| 71 | Row | dynamic / unlabeled | onClick={() => pick(v.id)} |
| 76 | Button | Done | onClick={close}>{t('Done')} |
| 113 | Row | dynamic / unlabeled | onClick={() => sayIt(l)} |
| 114 | Row | Nothing said here in this style. | gate: {!lines.length && |
| 115 | Row | They become your own lines, for every moment. | onClick={makeOwn} |
| 122 | TextField | Line {0} | value={l} maxLength={LINE_MAX}; onChange={e => commit(draft.map((x, j) => (j === i ? e.target.value : x)))} |
| 124 | Button | Hear it | onClick={() => sayIt(l)}; disabled={!l.trim()} |
| 125 | Button | Remove line {0} | onClick={() => commit(draft.filter((_, j) => j !== i))} |
| 127 | Row | Add a line | gate: {draft.length < LINES_MAX &&; onClick={() => setDraft([...draft, ''])} |
| 199 | Button | Remove {0} | onClick={() => { update(s => { removeVoiceClip(s, c.id) }); toast(t('Clip removed.')) }} |
| 202 | Row | Stop recording | gate: ?; onClick={stopRec} |
| 203 | Row | dynamic / unlabeled | onClick={() => { if (!busy) startRec() }} |
| 206 | Row | Pick an audio file | gate: {!full && !rec &&; onClick={() => { if (!busy) file.current?.click() }}; onChange={onFile} data-voice-clip-input |
| 208 | input | dynamic / unlabeled | onChange={onFile} data-voice-clip-input |
| 218 | Button | Done | onClick={close}>{t('Done')} |
| 247 | Row | Voice | value={curVoice ? voiceLabel(curVoice) : t('Default voice')} accessory="chevron"; onClick={() => { if (voices) useUI.getState().openSheet(close => <VoiceSheet close={close} voices={voices}; value={speechRateNum(S)} set={setSpeechRate} low={t('Slower')} high={t('Faster')}; value={speechPitchNum(S)} set={setSpeechPitch} low={t('Lower')} high={t('Higher')} |
| 249 | SliderRow | Speed | value={speechRateNum(S)} set={setSpeechRate} low={t('Slower')} high={t('Faster')} |
| 250 | SliderRow | Pitch | value={speechPitchNum(S)} set={setSpeechPitch} low={t('Lower')} high={t('Higher')} |
| 251 | Row | Try it | onClick={() => { sayIt(sampleCue(S.unit)); speak(sampleLine(S), { ...voiceOpts(S) }) }} |
| 254 | Row | Moments | onClick={() => pickStyle(id)} |
| 260 | Row | dynamic / unlabeled | onClick={() => momentSheet(m)} |

### `components/LiveWidgetSettings.jsx` — 40 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 202 | Row | dynamic / unlabeled | onClick={busy \|\| !ready ? undefined : on ? stop : start} |
| 236 | Row | Allow notifications | value={word(status?.allowed)} accessory="chevron"; onClick={() => openAppSettings()} |
| 240 | Row | Allow Live Activities | value={word(status?.supported)} accessory="chevron"; onClick={() => openAppSettings()} |
| 242 | Row | Allow it on a locked phone | label / information |
| 243 | Row | Leave the app | gate: {status?.island && |
| 244 | Row | Gone after a swipe or a very long session | label / information |
| 247 | Button | Done | onClick={close}>{t('Done')} |
| 258 | Row | dynamic / unlabeled | checked={checked}; onChange={onChange} |
| 259 | Switch | dynamic / unlabeled | checked={checked}; onChange={onChange} |
| 318 | Row | Live widget | gate: {!tooOld &&; checked={!off}; onChange={master}; disabled={!status} |
| 319 | Switch | Live widget | checked={!off}; onChange={master}; disabled={!status} |
| 321 | Row | This needs iOS 17 or later. This iPhone is on an older version. | gate: {blocked === 'old' && |
| 322 | Row | Live Activities are off for openGym. Turn them on in the iPhone’s Settings. | gate: {blocked === 'ios' &&; onClick={() => openAppSettings()} |
| 324 | Row | Notifications are off for openGym, so Android has nowhere to show this. | gate: {blocked === 'android' &&; onClick={() => allowNotifications(recheck)}; value={shown}; onChange={setSurface} ariaLabelledby={ids.on}; options={surfaces.map(x => ({ value: x.id, label: x.label() }))}; value={sample}; onChange={setSample} ariaLabelledby={ids.moment} |
| 332 | Segmented | dynamic / unlabeled | value={shown}; onChange={setSurface} ariaLabelledby={ids.on}; options={surfaces.map(x => ({ value: x.id, label: x.label() }))} |
| 338 | Segmented | dynamic / unlabeled | value={sample}; onChange={setSample} ariaLabelledby={ids.moment}; options={moments.map(id => ({ value: id, label: sampleLabel(id) }))} |
| 346 | Segmented | dynamic / unlabeled | value={G.look}; onChange={v => { set(g => { g.look = v }); jump('look') }}; options={[{ value: 'clean', label: t('Clean') }, { value: 'detailed', label: t('Detailed') }]}; choices: clean,detailed |
| 352 | Opt | Weight and reps | checked={G.buttons.adjust}; onChange={sw('buttons', 'adjust')} |
| 355 | Opt | Next exercise | checked={G.buttons.nextEx}; onChange={sw('buttons', 'nextEx')} |
| 357 | Opt | Pause | checked={G.buttons.pause}; onChange={sw('buttons', 'pause')} |
| 359 | Opt | Effort | gate: {effortOn &&; checked={G.show.effort}; onChange={sw('show', 'effort')} |
| 361 | Opt | Record hints | gate: {recordHintsOn(S) &&; checked={G.show.record}; onChange={sw('show', 'record')} |
| 364 | Opt | Exercise picture | checked={G.show.picture}; onChange={sw('show', 'picture')} |
| 369 | Opt | What’s next | checked={G.show.next}; onChange={sw('show', 'next')} |
| 372 | Opt | +15 s on rests | gate: {!android &&; checked={G.buttons.addRest}; onChange={sw('buttons', 'addRest')} |
| 377 | Opt | Heart rate | checked={G.show.heart}; onChange={sw('show', 'heart')} |
| 379 | Opt | Calories | checked={G.show.calories}; onChange={sw('show', 'calories')} |
| 381 | Opt | Time since start | checked={G.show.elapsed}; onChange={sw('show', 'elapsed')} |
| 387 | Row | Show a strip in the workout | checked={G.card}; onChange={v => set(g => { g.card = v })} |
| 388 | Switch | Show a strip in the workout | checked={G.card}; onChange={v => set(g => { g.card = v })} |
| 394 | Row | Per exercise type | value={own.length ? own.map(kindName).join(', ') : undefined} accessory="chevron"; onClick={() => open('live-custom')} |
| 396 | Row | Not showing up? | gate: {MOBILE &&; onClick={() => openLiveHelp(os)} |
| 397 | Row | Back to the defaults | gate: {!isDefaultGlance(G) &&; onClick={reset} |
| 429 | Row | dynamic / unlabeled | checked={checked}; onChange={onChange} |
| 430 | Switch | dynamic / unlabeled | checked={checked}; onChange={onChange} |
| 472 | Segmented | dynamic / unlabeled | value={kind}; onChange={setKind}; options={KINDS.map(k => ({ value: k, label: kindName(k) }))} |
| 478 | Row | Own setup for {0} | checked={own}; onChange={setOwn} |
| 479 | Switch | Own setup for {0} | checked={own}; onChange={setOwn} |
| 487 | Pick | dynamic / unlabeled | checked={on}; onChange={() => set(x => ({ ...x, d: toggle(x.d, k) }))} |
| 493 | Pick | dynamic / unlabeled | checked={on}; onChange={() => set(x => ({ ...x, b: toggle(x.b, k) }))} |

### `components/WebDavBackup.jsx` — 13 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 66 | Button | Done | onClick={close}>{t('Done')} |
| 104 | TextField | dynamic / unlabeled | value={url}; onChange={e => setUrl(e.target.value)} |
| 108 | TextField | dynamic / unlabeled | value={user}; onChange={e => setUser(e.target.value)} |
| 110 | TextField | dynamic / unlabeled | value={pass}; onChange={e => setPass(e.target.value)} |
| 114 | Button | dynamic action | onClick={save}>{busy ? t('Checking…') : t('Connect')}; disabled={busy \|\| !url \|\| !!problem} |
| 116 | Button | How to set it up | onClick={() => window.open(WEBDAV_DOCS, '_blank', 'noopener')}>{t('How to set it up')} |
| 118 | Button | dynamic action | onClick={close}>{cfg ? t('Cancel') : t('Done')} |
| 149 | Row | Back up every day | checked={cfg.daily}; onChange={v => saveConfig({ ...cfg, daily: v })} |
| 150 | Switch | Back up every day | checked={cfg.daily}; onChange={v => saveConfig({ ...cfg, daily: v })} |
| 163 | Button | Done | onClick={close}>{t('Done')} |
| 186 | Row | dynamic / unlabeled | value={busy === b.name ? t('Loading…') : null}; onClick={busy ? undefined : () => pick(b)} |
| 191 | Button | Cancel | onClick={close}>{t('Cancel')} |
| 199 | Row | Back up to WebDAV | onClick={webdavSheet} |

### `components/CalendarFeed.jsx` — 9 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 42 | Button | Could not reach your server | onClick={close}>{t('Done')} |
| 45 | Row | Show finished workouts too | checked={done}; disabled={busy}; onChange={v => { setDone(v); if (feed.on) apply(() => setCalendar({ done: v })) }} |
| 46 | Switch | Show finished workouts too | checked={done}; disabled={busy}; onChange={v => { setDone(v); if (feed.on) apply(() => setCalendar({ done: v })) }} |
| 54 | Button | Make my calendar link | onClick={() => apply(() => setCalendar({ done }))}>{t('Make my calendar link')}; disabled={busy} |
| 56 | Button | How to set it up | onClick={() => window.open(CALENDAR_DOCS, '_blank', 'noopener')}>{t('How to set it up')} |
| 58 | Button | Done | onClick={close}>{t('Done')} |
| 68 | Button | Copy link | onClick={copy}>{t('Copy link')} |
| 69 | Button | Open in my calendar app | onClick={() => { window.location.href = webcalUrl(feed.url) }}>{t('Open in my calendar app')} |
| 86 | Button | Done | onClick={close}>{t('Done')} |

### `components/SisterApps.jsx` — 14 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 66 | TextField | dynamic / unlabeled | value={url}; onChange={e => setUrl(e.target.value)} |
| 69 | TextField | dynamic / unlabeled | value={code}; onChange={e => setCode(e.target.value)} |
| 73 | Button | dynamic action | onClick={go}>{busy ? t('Checking…') : t('Link')}; disabled={busy \|\| !cleanUrl(url) \|\| !code.trim()} |
| 75 | Button | Cancel | onClick={close}>{t('Cancel')} |
| 96 | Row | Linked to {0} | label / information |
| 97 | Row | Last read | value={l.at ? fmtAgo(l.at) : t('Not yet')} |
| 98 | Row | dynamic / unlabeled | gate: {l.error &&; onClick={now}; disabled={busy}>{t('Retry')}</button> |
| 103 | Row | Performance report | checked={l.show.report !== false}; onChange={v => setShown('report', v)} |
| 104 | Switch | Performance report | checked={l.show.report !== false}; onChange={v => setShown('report', v)} |
| 106 | Row | Your month | checked={l.show.story !== false}; onChange={v => setShown('story', v)} |
| 107 | Switch | Your month | checked={l.show.story !== false}; onChange={v => setShown('story', v)} |
| 109 | Row | Fasting window on Home | checked={l.show.home !== false}; onChange={v => setShown('home', v)} |
| 110 | Switch | Fasting window on Home | checked={l.show.home !== false}; onChange={v => setShown('home', v)} |
| 113 | Button | dynamic action | onClick={now}>{busy ? t('Checking…') : t('Read now')}; disabled={busy} |

### `components/ReminderSounds.jsx` — 3 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 49 | Row | openGym sounds | onClick={onClick} |
| 67 | Button | Done | onClick={close}>{t('Done')} |
| 80 | Row | dynamic / unlabeled | value={choiceName(S, reminderSoundOf(S, k))} accessory="chevron"; onClick={() => soundSheet(k)} |

### `components/BackupFolderRow.jsx` — 3 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 50 | Row | Backup folder | onClick={choose} |
| 52 | Row | dynamic / unlabeled | gate: {folder.lost && |
| 56 | Row | Use default folder | gate: {(folder.uri \|\| folder.lost) &&; onClick={useDefault} |

### `components/NewExDefaultsSheet.jsx` — 5 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 27 | Stepper | Sets | value={d.sets}; onChange={v => setD(x => ({ ...x, sets: v }))}; min={1}; max={10} decimal={false} |
| 28 | Stepper | Reps | value={d.reps}; onChange={v => setD(x => ({ ...x, reps: v }))}; min={1}; max={50} decimal={false} |
| 29 | Stepper | Seconds for a hold | value={d.sec}; onChange={v => setD(x => ({ ...x, sec: v }))}; min={5}; max={600} decimal={false}; step={5} |
| 32 | Button | Save | onClick={save}>{t('Save')} |
| 33 | Button | Back to 3 × 10 | gate: {!plain &&; onClick={() => setD({ ...NEW_EX_DEFAULTS })}>{t('Back to 3 × 10')} |

### `components/WarmupRampSheet.jsx` — 2 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 41 | Button | Save | onClick={save}>{t('Save')} |
| 42 | Button | Back to the built-in ramp | gate: {saved.length > 0 &&; onClick={reset}>{t('Back to the built-in ramp')} |

### `components/PageLayout.jsx` — 5 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 71 | Button | Customize | onClick={() => layoutSheet(page)}>{t('Customize')} |
| 104 | Segmented | dynamic / unlabeled | value={state}; onChange={v => update(s => { setCardState(s, page, c.id, v) })}; options={STATES()} |
| 149 | Switch | dynamic / unlabeled | checked={linkShown(S, l.id)}; onChange={v => update(s => { setLinkShown(s, l.id, v) })} |
| 171 | Button | Done | onClick={close}>{t('Done')} |
| 172 | Button | Reset | gate: {isCustom(S, page) && <><div style={{ height: 8 }} />; onClick={() => update(s => { resetLayout(s, page) })}>{t('Reset')} |

### `components/WeeklySets.jsx` — 3 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 44 | Stepper | {0}: low end | value={lo}; min={0}; max={TARGET_MAX} decimal={false}; step={1}; onChange={v => set(slug, [v, Math.max(v, hi)])} |
| 47 | Stepper | {0}: high end | value={hi}; min={0}; max={TARGET_MAX} decimal={false}; step={1}; onChange={v => set(slug, [Math.min(lo, v), v])} |
| 52 | Button | Back to the defaults | gate: {own && <><div style={{ height: 12 }} />; onClick={() => update(s => { delete s.muscleTargets })}>{t('Back to the defaults')} |

### `components/StrengthLevel.jsx` — 5 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 75 | Button | About you | onClick={aboutYouSheet}>{t('About you')} |
| 82 | Button | dynamic action | gate: {rows.length > LEVEL_ROWS &&; onClick={() => setAll(v => !v)}>{t(all ? 'Show less' : 'Show more')} |
| 99 | Segmented | dynamic / unlabeled | options={[{ value: '', label: t('Not set') }, { value: 'female', label: t('Female') }, { value: 'male', label: t('Male') }]}; choices: female,male; value={sexOf(S) \|\| ''}; onChange={v => update(s => { if (v) s.sex = v; else delete s.sex })} |
| 106 | Stepper | Year of birth | value={born ?? year - 30}; min={1920}; max={year - 10} decimal={false}; step={1}; onChange={v => update(s => { s.birthYear = Math.round(v) })} |
| 108 | Button | Clear | gate: {born &&; onClick={() => update(s => { delete s.birthYear })}>{t('Clear')} |

### `components/ReportSheet.jsx` — 4 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 37 | Segmented | dynamic / unlabeled | value={range}; onChange={setRange}; options={[; choices: 7d; choices: 4w; choices: 3m; choices: custom |
| 44 | Row | From | value={from}; onChange={setFrom} label={t('From')}; max={to \|\| today} |
| 46 | Row | To | value={to}; onChange={setTo} label={t('To')}; min={from}; max={today} |
| 53 | Button | Create PDF | onClick={make}>{t('Create PDF')} |

### `components/CsvExportSheet.jsx` — 5 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 45 | Segmented | dynamic / unlabeled | value={range}; onChange={setRange}; options={[; choices: all; choices: 3m; choices: 4w; choices: custom |
| 52 | Row | From | value={from}; onChange={setFrom} label={t('From')}; max={to \|\| today} |
| 54 | Row | To | value={to}; onChange={setTo} label={t('To')}; min={from}; max={today} |
| 61 | Button | Workouts (CSV) | onClick={() => save('workouts')}>{t('Workouts (CSV)')} |
| 65 | Button | Body weight & measurements (CSV) | onClick={() => save('body')}>{t('Body weight & measurements (CSV)')} |

### `components/VoiceShortcuts.jsx` — 8 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 21 | Row | Start workout | label / information |
| 22 | Row | Log body weight | label / information |
| 23 | Row | Stats | label / information |
| 30 | Row | “Start my workout in openGym” | label / information |
| 31 | Row | “Log my weight in openGym” | label / information |
| 32 | Row | “What’s my workout today in openGym” | label / information |
| 33 | Row | “How’s my streak in openGym” | label / information |
| 37 | Button | Done | onClick={close}>{t('Done')} |

### `sheets.jsx` — 16 static occurrences

| line | component | label | state / picker / action evidence |
|---:|---|---|---|
| 1360 | Stepper | pairs | value={pairsOf(st, w)}; onChange={n => setPairs(w, n)}; step={1} decimal={false} unit={t('pairs')} |
| 1368 | Button | Add | onClick={addSize} style={{ flex: '0 0 auto', width: 'auto' }}>{t('Add')} |
| 1373 | Button | Back to the standard set | gate: {own &&; onClick={reset} style={{ marginBottom: 8 }}>{t('Back to the standard set')} |
| 1374 | Button | Done | onClick={close}>{t('Done')} |
| 1408 | Row | I own no dumbbells | checked={none}; onChange={setNone} |
| 1409 | Switch | dynamic / unlabeled | checked={none}; onChange={setNone} |
| 1422 | Button | Add | onClick={add} style={{ flex: '0 0 auto', width: 'auto' }}>{t('Add')} |
| 1425 | Button | dynamic action | onClick={() => save(preset)} style={{ marginBottom: 8 }}> |
| 1428 | Button | Clear the list | gate: {list.length > 0 &&; onClick={() => save([])} style={{ marginBottom: 8 }}>{t('Clear the list')} |
| 1430 | Button | Done | onClick={close}>{t('Done')} |
| 1456 | Stepper | dynamic / unlabeled | value={w}; onChange={v => set(eq, v)}; step={unit === 'lb' ? 5 : 2.5} |
| 1467 | Button | Back to the standard bars | gate: {any &&; onClick={() => update(s => { s.barDefaults = withStandardBars({ unit, barDefaults: s.barDefaults }); if (!Object.keys(s.barDefaults).le |
| 1468 | Button | Done | onClick={close}>{t('Done')} |
| 2441 | TextField | Profile name | label / information |
| 2449 | Row | Machines | onClick={openMachines} |
| 2460 | Button | Save | onClick={save}>{t('Save')} |

**Index counts:** 585 source component occurrences across 28 files; multiple occurrences can describe one UI interaction (Row and Switch), and map/branches can expand/hide at runtime. Therefore this is not a count of unique actionable visible controls.

### Additional account interactions traced beyond primary row index

* `components/Avatar.jsx:71–90,231–244`: choose camera/library image or preset icon, crop/zoom (keyboard support), remove picture, pin profile badges if motivation on.
* `components/ServerSync.jsx:265–307,329+`: current server hostname, signed-in name, sync status/owed changes and retry, Sync now; mobile pair again, web sign in again after auth error; another account's retained changes can be exported as JSON/ZIP to prevent data loss if account/server unavailable. Cloudflare Access in mobile opens `views/MobileOnboarding.jsx:57–100` CfAccessSheet (service token client ID/secret stored in phone secure storage; only for reaching server behind Access). **Not** OpenGym's identity/sign-up architecture, and not an argument to expose a service token to FitAtlas browser clients.
* `components/Passkeys.jsx:74–200,210–293`: list passkeys, rename up to40 chars, add with owner proof, remove with owner proof except last way in; removal does not end old sessions—sign out everywhere separately. Add another device one-time code + copy link, regenerate expired code; PairSheet separate phone pairing.
* `components/OidcAccount.jsx:22–100`: signed-in config-enabled OIDC sign-in provider link/unlink, state/return/error handling, independent passkey/password proof and last way in constraints.
* `components/PasswordAuth.jsx:23–31,91–225,239–503`: password sign in/register/reset flow (minimum 10, email normalized), owner confirmation via configured provider/passkey/password, Password change/reset and sign-in email editing, continue/back/cancel and error states. Signup invite conditions in register. No claim that the same server enables all options.
* `lib/speech.js:21–44`: speed and pitch 0.5..2, default1; speed numeric speechRateN plus legacy slow/normal/fast sync fields, previous values 0.8/1/1.25; pitch speechPitch; selected voice is locally cached in og_speech_voice; S.prefs.voice can sync the selection per android/ios/web platform (lib/device-prefs-sync.js:1–70). S.prefs.display also synchronizes motion/text preferences; device capability remains local.
* `lib/rest-sounds.js:8–32`: 6 built-in IDs chime,classic,bell,beep,whistle,soft; normalized selection default chime; no need to reproduce original tones for independent product requirements.
* `components/WarmupRampSheet.jsx:20–42`: custom ramp global `S.warmupRamp`, max5 rows from `lib/warmup-ramp.js:34`, normalized rows (invalid dropped); reset deletes override; Auto scales work weight, bar row skipped if bar absent, per-exercise own ramp preserved.

## ۶. Independent evidence/test matrix and unresolved coverage

| Scope | Source coverage | Runtime/validation status | Remaining verification |
|---|---|---|---|
| 31 settings registry + nested route gates | all 31 inspected and described; 585 occurrences index plus account appendix | source-only; not all branches executed | matrix per web guest/auth/demo, iOS, Android regular/offline/F-Droid |
| Module 13 defaults, presets, persistence | exact map/preset/legacy and server gates verified | source-only; no destructive toggle in real account | multi-device merging, queued jobs during disabled, reload/back, module-off search |
| Main training settings | explicit state/switch/defaults/overrides/picker values mapped | source-only | test active session layouts, rest/holds, history and routine override precedence |
| Rich nested settings | settings sheets, profile/login/backup/health/weigh-in controls cross-referenced | some nested custom controls/helpers enumerated but **not** exhaustive event traces | keyboard accessibility, localized text fit, custom media cap, import previews/error branches |
| Store/persistence | profile settings, legacy/fresh, device-only and account/server data distinguished | no test suite execution | verify sync merge on simultaneous edits, migrations, failed restore non-loss |
| Native OS | bridges/gates/read flags/config inspected | **not tested on physical iOS, Android, Wear OS, Garmin, Zepp** | permissions revoke/regrant, notification while locks, geofence reboot, haptics, Health write/read/delete |
| External providers | integration cards, token/consent/calendar/webhook/Strava/openNutrition data control and side effects source-confirmed | no live signing in, third-party API credentials, or delivery | provider quotas, expired token, error replay, offline, OAuth, private calendar token leak/revoke |
| Security/privacy | account scope UI and selected backend guards inspected | no penetration test, legal/privacy or compliance certification | verify authorization server-side especially token/coach/trainer and media, SSRF tests, provider credential storage, delete and consent |
| Visual design | components and icons/tints registry evidence | no exact all native screen visual snapshots | responsive screenshots per platform and RTL; do not copy proprietary UI |
| Reuse and license | original project documented separately in phase1 | not relicensing assets, no copied binaries | check each third-party illustration, font, animation and dataset origin/terms before reuse |

**Test evidence in repository tree, not test results.** Pinned tree contains numerous settings specs including `frontend/src/views/settings-pages.test.jsx`, `settings-pages.offline.test.js`, `settings-search.subscription.test.js`; settings-specific `Settings.account-id.test.jsx`, `Settings.passkeys.test.jsx`, `Settings.password.test.jsx`, `Settings.server-sync.test.jsx`, `Settings.health.test.jsx`, `Settings.push.test.jsx`, `Settings.reset.test.jsx`, `Settings.schedule.test.jsx`, `Settings.weight-step.test.jsx`, `Settings.workoutview.test.jsx`; `Modules.test.jsx`, `Modules.garmin.test.jsx`, `Home.modules.test.jsx`, `Stats.modules.test.jsx`, `frontend/src/lib/modules.test.js`, `sync-modules.test.js`; `frontend/src/components/LiveWidgetSettings.test.jsx`, `VoiceSettings.test.jsx`, `WebDavBackup.test.jsx`, `CalendarFeed.test.jsx`; `frontend/src/lib/gym-reminder.test.js`, `health-sync.durable.test.js`, `health-sync.read.test.js`, `watch-settings.test.js`, `watch-sync.protocol.test.js`, `sharing-scopes.test.js`, `sister-nutrition.test.js`; `api/test/server-integrations.test.js`, `server-calendar.test.js`, `server-watch-relay.test.js`. Tests exist in upstream tree; test sources not part of selected local source extraction here and tests not executed. Their existence must not be described as passed. 

**Final independent conclusion:** Settings coverage now reaches all registry routes with detailed behavioral source trace, including varied UI states/defaults and two-level components; gaps are runtime/platform and full transitive event trace, not unidentified registry pages. This is not a proof of pixel-equivalent design, complete test coverage or production readiness. Product reuse should preserve interaction semantics, data ownership, options and error handling while authoring a distinct UI and checking licenses. No source file or production data mutated.

**Additional independent verification — Look display controls:** `components/DisplayRows.jsx:68–86`, `Settings.jsx:1145–1146`, `lib/display-prefs.js` and `device-prefs-sync.js`: Motion system/less (default system; less reduces animation), text size smallest=.82, small=.9, default=system scale or 1, large=1.12, larger=1.25, largest=1.4. Preview applies instantly; Done closes. savePrefs writes S.prefs.display and local cache. These preference values may sync per platform rather than remaining strictly device-only. Source inspected, runtime not exercised.

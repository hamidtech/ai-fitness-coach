# 16 — UI/UX interaction architecture, states, accessibility and design validation (second pass)

Source: frontend/src/App.jsx, index.css, views, components, sheets.jsx and lib utilities, pinned `1160bc003c7f568482331a089dcba18e6a472036`. [02](02-Design-System-and-Assets.md) gives exact brand/material/token inventory, [10](10-Evidence-and-Acceptance.md) prior 10 actual demo screenshots, [12](12-Settings-Interaction-Register.md) controls for every Settings route. This pass is **source-based**, plus calculated color ratios below; no new screenshot or comprehensive browser/assistive-device run. Preserve a distinctly original visual language for FitAtlas rather than copying OpenGym screens.

## 1. Navigation model — why this differs from a simple dashboard with forms
Source App.jsx:403–442, components/TabBar.jsx.
- Primary navigation peers: Home, Plan, Start, Stats, Exercises. Start changes behavior based on live session, today's routine(s), separated daily sessions and user ask setting. Long press threshold **450 ms** opens picker only without live session; pointer cancel/leave clears hold. A live session away from workout shows elapsed time and an accessible Resume label. Backfill/edit session does not display live timer. This is a persistent action model, not a miscellaneous center Settings button.
- Tab switch uses history replace, not a stack push for same-level tabs. Retap scrolls top. History/structural balance/tools/progress photos/measurements map to Stats; Settings/check-in/trainer to Home; muscles maps to Library or Stats according to entry context.
- Settings is independent route (/settings, /settings/:page), whereas sheets are contextual operations, not the entire product. Plan routine and program editor own routes; conditional routes for body, check-in, coach, community; admin route user.admin gate, trainer route user gate (actual permission by backend). Unknown route redirects Home.
- Origin and history context (page-motion, nav, back, scroll-top, edge-swipe-back) must be separated from data state; a critical task like running workout should continue independently of navigation.
- Desktop wide view max 1080px at ≥1000, narrow content 640px, trainer dashboard 1180px. Deliberate phone-first centering; not an instruction to reproduce layout or branding.

## 2. Interaction surface register (source locators, not all live-tested)
| Surface | UI pattern / task | State/edge that matters | Sources |
|---|---|---|---|
| Home | calendar/day context, next session and summary | completed, skipped, rest, no program, offline | views/Home, StreakCalendar, LiveCard, DailyFormCard |
| Tab navigation | peer tabs, active/start restoration | long hold vs tap, already running, edited historical, connection dot | components/TabBar, lib/scroll-top |
| Plan | routine and week scheduling/queue | empty/folder/order/multi-routine/rest | views/Plan, RoutineFolder, QueueRow, lib/day-sessions |
| Routine edit | multi-field exercise config, stepper, swap | set mode and progression change targets, not historic logs | views/RoutineEdit, components/Stepper, WorkoutChips |
| Programs | cycle and progression | schedule and stage; programme routes unconditional (App.jsx:410–411) | views/Programmes |
| Session chooser | contextual picker before launch | no plan, multiple sessions, combined/separate | components/StartSheets, SessionBuilder |
| Active workout | structured set rows, last/target/actual, done toggle | incomplete, paused, active exercise, edit/backfill | views/Workout, WorkoutScrollAnchor |
| Focus workout | exercise-first mode | motion, media and numeric state remain tied to active session | views/FocusView, LayoutPick, FocusView.css |
| Stepper/direct entry | visible units, manual numeric change | locale decimal, zero, blank, bounds, focus, keyboard | components/Stepper, CSS .stp, set model |
| Multiple set types | compact row/chip | warm-up/drop/cluster, per-side, duration/cardio vs weight/reps | views/Workout, WarmupConfig, WarmupRampSheet, CardioEffortChip |
| Superset/circuit | grouped exercise/session step | complete/skip/timed transitions | CircuitCard, CircuitPlayer, lib/circuit.js |
| Rest clock | persistent timer, flash, audio/haptics | stop/extend/background/reduced motion | RestTimer, TimerFlash, store/useUI |
| Set media | recording/photo/video in context | unsupported platform, permission denied, missing/fallback, sensitive content | SetRecord, SetVideo, WorkoutMedia |
| Reorder/delete | direct swipe and drag, undo/confirmation | gesture conflict with scroll and non-touch alternative | SwipeRow, SwipeCards, Plan, lib/drag-scroll |
| Finish | completed rows, session summary, edit name/note | unfinished set/exercise, prior target frozen | views/Workout, lib/finish-workout.ts |
| History | grouped chronological records | correction, backfill date, deletion and explicit confirmation | views/History, DeleteWorkouts, lib/backfill |
| Exercise library | searchable catalog, equipment/body/muscle filters | canonical ID/alias, localization, no matches, media fallback | views/Library, ExerciseAliases, ExerciseViewToggle |
| Custom exercise | add media/aliases/info | file permission, malformed/upload failed, identity collision | CustomMedia, OwnExerciseMedia, CustomMediaField |
| Muscle map | front/back visual targets and alternate analysis modes | select muscle, mode, color semantics, textual value, gender illustration | BodyMap, MiniBodyMap, MuscleExplorer, views/Muscles |
| Session muscle map | aggregate workout muscle workload | no completed entries, warm-up count, weighting | SessionMuscles, lib/muscles.ts |
| Stats | long analytic page, chart and sticky section anchor | no data, partial data, range settings | views/Stats, Heatmap, WeeklySets, LineChart |
| Strength/balance | level and comparative feedback | relative cohorts, sparse history, not clinical score | StrengthLevel, views/StructuralBalance |
| Recovery | estimates, muscle selection and explanation | missing records, estimated vs measured distinction | RecoverySheet, RecoveryHint |
| Measurements | logged values, chart/trend | date, units, blank vs zero, historical edit | views/Measurements, MeasurementsCard, HealthBodyCard |
| Progress photos | compare and crop/zoom | missing reference, upload, privacy, permissions, keyboard slider | views/ProgressPhotos, PhotoCompare, PhotoCamera |
| Check-in | gym card/barcode, optional route | local permission, private barcode, hidden gym | views/CheckIn, ScanCode, CameraScan, GymHiddenLine |
| Journal/day form | text/numerical day records | draft/visibility, date, optional answers | views/Journal, DailyCheckin, DailyFormCard |
| Import | selection, mapping and preview/confirm | not recognized, duplicate, bad rows, merge/replace | sheets.jsx ImportSummary, ImportChoices, lib/import-* |
| Export, backup | file/ZIP actions and status | available media, permission, restore/import distinction | CsvExportSheet, BackupFolderRow, WebDavBackup |
| Settings | searchable grouped rows, nested pages | feature-gated controls, platform capability, destructive scope | views/Settings, settings-pages.js, 12 |
| Account | login/connect/passkeys/device list | expired/denied, offline, server changed | views/Login, Connect, Passkeys, PasswordAuth, DevicesSheet |
| Onboarding | mobile first-run flow and contextual hints | guest and server, permission refusal, step return | MobileOnboarding, PermissionSteps, Tour |
| Assistants | tokens/OAuth and consent affordances | view/apply, revoke, scope and status | views/Assistants, ApiTokens |
| Coach | conversation with proposals/actions | loading, quota, consent, user review, separate from workout capture | CoachChat, ChatInput, CoachActions, CoachConsentSheet |
| Trainer | member dashboards and grants | read/suggest/apply and revoked scope state | views/Trainer, TrainerMember, TrainerSheets |
| Admin | overview and separate operational surfaces | role gate, disabled features, member-level detail | views/Admin, AdminCoach, AdminCommunity |
| Alerts and errors | connection banner, toast, empty and error | recover, retry, explicit origin of data | SyncBanner, Toast, EmptyState, ErrorBoundary, LostAccess |

Paths in table abbreviate .jsx under frontend/src/; source locator index 11 gives exact files. Design purpose: feed/timeline and log entry, configuration, analytics, and settings must each have their own task-appropriate interaction structure, not a universal arrangement of identically bordered boxes.

## 3. Material, dimensions, text and interaction accessibility
- Source CSS global focus-visible outline 2.5px accent ink, offset 2px; stepper inset focus ring to avoid clipping; bodymap focus stroke width 7; keyboard-sheet bottom offset and scroll; focus trap/Escape, reduced motion and safe-area vars. Source has mobile breakpoints including ≤479/430/429/404/400/399/359, narrow special 360–365, desktop ≥1000. Use as test targets, not visual claims.
- Source uses logical properties (inset-inline, padding-inline, text-align:start, unicode-bidi:plaintext) and bidi helpers; prepaint RTL choice. Persian native/localized input direction, mixed exercise names and numbers/units need actual RTL tests, not just dir flag.
- Motion: duration variables in 02; reduced-motion handlers across controls/chart/sheets; sheet drag vs scroll and focus restore are behavioral, not decorative. No measured responsiveness, frame rate, or actual screen-reader test.
- Source's focus/contrast choices can be checked, not assumed accessible. Below independently calculated sRGB contrast ratios using the listed source hex values (uncomposited, flat fills; actual rendering may have alpha/overlay and text-size differences).

| Foreground / background | Calculated ratio | Interpretation |
|---|---:|---|
| brand dark button #0c0e12 / #a3e635 | 12.81 | strong |
| brand light button #0c0e12 / #84cc16 | 9.78 | strong |
| brand light ink #4a7a0e / white | 5.15 | above common 4.5 target |
| brand light ink #4a7a0e / #f2f2f7 | 4.61 | small margin |
| white / sky light #007aff | 4.02 | below 4.5 |
| white / indigo #5856d6 | 5.65 | above 4.5 |
| white / pink #ff2d55 | 3.65 | below 4.5 |
| white / red #ff3b30 | 3.55 | below 4.5 |
| white / green #34c759 | 2.22 | weak; black alternative 9.46 |
| white / teal #30b0c7 | 2.57 | weak; black alternative 8.16 |

The CSS comment treats some 17px/600 labels as large text and uses a lower contrast target. Do not adopt that assumption without proper WCAG evaluation; for our app use accessible actual computed foreground/background for each text/control state rather than trusting a theme palette. Calculated pairs are not all actual UI assignments. No global accessibility compliance claim.

## 4. Break-UI test matrix — not run
Applied the break-ui review criteria to define cases without changing reference product or implementing a toggle (user requested documentation only). Walk the actual UI with isolated sample data in next stage:

| Scenario | Test value / concrete edge | What to check |
|---|---|---|
| Workout | 3 unilateral sets with one side incomplete, 0 kg assistance, long Persian label and 99:59 rest | no clipped number, correct completion, no mixed unit |
| Exercise library | long imported exercise name, mixed Persian+English, missing thumbnail, exactly one result, 5k entries | readable identity, searchable aliases, fallback and performance |
| Routine | zero, one, 25 entries; long routine names; drag/reorder by keyboard | empty state, accessible order, stable footer |
| Settings | long translated row title, large font, native-only setting on PWA | control not clipped, gated feature not misleading |
| Chart/muscles | missing data, zero completed, range year, unusual high max load | labels/axis/legend not clipped; no misleading zero |
| Share/account | long email/domain, revoked collaborator, avatar absent | status and action reachable, no private data after revoke |
| Media | unavailable camera, broken image, interrupted upload | graceful fallback/retry, state preserved |
| Environment | widths 320/360/390/768/1440, both themes; RTL/LTR; 200% zoom; keyboard/reduced motion | visible action and focus, no horizontal clipping, screen-reader names |

Full browser matrix, actual computed styles per state, keyboard and screen reader, localized visuals, motion timing and device-native layouts remain open. No new production UI or designs created.

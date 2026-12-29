# 06 — Four-way comparison, what to keep / adapt / rebuild / skip

Baseline earlier audit docs 01-Nutrition-Legacy-Audit.md, 02-Android-Legacy-Audit.md, 03-FitAtlas-Gap-Audit.md. Nutrition earlier version43; Android archive commit 8dd8c25; FitAtlas main 4cb7172. No private health records included. OpenGym source version on README. **Status** = verified in prior audits or current code/LIVE (not a new full runtime audit of other products). **Re-use** means user's own data/model/code after license/security verification; **Adapt** conceptual interaction/domain, independently implement; **Rebuild** missing architecture; **Skip** not required/unsafe or unsupported, not deleted from legacy archive.

## 1. Feature matrix
| Domain | Nutrition legacy | Android legacy | Current FitAtlas | OpenGym | Decision/Priority |
|---|---|---|---|---|---|
| Entry / public introduction | read-only dashboard | native entry | guest/landing/auth exists | marketing + separate app | Adapt P1 landing/demo/app routes |
| IA | domain views & trends | 22 route native nav | four generic guest pages + inbox; settings popup | five primary + deep routes | Rebuild P0 domain-first |
| Settings | config sheet | dedicated routes | modal fragmented | 31 searchable pages | Adapt P0 full settings |
| Training session | activity log | live session | generic group form | active session & rest | Rebuild P0 |
| Exercise reference | Activity_Master versions | local exercise ID catalog | free-text movement+regions | large catalog & custom | Rebuild P0 canonical ID/version/source |
| Routine / planning | limited | plans & session | simple workout records | routine+schedule+rotation+queue | Adapt P0 |
| Actual set | aggregate activity fields | Room explicit set/ordinal actual & target | grouped sets/reps/load | true set rows | Reuse Android semantics + adapt P0 |
| Load basis | fields | band/weight metadata | loadType/side available | plate/bar/machine/assist/unilateral | Retain current & expand P0 |
| Reps/weight different by set | no detailed flow | supported | split duplicate groups | actual rows | Rebuild P0 |
| Superset / circuit / time | limited | partial | notes/array order | explicit + interval state | Adapt P1 |
| Rest / keep-awake | no | timer | missing | timer/watch/live | Adapt P1 |
| Progression | no | limited legacy | none | 12 policies and why | Adapt P2, user-controlled |
| PR & history per movement | no | detailed history | day logs only | charts and repeats | Adapt P1 |
| Media/pose cues | no | local CameraX/MediaPipe rep/form/models | optional attachment | video per set; no equivalence to pose AI | Reuse legacy domain, future native/opt-in |
| Muscle map | activity categories | exercises | 3D region, webgl fallback issue | 2D 21 canonical regions | Rebuild mapping + fallback P1 |
| Muscle levels/fatigue/strength | no | partial | basic region scoring | modes with estimations | Adapt P2, uncertainty |
| Device measurements | composition sheet | health bridge | snapshot fields | weight, health, notes | Reuse old field granularity P0 |
| Fitbit zone/energy cardio | activity fields | Health Connect | screenshot metrics present | Health Connect/native imports, not screenshot bridge | Retain FitAtlas P0 canonical observations |
| Energy reconcile | device vs estimated fields | source | risk additive activity+workouts | multiple sources, import safeguards | Rebuild P0 source identity |
| Nutrition full | Food_Master, Intake_Log, meals, summaries | not core | generic food box | only openNutrition read-only | Reuse full legacy P0 |
| Food version/provenance | 302 versioned rows incl inactive | none | simplified food ref/log | no | Reuse schema/data P0 |
| Aliases & native script | Persian/English/aliases | exercise language | text | multilingual exercise | Reuse nutrition P0 original language + searchable aliases |
| Brands/barcodes | dedicated columns | no | incomplete | gym membership not food | Reuse P1 |
| Nutrients | macro + fiber/sugar/minerals/detail | none | basic kcal/macros | no | Reuse P0 |
| Portion units / density | food-specific local units | none | generic | no | Reuse P0 |
| Meal identity & multiple meals | stable Meal ID, six types | no | per-item generic | no | Rebuild P0 |
| Day status / complete | explicit complete/partial/no data | session status | incomplete semantics | workout history, rest | Reuse P0 independent domain statuses |
| Historical targets | Target_History | user settings | present latest | training target weeks | Reuse P0 nutrition snapshot and validity |
| Source/confidence/raw inputs | registry/raw original/estimation | notes | draft/source | catalog context | Reuse P0 preserve privacy |
| Water | log volume + date | no | simple record | no complete equivalent | Reuse P1 timeline |
| Weight/BMI/fat/visceral/BMR/etc | body composition detailed | body metrics | body fields simple chart | body measurement/progress | Reuse nutrition + adapt UX P0 |
| Trend and quality | complete-only daily/weekly chart | exercise trend | simple overview | statistical sections | Rebuild P1 with quality filter |
| Photos/body comparison | composition measurements | camera | 3D region not real morphology | progress photo compare | Adapt P2 opt-in, not clinical |
| Journal/notes | notes | session note | general form | daily journal, exercise pin | Adapt P2 |
| Manual logging | chat operator | app steps | generic form | domain-specific numeric input | Rebuild P0 native-like flows |
| MCP | depends ChatGPT & Sheets | no remote | scoped workflow draft/review | 19 read/write, direct writes | Retain strengthen P0 explicit approval |
| Image approval | conversational | camera | optional upload | not required | Retain requirement P0 enforced |
| Import/export and backup | Sheets / user export | local | health files+JSON | diverse formats & WebDAV | Retain/Adapt P1 idempotent preview/recover |
| Health Connect | indirect activity | native bridging | file-based PWA | native write/read | future native companion P2; no false promise |
| Auth | account/Drive | device | Cloudflare Access + app auth improvements needed | passkeys/password/OIDC, pairing | Retain infrastructure + rebuild onboarding P0 |
| Share/read-only | Sheets permissions | no | sharing endpoint | trainer grants | Adapt P1 consent, expiry/grants |
| Admin/analytics | not primary | no | admin collection/analytics planned | server admin, privacy selfhost | Retain & improve P1 aggregate, opt-in |
| Data layer | 13 tables / formulas, versioning | Room | D1 generic fa_log JSON | per-user JSON doc and sync stamp | Rebuild relational P0, no wholesale port |
| Offline | no | Room | shell cache, writes not proven | localStorage+native mirror and rev | Adapt P1 IndexedDB & conflicts |
| Branding/resources | existing nutrition UI | archive UI | approved brand but actual UX weak | public distinct brand/AGPL/media licenses | retain approved FitAtlas identity, no clone |
| Feature modules | domains | multiple settings | sparse | 13 toggles & presets | Adapt P2 hide only |
| social/community/leaderboards | no | no | share requirement private | community/trainer/challenges | Skip public expansion until privacy/core |
| watch/NFC/gym QR | no | native capabilities limited | no | detailed | P3 optional |
| seasonal/avd/wrapped | no | no | no | seasonal/recap | Skip P3, choose only meaningful recap |
| AI recommendation | ChatGPT evaluation | multi-provider/local | MCP human review | Coach separate | future distinct P2, validate privacy |

## 2. Architecture priority, not implementation
P0: preserve user's actual historical data and rules, define domain model and contracts. Food_Master/Activity_Master with versions and source registry, Intake_Log→Meal→Daily calculation, Water_Log, Body_Composition, Target_History, Change_Log/Config; workouts->entries->sets and health observations. Explicit complete day, missing != 0. Stable source IDs and import idempotency. Onboarding identity in app and edge access where relevant; multi-user boundaries. 
P1: design full product flow on approved FitAtlas visual foundation: user picks date; meal timeline & food reference; session workspace; body page; analytics/trends; Settings route tree with search and modules, review/inbox. Interactive plan/training and active session actual rows; front/back muscle 2D and optional independent 3D. 
P2: health companion/AI/advanced progression once correctness, consent and UI validated. P3 watch/public community/seasonal only after product direction.
   
## 3. Acceptance criteria (before a redesign launch)
- Source migration counts and IDs linked plus version history; known-input nutrition formulas re-created and complete-only averages match, target changes historical. Missing day/activity/water separate. No raw user data published.
- One meal many intakes, multiple meals same meal type; search original language, aliases, brand, unit-specific portion; new food draft then reference version, provenance and correction vs duplicate. No logging without explicit user approval if via chat.
- Workout chosen routine/freestyle, activity begins and paused/resumed, each set actual per side and weights, variation description, machine no added plates vs unknown stack, assisted load, cardio segmentation, rest and superset; actual session time and wearable observation reconciled. Date/tz and focus recorded, not guessed.
- Confirm exact movement preview/equipment/technique and dataset revision before save, undo/correct and show source. Screenshot summary upload is separate observation. No double energy when linked sessions.
- Full settings page/search/account/theme/body/data/MCP/sharing/privacy/import/export/backup/license/support/GitHub. List states, empty/error/permission, all routes deep-link and keyboard/back. Guest synthetic not real data. Admin aggregates separate, share read-only test with two users; revoke works.
- Design compare across desktop and 360/390/430px: no all-card generic form; approved brand tokens, consistent material and contextual accent, RTL mixed exact Persian food, native browser usability, fallback muscle front/back and non-scary head. Accessible focus, role, scaling, reduced-motion. 
- Use reference as inspiration; check licenses/attribution. No Gym Visual import/use as AI training data. Before AI dataset, opt-in and independent data governance reviewed. 

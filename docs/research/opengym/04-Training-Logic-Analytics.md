# 04 — Training logic, calculations, muscle maps and history

Source: frontend/src/lib/{progression.ts,training-max.ts,history.ts,history/*,workout-model.ts,finish-workout.ts,muscles.ts,recovery.ts,onerm.ts,effort.ts}, docs/dev/{SET_TYPES,SESSION_TARGETS,DELOAD_WEEKS,FATIGUE_SETS_MODEL,COMBINE_ROUTINES}.md. Description is engineering analysis, not individualized exercise advice.

## 1. Session state, schedule, plan vs actual
Date resolver joins schedule week-first day (Monday default/Sunday preference), calendar override, rotation/rest, coach queue and multi-routine day; source of each entry preserved. Start builds active snapshot with target/planned and initial set rows from last applicable history/policy; session changes do not retroactively update plan. Supersets via adjacent shared sg group, separate circuit (interval rounds), source routine rid, exclude from progression noProg. Repeat/clone/replace alternative direct user decision. Workout date/timezone matters for day totals/history; backdated edit rebuilds PRs.
   
Completed rows only for actual metrics vs planned/unchecked. For multiple sites or bilateral (each side) maintain distinction. Finish computes volume/per-entry and stores PRs, start/end/device local IANA tz, note; correction recomputes, not appends duplicate. Local active + rest timer across route changes. Workout resumption, app pause, skip/rest control and discard route; watch and mobile background differences.

## 2. Set semantics
| Domain | Actual detail | Why essential |
|---|---|---|
| straight/warmup | phase work/warmup + historical warmup flag; separate type | warmup not normal work for progression |
| dropset | primary + drop rows w/r | preserve drops not string summary |
| rest-pause and cluster | activation/total reps + bursts and restSec; cluster flag | distinguish rep total vs repeated sets |
| pyramid/max/backoff | varying target/reps/load/weightOrigin, max flag | not group 3x10 |
| bilateral/unilateral | sides L/R actual rows or explicit side for timed hold; per-side mode | 10 each hand ≠ 10 combined |
| assisted / bodyweight | assistance semantics inverse; null weight/bodyweight, plus load; bodyweight snapshot | 0 external and unknown different; increasing assistance not improvement |
| weight basis | dumbbell per hand vs combined, plate per side vs total stack, bar kg/lb/type/no bar, gym inventory, bands ladder | canonical external load calculation, machine labels/resistance preserved |
| timed/hold/distance/cardio | sec/m/min/speed km/h/km, incline, mode; tempo/rep hold | time and distance not reps |
| rating | RIR or RPE, failure flag, manual override | missing not RIR0 |
| Rest | default/per exercise/warmup/between move/pause; timer actual and skip | planned rest ≠ elapsed actual |
| Video/note | set metadata/refs + pinned note across next exposure | data and media privacy |

Equipment logic: bar weight and actual plate pair/load combinations, machine/dumbbell ladder or band increments, unit conversion and profile defaults; progression steps rounded to available loads rather than arbitrary kg. Each equipment basis, per-limb count and load unknown stored explicitly. FitAtlas special plate press, cable or machine, assisted movement and cardio observation should remain exact, not fabricated catalog substitutions.

## 3. Progression and why
12 policy IDs: off, linear, greyskull, double, steady, triple, undulating, density, ladder, time, wendler, accumulation. Policies allowed by mode; routine generic policies exclude training-max rules, slot may use per-exercise override; target precedence from planned snapshot. Source progression.ts:
| Rule | Functional distinction |
|---|---|
| off | no automatic prescribed progression |
| linear | increment load after meeting planned target; deload/stall when misses per setting |
| greyskull | AMRAP/final set and quick deload on failures |
| double | fill rep range then raise load/reset reps |
| steady | progression by maintaining target through repeated exposure with conditions |
| triple | step reps and sets to cap before next load |
| undulating | cycle medium/heavy/light using target snapshot |
| density | progress by rest reduction / target under rule floor, not assume lift load only |
| ladder | ordered progression on equipment or progression steps |
| time | timed holds duration progress |
| wendler | training max and 5/3/1 week, scheduled cycles, targets by set |
| accumulation | accumulation/intensification phases, TM %, phase progression |

Exact defaults: DELOAD_FACTOR .9, supported range .5–.95; consecutive miss default linear3, greyskull1, double3, steady3, triple3, density3,time3. Configurable; not health advice. History filtering excludes noProg/deload/rehab and matches last-from routine preference; compare effective set conditions. Why tuple reason can appear in UI; user edit overrides prescription, warmup edited/manual load not blindly reramped. Session-target logic avoids rewriting workout history; see source paths. 
   
## 4. Metrics and history
- Set/entry/workout volume: completed rows with weight and reps, basis and per-side considerations, drops, bodyweight/assistance scenarios. Do not treat all exercises as comparable external tonnage. If period/range changes, recalculate on history not routine; avoid counting warmups for hard-set stats. PR compare like exercise ID and basis, lift history / top set / estimated 1RM / records, notes/repeat.
- Estimated 1RM supports Epley, Brzycki, Lombardi, Oconner, Mayhew, Wathan, Lander and weighted blend (formulaOf fallback Epley). Weighted combines seven estimates and RIR percent table, coefficients by rep range and cross-estimate spread in onerm.ts; max repetitions 12 for ordinary formula, 15 weighted (REP_CAP / WEIGHTED_REP_CAP); above cap returns unknown instead of pretending precise max. Bodyweight/stamped unit and completed repetition matter; actual 1RM not measured. 
- Effort internal RIR; formula RIR = recorded rir, else 10-rpe, else 0 if failure, otherwise null. Display can switch without rewriting history. HARD_RIR 3; MIN_RATED 5 before meaningful average; estimated vs rated versus eligible sets shown separately. Missing rating not zero; exclude inappropriate warmup/cardio/assisted contexts depending helper. 
- Week/month/year heatmap, session counts, active days, duration, total volume, weekly goals, streak freeze/travel/recovery, challenge flags, personal records, recap, exercise filters, strength standards relative body weight and configured context. Week start and range explicit; trend time units consistent. Body weight measured and rolling average, no invented value; measurement/photo/journal reports separate. Recovery suggestions/check-ins based on logged proxy inputs. 
- Cardio session metrics independent from wearable observations; code supports HealthKit/Health Connect, but no demonstration of Google Health HR zone screenshot reconciliation. For FitAtlas preserve actual start/end, device duration/avg/max HR, zone minutes, cardiac load, calories, source, source timezone; don't double-count treadmill + full wearable calories.

## 5. Muscle logic — what colors really mean
Canonical 21 muscle slugs: trapezius, front-delts, side-delts, rear-delts, chest, lats, upper-back, serratus, biceps, triceps, forearm, abs, obliques, lower-back, gluteal, quadriceps, hamstring, adductors, hip-flexors, calves, tibialis. Legacy generic deltoids spreads 1/.6/.4 to front/side/rear; older upper-back split lats+upper-back for snapshots before model 2. Catalog/custom version marker. Primary and secondary shares; default secondary .4 in model docs. Normalize/share weights for UI percentages, not percent physiological activation. 
**Sets**: accumulate completed comparable work by muscle, partial contributions, optional planned separately; time window / weekly targets/remaining. Colors represent volume not measured force. 
**Fatigue**: per-muscle weighted hard sets, session cap 12, relative intensity, RIR weighting floor .3; 30-day stimulus scan, 90-day reference strength, acute 7-day/chronic 28-day exposure windows (current source includes later-phase changes beyond rationale md). Exponential half-life by muscle (arms/delts/core24h, chest/back/traps30h, legs/lower-back48h; read actual map constants). Rationale approximation stimulus min(cappedSets,12)/8; score saturates 1-exp(-v), thresholds .25/.5; per-session cap and future clamp. **Operational formula is in recovery.ts, not solely older rationale document**; chronic adaptation and confidence/provenance require test. No medical conclusion; app's ready estimate has uncertainty.
**Strength**: این شاخص در strengthOf() با نزدیک‌ترین timestamp تمرین دارای ست کامل غیر-warmup برای هر عضله محاسبه می‌شود، نه با kg/1RM فرد. مقدار ۱ تا ۱۴ روز بعد از آخرین محرک حفظ می‌شود، سپس ۲۸ روز نیمه‌عمر تا floor=0.5 دارد؛ عضله بدون سابقه از همان 0.5 شروع می‌کند. این برآورد زمان از تمرین است، نه اندازه‌گیری قدرت یا مقایسه با baseline قدرت واقعی فرد. 
**Structural balance/strength standards**: cross-lift ratio/template and standards tables with demographics/weight context. Must not infer injury diagnosis or prescribe unsafe fatigue behavior.
FitAtlas choices: preserve custom body map with canonical muscle taxonomy and source/provenance, show front/back and fallback when WebGL unavailable, source primary/support, period/denominator, estimate label. Three.js optional distinct body visual; no input-based morphing without separate consent and validated asset. Independent 2D fallback essential. 

### نکات دقت مدل از بازبینی مستقل کد

- recovery.ts: عدد 75 kg fallback برای **محاسبه RIR تخمینی حرکت bodyweight** در نبود وزن workout/profile است، نه ثبت weigh-in واقعی. ابتدا recorded effort، سپس Epley-inverse نسبت به rolling anchor 90-day؛ اگر intensity نامعلوم بماند مدل به set اعتبار کامل می‌دهد. بنابراین FitAtlas باید estimate/fallback را نشان دهد، نه ادعای اندازه‌گیری واقعی یا ذخیره وزن ساختگی.
- fatigueStimuli: session-specific effective set (cap 12) تقسیم بر 8، multiplied by acute/chronic gain = clamp 0.5…2 از (acute7+4)/(chronic28/4+4)؛ کد حلقه j<=i شامل جلسه جاری در هر دو پنجره است، حتی اگر comment آن را strictly earlier بنامد. Stimulusها در زمان با 0.5^(age/half-life) جمع و سپس 1-exp(-value) normalize می‌شوند. Age روی timestamp workout.start (fallback تاریخ local noon) سنجیده می‌شود. اصلاح میانه history می‌تواند anchor/gain جلسات بعدی را تغییر دهد.
- Sport خارج از باشگاه از S.activities جداست: lib/activities.js به هر sport به ازای 30 دقیقه hard-set equivalent تخمینی می‌دهد، نه set یا volume واقعی؛ recovery مدل آن را تا 12 در هر عضله cap می‌کند، بدون acute/chronic gain حرکت باشگاهی. فعالیت cardio ثبت‌شده داخل workout نیز 30 دقیقه را واحد تخمینی stimulus می‌گیرد. این اعداد heuristic کدند، نه توصیه ورزش یا سنجش فیزیولوژیک.

## 6. Formula reference for reimplementation testing
Source frontend/src/lib/onerm.ts. Write w = load and r = effective reps; no arbitrary use for high-rep endurance. Epley w(1+r/30); Brzycki 36w/(37-r); Lombardi w*r^0.1; Oconner w(1+r/40); Mayhew 100w/(52.2+41.9*exp(-.055r)); Wathan 100w/(48.8+53.8*exp(-.075r)); Lander 100w/(101.3-2.67123r). Weighted ensemble coefficients and RIR lookup in source; 12 reps individual / 15 weighted hard caps. Formula output is estimate with bounds, not actual max. 
Recovery source actual gain clamp[.5,2]((acute7d + 4)/(chronic28d/4 + 4)); adjusted stimulus effectiveSets / 8 × gain. Chronological event decay multiply by 2^(-elapsed/halfLife), sum event stimulus then decay to now, map 1-exp(-value). Other sport activity contributions capped and /8 without acute/chronic gain. See source for chronological anchor and set intensity weighting; avoid transplanting constants as a medical claim. Strength retained: full for first 14d after latest hit, then decays with 28d half-life bounded below .5; no baseline absolute kg strength claim. 

# 14 — Executed logic probes (second pass)

Pinned upstream: `1160bc003c7f568482331a089dcba18e6a472036`, version 1.4.7. Node v24.24.0, TZ=Asia/Tehran. Custom synthetic probes import actual pinned source modules directly. No live accounts, health records, writes to upstream, deployed endpoints, or upstream CI suite.

## 1. Catalogue discrepancy resolved

Source `lib/exercises.ts` + generated `exercises-data.js` and verified data JSON: 5,632 canonical records; 922 aliases point to canonical records by object identity; index has 5,632 enumerable and 6,554 total own properties. All 922 resolve. Independent check also confirmed exact manifest set equality (no missing or extra IDs) for JSON, MP4 and WebP categories. Thus previous 6,554 raw file triplets vs demo 5,632 is resolved: the former includes media/drawing aliases, not each an independent exercise. This does not validate every image/video/license. The five missing data inputs were recovered from pinned Git and their local Git blob SHA matched. No upstream licensed assets included.

## 2. Functional assertions

**31 passed, 0 failed on final run.** Initial iteration had one harness failure: M02 used session end, but implementation uses workout start; expected time anchor was corrected, upstream untouched. Initial results retained.

| ID | Domain | Scenario | Result | Observed |
|---|---|---|---|---|
| C01 | catalogue | canonical vs alias count | PASS | {"canonical": 5632, "alias": 922, "enumerable": 5632, "allOwn": 6554} |
| C02 | catalogue | all drawing alias targets exist and resolve by identity | PASS | 922 |
| C03 | catalogue | unknown prototype keys rejected by log resolver | PASS | "3 denied" |
| W01 | sets | legacy warmup flag and explicit work precedence | PASS | ["legacy true", "explicit work false"] |
| W02 | sets | only completed normal rows contribute | PASS | [80, 0] |
| W03 | sets | half-completed unilateral row not counted as two completed limbs | PASS | 80 |
| W04 | sets | cluster grouping preserves total repetitions | PASS | [4, 4, 3] |
| W05 | finish | unchecked-only movement dropped; target and note retained | PASS | {"retained": 1, "note": "synthetic"} |
| P01 | progression | linear clean completed targets raise standard load | PASS | {"kind": "up", "weight": 32.5} |
| P02 | progression | assistance moves in reverse direction | PASS | {"kind": "up", "weight": 27.5} |
| P03 | progression | off returns off, not an automatic increase | PASS | {"policy": "off", "kind": "off"} |
| M01 | metrics | Epley single-rep special case and rep cap | PASS | [60, 80, null] |
| M02 | metrics | strength map recency plateau and 28-day half-life floor | PASS | {"region": "front-delts", "day0": 1, "day14": 1, "day42": 0.5} |
| M03 | metrics | zero workouts produce zero fatigue and no trained region | PASS | {"regions": 21, "fatigue": 0, "strengthFloor": 0.5} |
| M04 | metrics | fatigue no new exercise decays over 7 days | PASS | {"maxNow": 0.13385244262685525, "maxAfter7d": 0.0029583230233586333} |
| L01 | log | valid input creates a synthetic workout, no profile write until append | PASS | {"entries": 1, "rows": 2} |
| L02 | log | re-append same built workout ID not duplicated even with allowDuplicate | PASS | {"first": true, "retry": "duplicate", "count": 1} |
| L03 | log | future date rejected | PASS | [{"field": "date", "problem": "is in the future"}] |
| L04 | log | reps and durations cannot mix in entry | PASS | [{"field": "exercises[0].sets", "problem": "every set is reps or every set is seconds, not a mix"}] |
| L05 | log | future or invalid reps, weight boundaries rejected | PASS | ["exercises[0].sets[0]", "exercises[0].sets[1]"] |
| S01 | sync | newer per-field stamp wins rather than whole object | PASS | {"name": "A", "note": "B"} |
| S02 | sync | stamped deletion resists stale copy | PASS | {"afterMerge": 0, "deleted": {"test-w": 20}} |
| S03 | sync | weight conversion roundtrip | PASS | {"lb": 220.4623, "kg": 100} |
| B01 | weigh-in | first average last modes | PASS | [80, 81, 82] |
| B02 | weigh-in | two times in one day preserved | PASS | {"days": 1, "readings": 2} |
| H01 | health adapter | invalid session time cannot export | PASS | null |
| H02 | health adapter | planSync ledger simulation then unchanged retry is idempotent | PASS | [1, 0] |
| H03 | health adapter | temporary omission not removal; explicit tombstone removes | PASS | {"omission": [], "deleted": ["opengym-w-x"]} |
| H04 | health adapter | legacy and additional reading record IDs distinct | PASS | ["opengym-bw-2026-12-29", "opengym-bw-2026-12-29-a"] |
| H05 | health adapter | health weigh-in import repeated source does not duplicate | PASS | [["2026-12-29"], []] |
| I01 | import | CSV quoting preserves comma within field | PASS | [["name", "note"], ["Bench, variant", "test, sample"]] |

## 3. Security and projection assertions

**10 assertion checks passed, 0 failed.** PASS means the specific expected behavior, including a risky behavior, was observed; it is not product security certification.

| ID | Scenario | Result | Observed |
|---|---|---|---|
| A01 | token scope cap notes:view; unknown key ignored | PASS | {"workouts": "apply", "plans": "off", "bodyweight": "off", "measurements": "off", "notes": "view"} |
| A02 | token stored as hash, owner session version and expiry checked | PASS | "stored hash; valid then revoked by sv and expiry" |
| A03 | scoped read excludes other top-level category/never keys | PASS | ["workouts", "theme"] |
| A04 | read-only token cannot modify workouts | PASS | "403" |
| A05 | authorized key patch preserves inaccessible categories and settings | PASS | {"routines": 1, "touched": ["workouts"]} |
| A06 | observe unclassified and nested data projection behavior (privacy design consideration) | PASS | {"unclassifiedVisible": true, "nestedNoteAndMediaRefVisible": true, "separateDayNotesVisible": false} |
| A07 | consent version hash checked | PASS | "matches current only" |
| A08 | device pairing code one-time and expiration | PASS | "burned + expired rejected" |
| A09 | lead consent cannot exceed trainer granted read and none mode returns off | PASS | {"row": {"metrics": "off", "workouts": "view", "plans": "view", "bodyweight": "off", "measurements": "off", "photos": "off", "notes": "off", "nutrition": "off"}, "none": "all off"} |
| A10 | user isolation via synthetic grants and revocation | PASS | ["grant read", "other member denied", "revoked denied"] |

## 4. Key findings and interpretation

- A06 is an explicit **privacy design observation**: workout scope exposes nested workout note and media-reference fields, and unclassified top-level non-sensitive-by-name keys are readable by any granted read category. Separate dayNotes are excluded. This establishes a broad projection policy with future-schema risks, not a live leak or a demonstration of accessible binary media. See 15 for recommendation.
- W03 actual partial-side volume, P02 assistance direction, and start/finish distinction protect against critical logging errors. C01/C02 resolve catalogue identity. A10 is synthetic permission logic, not two real authenticated users issuing HTTP requests. L02 re-appends the already built workout object; it does not rebuild a repeated network request. Deterministic description-derived ID is additionally source-confirmed in log-workout.ts:474–487. H02 is a planSync ledger simulation, not a real native write.
- All numeric values in probes are invented. The result only supports assertions listed; no claim of every progression algorithm, real native device, complete import adapters or clinical validity of metrics.

## 5. Reproducibility

See [phase2-evidence/README.md](phase2-evidence/README.md) for runner and source path, raw JSON and initial failed assertion. The tests are authored for this audit, not upstream tests. Results should be interpreted together with source locators and remaining gate 17.

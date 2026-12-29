# 07 — Source tree & function/source locator index

Pinned Git tree inventory from independent reviewer, exact object SHA check 1160/1160 source files. Source files were read and indexed structurally; manual inspection targeted major screens/domain modules. All tree entries are in private TSV manifest, with path/type/mode/SHA/byte size. No raw source bodies, proprietary assets or private user data published.

| Top-level area | Blobs | Trees | Text sources fetched | Detected declarations |
|---|---:|---:|---:|---:|
| (root) | 19 | 18 | 11 | 0 |
| .github | 17 | 2 | 0 | 0 |
| .gitlab | 4 | 2 | 0 | 0 |
| api | 268 | 14 | 123 | 1217 |
| assets | 14 | 2 | 0 | 0 |
| catalogue | 19702 | 6 | 0 | 0 |
| cloudflare | 4 | 0 | 2 | 4 |
| contrib | 8 | 1 | 0 | 0 |
| docs | 49 | 4 | 41 | 0 |
| fastlane | 126 | 48 | 0 | 0 |
| frontend | 2592 | 384 | 880 | 9833 |
| helm | 16 | 2 | 12 | 0 |
| kubernetes | 6 | 0 | 6 | 0 |
| mcp | 33 | 3 | 18 | 92 |
| routines | 23 | 3 | 0 | 0 |
| scripts | 61 | 10 | 22 | 61 |
| watch-zepp | 66 | 12 | 15 | 90 |
| web | 5 | 0 | 4 | 0 |
| website | 96 | 17 | 26 | 20 |

## File formats (top 30 by count)

| Extension | Blobs |
|---|---:|
| .json | 6645 |
| .webp | 6564 |
| .mp4 | 6554 |
| .js | 1300 |
| .jsx | 617 |
| .png | 318 |
| .xml | 160 |
| .strings | 141 |
| .txt | 111 |
| .swift | 100 |
| .mjs | 84 |
| .java | 83 |
| .md | 79 |
| .ts | 66 |
| .po | 42 |
| .kt | 39 |
| .svg | 27 |
| .yaml | 20 |
| (none) | 19 |
| .yml | 18 |
| .sh | 18 |
| .html | 17 |
| .css | 14 |
| .py | 9 |
| .mc | 8 |
| .nix | 7 |
| .gradle | 7 |
| .plist | 6 |
| .rb | 6 |
| .entitlements | 5 |

## Function and type locator

[TSV: 11-Symbol-Locator-Inventory.tsv](11-Symbol-Locator-Inventory.tsv) contains 11317 declaration-like matches across 894 files; path, line, kind and symbol. Regex heuristics find named functions/classes/types/interfaces and single-line callable declarations in fetched source, not a syntax-complete AST. Does not enumerate every callback, object method, hook, dynamic route, function body, generated language/JSON or dependency. Some false positives/negatives; locate implementation in pinned upstream source. The independent route/settings/API inventories supplement it. Not proof of verified function behavior.

| Area | Key source file | Responsibility |
|---|---|---|
| Navigation | [frontend/src/App.jsx](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/App.jsx) | routes, branches, gate and screen composition |
| State | [frontend/src/store/useStore.js](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/store/useStore.js) | persisted profile, save/merge |
| UI | [frontend/src/store/useUI.js](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/store/useUI.js) | transient dialog/toast/rest |
| Active session | [frontend/src/views/Workout.jsx](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/views/Workout.jsx) | set editing, progress, finish |
| Plan | [frontend/src/views/Plan.jsx](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/views/Plan.jsx) | schedule/routine navigation |
| Routine | [frontend/src/views/RoutineEdit.jsx](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/views/RoutineEdit.jsx) | slot edit/order, targets |
| Settings | [frontend/src/views/settings-pages.js](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/views/settings-pages.js) | registry/keyword/search |
| Library | [frontend/src/views/Library.jsx](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/views/Library.jsx) | search/filter/select |
| Stats | [frontend/src/views/Stats.jsx](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/views/Stats.jsx) | overview/body/lifts/effort |
| Muscles | [frontend/src/lib/muscles.ts](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/lib/muscles.ts) | taxonomy/workset contributions |
| Fatigue | [frontend/src/lib/recovery.ts](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/lib/recovery.ts) | time-decayed proxy |
| Progression | [frontend/src/lib/progression.ts](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/lib/progression.ts) | policy prescription |
| Set semantics | [frontend/src/lib/workout-model.ts](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/lib/workout-model.ts) | set type/phase/mode |
| Data types | [frontend/src/types/model.ts](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/types/model.ts) | document/routine/workout/rows |
| Sync | [frontend/src/lib/sync-merge.ts](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/frontend/src/lib/sync-merge.ts) | per-field merge/tombstones |
| API | [api/server.js](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/api/server.js) | server handler/auth/state |
| API contract | [api/openapi.yaml](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/api/openapi.yaml) | HTTP operations |
| MCP | [mcp/src/tools.js](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/mcp/src/tools.js) | tool definitions |
| Web | [website/index.html](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/website/index.html) | landing |
| Failover | [cloudflare/worker.js](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/cloudflare/worker.js) | static website fallback |

## Tests inventory (path counts, not cases)

| Area | Blobs | Test-pattern paths |
|---|---:|---:|
| frontend/src | 1703 | 1020 |
| api | 268 | 144 |
| mcp | 33 | 13 |
| frontend/android | 486 | 37 |
| frontend/ios | 300 | 0 |
| garmin | 0 | 0 |
| watch-zepp | 66 | 5 |

No test suite was executed; native build and runtime parity unverified.

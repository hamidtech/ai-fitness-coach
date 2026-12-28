# Product contract

FitAtlas lets a person review training, nutrition, hydration and body measurements together. A person can inspect the evidence behind a number, correct a record once and see the same revision across views.

## Approved preview

| Route | Origin | Main decision | Behavior |
|---|---|---|---|
| [Overview](https://fitatlas-designs.hamid1375jamali.workers.dev/#overview) | 10 Daily Orbit | What happened today? | Week selector, three clickable rings, weight, session and meals. Water changes affect the same day in Week log. |
| [Training](https://fitatlas-designs.hamid1375jamali.workers.dev/#training) | 04 Track Club | What did I do? | Large working-set count, selectable seven-day bars, exercise breakdown and session time. |
| [Body atlas](https://fitatlas-designs.hamid1375jamali.workers.dev/#atlas) | 06 Motion Lab | Which regions were used? | Front/back diagram, optional online Three.js viewer, supporting roles and primary sets. |
| [Week log](https://fitatlas-designs.hamid1375jamali.workers.dev/#week) | 07 Weekly Ledger | How do days compare? | Totals, averages, seven compact rows. Selecting a row opens that date in Overview. |

Keep the section order on mobile. Carry the local date across pages. Preserve the ten studies via hashes 1 through 10. Favorites are device-local. The gallery uses a fixed illustrative week, temporary hydration changes and illustrative ring scales. Its front/back graphics are schematic. The external 3D viewer can fall back to 2D. The technical prototype has separate male/female models, joint landmarks and local file tools.

## Planned navigation and workflows

- Overview widgets can be reordered. Show day state, missing records and update time. Keep partial days visible.
- Training supports routines, warm-ups, supersets, rest timing, corrections, device observations, comparable personal records and imports. Separate activity time from wearable recording time.
- Body atlas supports sex-specific presets, zoom, rotate, selection, joint markers and muscle history by session/week/month. Keep the head covered by a neutral human surface. Exclude skull views, nerves and organs. The current merged upper-arm mesh limits separate biceps/triceps selection. Require separate verified meshes before claiming that detail.
- Nutrition and Hydration support food lookup, creation, portions, repeated meals, water and completion. Body metrics supports scale records and measurement conditions. Recovery, Health records and Analytics cover sleep, steps, pain, lab history and coverage-aware reports. Label recovery and energy estimates. Never infer a diagnosis or measured muscle activation from exercise selection.
- Library holds versioned foods, movements, units, references and rights. Review Inbox handles ambiguous inputs, approval and receipts. Settings controls language, calendar, local day, units, access, exports and deletion.
- Later, optional personal avatars may use measurements and three or four user-provided views. Require separate consent, retention limits, deletion of source and derived assets, repeatable posing and a visible uncertainty label. Never present a generated body as a precise measurement.

## Acceptance cases

Switch dates in Training and open Body atlas. Both use the same session. Add water and verify the weekly total changes once. Search Persian with Arabic letter variants and preserve the original title. A blank day must never show zero consumption. A corrected draft must reject its prior approval. A lost network connection must not result in a duplicate submission.
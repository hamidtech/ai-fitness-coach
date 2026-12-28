# Private migration runbook

Keep source locations, account identifiers, personal records and reconciliation outputs outside Git. The two source systems are the nutrition workbook and the workout JSON plus its spreadsheet mirror. Treat the temporary catch-up sheet as unverified input.

| Source | Destination and preserved meaning |
|---|---|
| Food_Master | Food, version, active flag, original names, BCP 47 aliases, brand, barcode, base units, nutrients, provenance, confidence |
| Activity_Master | Versioned movements and activities, aliases, intensity, MET and measurement methods |
| Intake_Log | One item per meal line with food revision, original portion, conversion, grams, nutrient snapshot, estimates and original input |
| Meal_Summary | Historical comparison by Meal ID. Allow repeated meal types on the same day. |
| Daily_Summary | Local calendar, completeness and coverage, including future dates. Rebuild totals separately. |
| Body_Composition | Measurement event, device, conditions, units, weight, fat, muscle, water, BMR and other original fields |
| Water_Log | Time, original units, standardized milliliters and confidence |
| Activity_Log | Session links, duration, distance, HR, steps, reported and estimated energy |
| Target_History | Effective dates and changes. Never activate historical targets as new advice. |
| Dashboard | Comparison only. Rebuild views from events. |
| Source_Registry | Source IDs, links, credibility and verification dates |
| Change_Log | Immutable audit history with legacy keys |
| Config | Versioned user settings, calendar, goals and computation rules |
| Workout JSON / Sessions, Exercises, Sets, Health Metrics | Ordered movements, descriptions, raw sets, time precision, device observations, identifiers and discrepancy notes |

## Execution sequence

1. Take a private immutable snapshot with formulas, rendered values, raw types, IDs, source versions and checksums. Inventory again at cutover. Keep all previous food versions.
2. Normalize serial and text dates with source timezone, preserve original values and store UTC instants where known. Support Gregorian and Jalali presentation. Do not invent seconds.
3. Load reference versions, settings and sources first. Stage facts with owner, source, legacy ID, revision and import digest. Replaying identical input must add zero rows. Reconcile workout mirrors with the same canonical session. Do not add wearable kcal to exercise-device kcal.
4. Match localized aliases before creating foods. Unit conversion is food-specific. Freeze snapshots at consumption time. Keep estimated and measured values distinguishable. Roll up item → meal → local day using the applicable historical target.
5. Track complete, partial, missing and future separately. Only explicit completion closes a day. Water can be missing independently. Activity can be logged, explicitly absent or unknown. Never convert missing to zero. Show valid sample count for rolling seven-day means and use actual weigh-ins.
6. Compare every source and destination count, duplicate keys, orphan links, set totals, timing, calories and nutrient aggregates. Retain old summaries and investigate differences. Import only confirmed new catch-up rows.
7. Restore a backup into isolation, verify both data and files, then obtain cutover approval. Keep the prior dashboard and source workbook available for rollback. Delete nothing automatically.
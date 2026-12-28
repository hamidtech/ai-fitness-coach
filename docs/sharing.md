# FitAtlas · Account controls

## Administration

One administrative seat exists in fa_admin. The operator provisions only the digest of a random single-use activation code with an expiry. Use Settings → Activate admin in the intended account. Claiming consumes the digest. Keep the account password private. The activation code does not restore a lost key. For recovery, an authorized Cloudflare operator must independently verify ownership before rotating the seat or clearing affected sessions.

Settings → Admin · Activity reports accounts, distinct event participants in the last 24 hours, accepted and pending shares, revisions, files, bytes, and the latest 60 event types and timestamps. No account keys, record bodies, file contents or shared-reader privileges are returned. Events are stored in D1 and currently have no automatic expiry.

## Read-only sharing

1. The recipient signs in to their separate account. In Settings → Sharing they copy their 20-character sharing code. The code is an address, not a password.
2. The owner verifies the code independently, chooses categories and confirms an invitation. No public record URL is created.
3. The recipient checks the sender code, then accepts in Sharing. Open read-only displays approved records by date, including future approvals. The app removes raw input, notes (including exercise notes), file references and food IDs. Other fields, including names and measurement values, remain visible.
4. The owner can revoke, the recipient can decline or leave. To change scope, revoke and invite again. New requests check permissions in D1. Open views refresh on focus and every 30 seconds. Revocation cannot recall screenshots or previously displayed data.

Notifications appear in the app for invitations, responses, share changes, drafts and newly shared updates. Browser alerts are opt-in, require browser support and a running app, and contain no measurement details. The activity feed is separate from personal alerts.

## Health exchange

Settings → Health files reads CSV, JSON and selected ZIP entries locally. Max 64 MiB per input and 15,000 candidate rows. Prefer extracted tables over entire Takeout archives. Check the preview for units and missing or overlapping rows. Rows matching an existing time and category start unselected. Every selected row is imported after confirmation, across all pages, in batches of 40. A partial failure can leave earlier batches saved. Exact repeat imports use stable source identifiers or a fingerprint of the mapped values. Different providers, changed exports and overlapping wearable data can still duplicate records. Unsupported fields are omitted. Retain the source archive.

- Google Health v4 exercise JSON and Fitbit-style exercise, weight, water and food summaries. Times with offsets are displayed in Tehran. Distance defaults to kilometers for Fitbit summaries and millimeters for v4. JSON export offers a Fitbit-style archive or a separate exercise dataPoints file for timed strength workouts and recognized activity names. Verify the assumed exercise type and active duration before use.
- Samsung-style CSV including exercise, weight, water and food summaries. The parser accepts an optional Samsung metadata row and expects duration in milliseconds, distance in meters, water in ml and weight in kg. Check local timestamps in the preview.
- No native restore package, direct OAuth connection to Google Health, Samsung SDK sync, full-resolution sensor stream, GPS or sleep import. Exercise summaries become Activity entries. They do not infer sets or muscle groups. The regular JSON export retains structured exercise detail.
- References: [Google Health workouts](https://developers.google.com/health/data-types/workouts), [Google export](https://support.google.com/googlehealth/answer/14236615), [Samsung download](https://www.samsung.com/us/support/answer/ANS10001379/).

## Verification

Run node server/live.test.mjs and node server/health.test.mjs under Node 24 after npm ci. Apply server/live.sql before publishing. Check new accounts, shared and unshared categories, notification reads, expired activation, conflicting grants, access after revocation, and import replay on D1. Private profiles are never included in grants. Keep credentials, raw exports and tests using personal accounts out of source control.

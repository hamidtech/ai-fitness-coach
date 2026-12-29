# 15 — API security, scopes and integration behavior (second pass)

Pinned 1.4.7, `1160bc003c7f568482331a089dcba18e6a472036`. **Source inspection and isolated synthetic function tests only.** No penetration test, real OAuth login, external sends or deployment.

[09](09-API-Inventory.md) is the OpenAPI operation catalog. [15a](15a-Route-Handler-Locators.tsv) is a separate mechanical index of method/path string occurrences in api JS; includes references in rate-limit lists, dispatch and handler candidates. Not one row = one implemented API. Dynamic normalized paths/regex and feature-gated operations are not necessarily captured as literal paths. Use it to jump from documentation to actual server source; do not count matches as API feature coverage.

## Account, credentials and authorization
| Surface | Concrete mechanism | Limitation to verify |
|---|---|---|
| Browser account | Node session cookies and same-origin/CSRF checks; passkeys/password and optional OIDC gates. Normal authenticated UI different from demo. | multi-origin client, actual browser login/reset, access edge cases |
| Native connection | Server address and app bearer session; pairing codes; local offline account is not a cloud user | real device, custom server, stale token failure |
| Device pairing | code hash, ~10 minute pairing TTL, redemption burns code. Recovery TTL 24 hours, purpose separate | real replays/races and transport |
| Account tokens | api/tokens.js: prefix ogt_, stored hash, constant-time comparison, per-owner session version; max 10; 7/30/90/365 days or until revoked; default 90 | revocation on all endpoints, end-to-end limits, UI display copy once |
| Remote MCP | OAuth/auth consent and access token binding, exposed only when instance flags permit; MCP and API scopes not general login | real ChatGPT connection, refresh and revocation, tool workflow |
| Role access | server-side api/permissions.js with individual subject and active grant; UI modules not security boundaries | cross-tenant attacks, admin/owner role, full API integration |
| Data sync | profile owner ID, baseRev and validation; 409 on stale supplied revision (legacy raw PUT without baseRev remains supported) | multi-device, concurrency, JSON persistence failures |
| Share audit | api/share-log.js append bounded entries (default 5,000, 365-day retention, undo 30 days), consent version/source/subject | restart correctness, audit reliability, exact full export retention |
| Media | scoped media access separate from generic document; hash-addressed, uploaded blob not automatically public | nested reference does not prove access; separate actual media route tests required |

## 2. Exact API token model
`api/tokens.js:23–65,185–255`; `api/server.js` token data route. Five categories:
- workouts, plans, bodyweight, measurements: off/view/apply.
- notes: off/view; API normalizes attempted apply to view. Unknown category is ignored.
- Workouts scope covers workouts/exWeights/recoverySessions/activities; customEx shared with plans. Plans contains routines, scheduling, session targets, programme, queue and load configs. Body facts heightCm/birthYear/sex are category-bound to bodyweight/measurements. Notes day/exercise/gym/journal fields separated.
- Explicit never keys include pictures/video categories, active, coach, integrations, gym check-in cards, linked services, sounds and private sync bookkeeping. Regex catches some sensitive top-level key names. Server bookkeeping _rev/_wid/_wids/_ts readable but never writable.
- Authorized patch merges sent writable category keys into existing profile; omitted inaccessible fields are preserved, unchanged permitted read-only fields accepted, unauthorized edits denied with 403. No whole-record replacement from partial token scope.

### A06 — verified projection policy, not a live breach
Executed synthetic assertion proves scopedState uses a **top-level** classification; `out[k] = v` forwards all nested value fields in permitted category. Unclassified keys (not explicitly never, not category, not bookkeeping) behave as a readable setting for any read category. A fictitious future setting was visible with workout view; a nested note and fake media hash in a workout remained visible, separate dayNotes hidden. No real records, binary media access or external account proven. This distinction is important for our own private health data.

**FitAtlas requirement for later design review, not implementation**: explicit schema allowlist at field level; default deny unclassified fields, strip nested notes/private media and health profile details unless individually authorized, enforce authorization on each blob lookup and use owner-bound query/policies. Include tests for Narges read share, revocation, separate roles and provider tools. OAuth or Cloudflare Access authentication alone is not application authorization. Token and training-data consent separate.

## 3. Sharing/trainer consent and lifecycle
Source api/permissions.js, api/consent.js, api/share-log.js, api/trainers/scopes.js and routes; [12](12-Settings-Interaction-Register.md) for UI.
- Resolve actor and subject; organization role and explicit grant determine allowed category/operation. Member is not the trainer's property. Scope is separate from organizational identity.
- Trainer scopes include derived metrics, workouts, plans, bodyweight, measurements, photos, notes, nutrition (some categories differ by operation and feature availability). Distinct modes off/view/suggest/apply in sharing context, not same as API token hierarchy.
- Consent version hash tied to current text; current version validated, record retains actor/subject/scopes/language, timestamp. Explicit revocation needed; hiding UI module does not revoke permissions.
- Lead consent capped at trainer-granted read, none = all off. A09 synthetic branch passed. A10 active grant reads correct subject, different subject denied, revoked denied; does not prove all HTTP endpoints.
- Suggestions distinct from directly mutating a member profile. Audit trail and undo snapshots exist in source; retention/date and concurrent edits require end-to-end verification.

## 4. Integration and event delivery
- `api/integrations/index.js` provider registry: feature enabled by admin provider list (webhook/Strava). Connection store and outbox only initialized when configured; scope/consent, provider flags and per-user enable state separate.
- `api/integrations/crypto.js` seals secrets at rest and signs webhook payload with HMAC-SHA256 over timestamp + body; verifier includes clock window/constant-time checks. `events.js` stable event identity, `outbox.js` queue/dedupe/retry; event creation is suppressed while paused (not backfilled on resume). Do not promise exactly-once delivery across failures.
- `api/net-guard.js`, provider code: outbound network policy; callback/redirect/DNS protections require separate deployment verification. No webhook or Strava requests sent in audit.
- Health Connect / Apple Health and watch native bridges are device-side integrations, not a remote Google Health or Samsung Health REST guarantee. Health export record construction and limited weigh-in import were tested in pure code (14); device permission prompts, actual write/read, OS metadata and deleted records need emulator/physical devices.
- Garmin/Wear/Zepp, local standalone vs custom server, AppleWatch, watch pairing and background relay are gated by channel/platform; source not proof supported on all variants.
- MCP tool catalog in 05/09 and source routes; actual connector registration, remote OAuth, permission rejection, draft/approval/commit, repeated workout write with same ID and human confirmation workflow still need isolated end-to-end test. No write to personal Hevy/Google Health/Drive.

## 5. Security test status
Ten synthetic assertions in [14](14-Executed-Logic-Probes.md), raw result in phase2-evidence/security-results.json. A06 identifies scope granularity concern. Full OWASP, route-by-route role matrix, CSRF/browser session, rate limiting races, password recovery, account delete/export, webhook retry and real OAuth still open. No claim this audit is security sign-off. No secrets stored in evidence.

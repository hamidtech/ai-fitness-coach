# FitAtlas handbook — Document review system

Version 1 · 31 December 2026. This subsystem belongs only to the documentation branch and documentation Worker. It does not mutate app code, issues, releases, health data or CI. The public handbook remains readable; private review records never enter generated HTML or Git.

## Architecture

- Public Worker: `fitatlas-docs`; hostname: `fitatlas-docs.hamidshelf.com`. The existing book/archive, page numbering, search, font, theme, source links and bookmarks stay in place.
- Public document identities are listed explicitly in `../review-ids.json`. All 75 existing documents/indices have an ID, including the case-distinct product and handbook product documents. Keep the ID fixed after title changes, file moves and route renames: update the route key, not its mapped value. Keep retired IDs reserved; historical rows remain exportable. A build fails when a document has no ID or two documents use the same ID.
- Document version = SHA-256 of exact source bytes, a NUL separator and the reader's display title. A title-only change therefore keeps the ID but changes its version. Data indices hash their TSV source. Historical event rows preserve the exact version reviewed; the current server manifest, built from the actual files, determines whether approval has become stale.
- D1: separate `fitatlas-doc-reviews` database, zero connection to product D1. Apply `schema.sql` through D1 query or Wrangler. No recurring paid product is created. Free tier limits still apply.
- Cloudflare Access: distinct self-hosted app covering only the two explicit destinations `fitatlas-docs.hamidshelf.com/review` and `fitatlas-docs.hamidshelf.com/review/*` (same path-scoped policy as QuietBox Docs). The root and reading routes remain public. OTP through the existing account IdP; allow exactly the authenticated account's owner email. The Worker additionally verifies signed RS256 JWT, issuer, app audience, expiry, not-before, token type, and owner email. JWKS fetched only from the configured HTTPS Access team origin; five-minute cache, refresh on unknown key. Fail closed for missing bindings or bad tokens. Origin and JSON Content-Type enforced on writes. No CORS. The private API accepts only the canonical hostname. All private responses are no-store. No client token, private feedback, or owner email in source files.
- Required worker bindings: `REVIEW_DB` (D1), `REVIEW_TEAM_DOMAIN` (HTTPS Access issuer), `REVIEW_AUD` (app audience), `REVIEW_OWNER_EMAIL` (verified owner, configured server-side only). Use existing account's Access policy, not a new shared password. Inspect bindings after each manual deployment.
- Operational sources: [Access JWT validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/), [application paths](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/app-paths/), [D1](https://developers.cloudflare.com/d1/).

## Data model and API

Single append-only `review_events` table:
`doc_id` + `revision` composite primary key, `doc_version` (64-char SHA-256), `status`, `feedback` (max 20,000 code units at API), UTC `saved_at`, `mutation_id` unique per document. Parameterized SQL. No destructive update route. The latest row is effective state. An approved document with mismatching content hash is exposed as `needs_rereview`; old approval remains in its audit history. All current docs are visible in dashboard (including zero-event docs), not just stored rows.

| Method / endpoint | Result |
|---|---|
| GET /review/login?return=ROUTE | Access login; safe allowlisted redirect to reader |
| GET /review/api/session | Authenticated owner; no identity fields exposed |
| GET /review/api/documents/ID | Current document/version/state and full revision history |
| PUT /review/api/documents/ID | JSON status, feedback, revision, version, mutation_id; creates next revision only if expected revision equals latest |
| GET /review/api/dashboard | All documents, status counts, progress and 15 newest events |
| GET /review/api/export.json | Manifest, current states and full history, including retired document IDs |
| GET /review/api/export.md | Markdown equivalent including retired events |

409 `revision_conflict` or `document_changed`: read newer value, preserve local draft, explicitly resolve. A one-statement conditional insert checks latest revision atomically. Exact retry of the last successfully applied mutation is idempotent. No blind overwrite. 400 validation; 401 login required; 403 origin/host; 404 unknown ID; 503 storage unavailable. Server returns no exception text.

Six selectable states: unreviewed, in_progress, approved, needs_changes, needs_research, rejected. Seventh state `needs_rereview` is derived, not directly stored. Progress = (total − unreviewed)/total; includes in-progress and stale approvals as previously reviewed, **not** the approval percentage. Approved count excludes stale approvals. Dashboard exposes separate counts.

## Reader behavior and privacy

The panel is next to the text on wide desktop, under document navigation on smaller screens. Same Vazirmatn (local OFL), light/paper/dark colors and accessible focus rules. Panel collapse & reading preferences are local. Feedback uses bidi plaintext and direction auto. No third-party client scripts. Saved timestamps displayed in Tehran time; exports use ISO UTC. Plain-text review contents inserted via textContent rather than HTML. A draft is kept under a separate per-document browser key until successful server save; it includes base version/revision and mutation ID. On error or token expiration, retain draft. Device-local drafts are not encrypted and should not be used on shared browser profiles. Drafts are never synced until explicitly saved. Cross-device use and exports require owner login.

## Operations, backup & rollback

1. Snapshot D1 with export or Time Travel before changing schema. Store backups privately, never in Git or public site.
2. Run `python build.py; python verify.py; node review/test.mjs` in handbook. For UI integration, install Playwright/Chromium, run `node review/test.mjs --serve` (local fixture, not production), then `node review/browser-test.mjs`; use CHROMIUM to select binary.
3. Deploy the generated worker to existing `fitatlas-docs` with the four bindings. Preserve Access app and existing domain/other product workers. Avoid deploying the old zero-binding config.
4. Verify public root 200; protected endpoints redirect to Access or reject unauthorized; verify owner account via OTP, save a test note only with owner's permission and confirm it appears on another device. Test mobile on a physical device.
5. Roll back Worker to previous version if needed, without deleting D1 or review events. Public docs can still load even if review API is unavailable. If restoring from backup, preserve newer events or use a separate copy for reconciliation.
6. Document version history is reconstructible from the documentation branch. No approval implies permission to change product code or publish a release.

## Design and verification

Adapted the existing reader rather than replacing it. Applied the Impeccable craft-floor and harden guides (read/operate modes, existing colors, responsive composition, error and empty states, explicit conflict resolution) and Mobile Native (16px inputs, usable touch targets, safe viewport). The original context launcher was not executable in this environment, so existing PRODUCT/DESIGN were read directly. The fixture tests use synthetic identities and an in-memory SQLite stand-in for D1; no production feedback is fabricated. Browser runner requires a real Chromium binary. 

### Release verification (2026-12-31)

- Worker deployment confirmed with all four review bindings; Access path and owner-only policy verified. Public chapter rendered in Cloudflare Browser Rendering (all 75 articles; guest editor hidden). Real /review/login presented the Cloudflare Access sign-in page. The D1 conditional INSERT/RETURNING executed with a deliberately false predicate: 0 changed rows; database remains empty.
- Build verification: 75 documents, 272 internal links, 848 pagination pages (including 12,452 TSV rows), stable IDs and 64-character versions. API unit/integration fixture passed all assertions in review/test.mjs, including concurrency and invalidation. 
- Browser Rendering tested the deployed reader with in-page mock API responses, isolated synthetic text and no real private API requests: desktop 1440×960 and mobile 390×844, editor visibility, draft storage, save, network error retention, conflict display and explicit resolution, collapse, dashboard, filter, restoration, history, no horizontal overflow. Screenshots inspected at both sizes. No fixtures were written to production. Local Playwright test runner could not launch since Chromium executable was missing in the sandbox; the test is available for independent execution. Real owner's OTP and a real authenticated write from two physical devices remain the owner's acceptance check.
- Main branch remained unchanged; no product, Actions or Release changes.


### Access parity follow-up

Aligned cloud access destinations with QuietBox Docs while retaining the same app ID, audience, and owner-only policy. Guest reading explicitly states that only private review requires sign-in; guests are not redirected by the reader. An expired access session clears the local session hint without deleting drafts.

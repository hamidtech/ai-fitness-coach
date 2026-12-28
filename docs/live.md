# Live deployment · 2026-12-28

[FitAtlas](https://fitatlas.hamid1375jamali.workers.dev) runs on the fitatlas Worker. Treat older planning documents as historical where they differ. The public gallery remains independent.

1. Build dist from the root with Node 24 and npm ci followed by npm run build. Preserve the MIME types of ES modules, CSS, manifest and binary model chunks. Never publish environment files, account keys or exported health data.
2. Apply server/live.sql to D1 fitatlas. It creates tables and indexes if missing. Existing review_queue is unrelated. Use isolated databases and buckets for staging.
3. Bind DB to D1 fitatlas, STORE to private R2 fitatlas-private and ASSETS to dist. Deploy server/live.mjs as a module Worker, compatibility date 2026-01-01, run_worker_first true. Do not enable a public R2 URL. OAuth uses the same origin as the app.
4. Run node server/live.test.mjs. On a test deployment create two synthetic accounts. Check private file download isolation, draft edits, OAuth revocation, account logout and mobile layout. Verify the model loads both chunks and legal notices are reachable. Roll back Worker code and static assets together.

## Data and trust

A browser-generated 256-bit key identifies the account by its digest. The server uses opaque hashed session tokens, a 30-day secure HTTP-only cookie, same-origin mutation checks and private no-store responses. Access keys are bearer credentials. There is no password reset or key rotation UI. An account owner must keep their key private. Registration is open. Before a broad rollout add rate controls, global storage budgets, recovery, retention controls and a security review.

fa_log is append-only. A single conditional insert checks the owner and expected revision. The latest non-draft version feeds metrics while a new draft waits. Discard appends a restoring or discarded revision. Approved updates refresh the dashboard after save, on focus and every 30 seconds while visible. Full account reads suit small histories only. No offline health cache. R2 uploads are bounded to 8 MiB each with a 256 MiB per-account preflight. File metadata and SHA-256 digest live in fa_files. Storage writes and subsequent record approval are separate operations. Monitor unattached objects. No automated removal yet.

## Release verification

Browser at 390px, synthetic meal and workout persisted across reload. Two live accounts could not see each other's tested record or WebP. Synthetic OAuth client exercised registration, consent, PKCE, tool discovery, draft, stale update, confirmation and revocation. Actual ChatGPT installation, physical PWA install and full historical migration are pending. No automatic transfer of prior private records to newly generated accounts.


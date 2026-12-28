# Live deployment · 2026-12-28

[FitAtlas](https://fitatlas.hamidshelf.com) runs on the fitatlas Worker. Treat older planning documents as historical where they differ. The public gallery remains independent.

1. Build dist from the root with Node 24 and npm ci followed by npm run build. Preserve the MIME types of ES modules, CSS, manifest and binary model chunks. Never publish environment files, account keys or exported health data.
2. Apply server/live.sql to D1 fitatlas. It creates tables and indexes if missing. Existing review_queue is unrelated. Use isolated databases and buckets for staging.
3. Bind DB to D1 fitatlas, STORE to private R2 fitatlas-private and ASSETS to dist. Run npm run worker and deploy build/worker.mjs as a module Worker. The server/worker.mjs wrapper must always verify Access before server/live.mjs. Use compatibility date 2026-01-01, run_worker_first true. Do not enable a public R2 URL. OAuth uses the same origin as the app.
4. Run node server/live.test.mjs. On a test deployment create two synthetic accounts. Check private file download isolation, draft edits, OAuth revocation, account logout and mobile layout. Verify the model loads both chunks and legal notices are reachable. Roll back Worker code and static assets together.

## Data and trust

The custom domain is fitatlas.hamidshelf.com. The Worker redirects the old workers.dev root. Public paths include /, /login, /guest, assets, OAuth discovery and token endpoints. /authorize redirects to /app/authorize. Protect /app and descendants with the FitAtlas Cloudflare Access application on the HamidShelf team. Only the email OTP identity provider should be allowed. Verify the audience and issuer in server/worker.mjs when changing environments. The Worker validates signed assertions and binds the app session to the verified subject. Browser calls use /app/api/. The legacy /api/ path is closed. Remote MCP uses OAuth with its own audience and does not accept the browser cookie.

The first account registration can bind a pre-existing owner by verifying the legacy key before registration. A new email without that key creates an empty workspace. No self-service merge or recovery. The app uses a random salt, browser PBKDF2-SHA256 with 600,000 iterations and a server digest, login delays, secure HttpOnly cookies and origin checks. Password changes revoke sessions. Restrict and monitor public enrollment and quota usage before broader rollout. Settings → Restore adds missing approved IDs from a trusted FitAtlas export, including profile data. It does not overwrite IDs, restore drafts, credentials, file bytes or sharing permissions.

fa_log is append-only. A single conditional insert checks the owner and expected revision. The latest non-draft version feeds metrics while a new draft waits. Discard appends a restoring or discarded revision. Approved updates refresh the dashboard after save, on focus and every 30 seconds while visible. Full account reads suit small histories only. No offline health cache. R2 uploads are bounded to 8 MiB each with a 256 MiB per-account preflight. File metadata and SHA-256 digest live in fa_files. Storage writes and subsequent record approval are separate operations. Monitor unattached objects. No automated removal yet.

## Release verification

Browser at 390px, synthetic meal and workout persisted across reload. Two live accounts could not see each other's tested record or WebP. Synthetic OAuth client exercised registration, consent, PKCE, tool discovery, draft, stale update, confirmation and revocation. V2 registration and sign-in tested locally with an injected test identity. Production verification includes the Access redirect, public UI and protected API boundary. Real mailbox sign-in, actual ChatGPT installation, physical PWA install and full historical migration are pending. No automatic transfer of prior private records to newly generated accounts.


# Architecture and status

**Live beta** · [Current deployment and remaining gaps](live.md) · [ChatGPT setup](chat-instructions.md). Earlier prototype notes below describe the pre-release baseline.

## Current boundaries

- Cloudflare Worker fitatlas-designs serves public, synthetic HTML. No user login or health writes. The preview loads Three.js and an external model from a CDN on demand. Use the optimized, attributed sports-only assets in production.
- The root Vite project is a separate prototype. Node 24 generates two GLBs from Open Anatomy 3D and notices before dev/build. Three.js uses OrbitControls, Raycaster and Meshopt. Approximate joint anchors come from the catalog. The app manifest is present. Offline sync and installed-device validation are pending.
- Provisioned D1 database fitatlas contains review_queue. R2 bucket fitatlas-private was created. Production bindings, object authorization, quota enforcement, authentication and full application tables still require validation and rollout. Do not assume any tier guarantees zero cost.
- server/mcp.mjs is an SDK adapter using web-standard HTTP and an injected principal. Local tests cover queue behavior. It has no public authenticated ChatGPT endpoint. Read [the draft contract](chat-instructions.md).

## Target flow

Web PWA or authenticated MCP → Worker validation → revisioned draft → explicit review → transactional D1 commit and audit → fresh dashboard queries. Private files go to R2 with owner, key, checksum, version, media type, dimensions and retention metadata in D1. Drive is an export/backup destination after migration.

Use a trusted identity gateway. Verify issuer, audience, expiry, subject and scopes. Derive owner on the server. Scope all keys, joins, exports, jobs, search, files and mutations by owner. Verify authorization for every download. Keep personal responses out of shared cache, logs and public builds. Never cache medical records offline by default. Clear local user state on logout. Require conflict review when offline changes diverge.

## File preparation

Prototype accepts one input up to 32 MiB. Browser-decodable images become WebP with longest edge at most 2048px, quality 0.86. PDF.js and pdf-lib rasterize up to 30 pages at 2200px longest edge with JPEG quality 0.84. These are trial settings. A converted copy may be larger, lose searchable text, signatures, links and forms or impair OCR. Retain the original separately when necessary. Test fine print and reading direction. Never overwrite the source automatically.

Before enabling uploads, verify byte signatures, decoded pixel limits and PDF complexity server-side. Strip location metadata, limit per-user storage and requests, check duplicate bytes within the same owner, clean abandoned uploads and verify restore of D1 plus R2 references. Keep originals and generated derivatives under independent retention rules.

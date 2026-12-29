# FitAtlas

[Analytics and Search Console](docs/analytics.md)

[Sharing, admin and health file exchange](docs/sharing.md)

[Open FitAtlas](https://fitatlas.hamidshelf.com) · [MCP setup](docs/chat-instructions.md) · [Brand book](docs/brand/README.md) · [Handoff](docs/README.md) · [Roadmap](ROADMAP.md)

[Login](https://fitatlas.hamidshelf.com/login) · [Guest demo](https://fitatlas.hamidshelf.com/guest) · [Private app](https://fitatlas.hamidshelf.com/app)

Cloudflare Access verifies an email before registration or sign-in. Use a username and password. Returning beta users should supply their former key in the optional migration field during registration to retain the same account. No automated password recovery yet. Do not send credentials in chat.

Settings groups private profile, measurements, targets, appearance, shared access, notifications, ChatGPT permissions, export, restore and administration. Medical details are optional and excluded from sharing. Enabling profile access in Settings extends access to connected MCP clients. Regular body logs, meals and workouts remain accessible to authorized clients.

## Live beta

- Select **+ Log**, choose a record type and date, review and confirm. Different exercise loads belong on separate rows. Use Details to correct a record. Unconfirmed drafts remain separate from the dashboard.
- Overview shows the selected day and preceding six days. Targets are user-entered snapshots. Week log averages count recorded days, including partial days. Missing measurements are excluded. Dates use Asia/Tehran.
- Body atlas uses Three.js, selectable male/female models and manually tagged muscle groups. Upper arm meshes combine biceps and triceps. Joint markers are approximate. Read [credits](ATTRIBUTION.md).
- Uploads are private. Supported photos become WebP. PDFs may be flattened and lose selectable text. Keep originals. Settings export includes current records and queued drafts, excluding file bytes and historical revisions.
- Manual entry and authenticated MCP are available. ChatGPT account installation is separate. Existing spreadsheet and wearable records are not imported automatically. There is no direct Fitbit sync, autonomous OCR, offline write queue or verified backup restore yet.

## Development

Node 24. Run `npm ci`, `node server/live.test.mjs`, `node server/health.test.mjs`, `npm run build` and `npm run worker`. The build prepares sports-only model chunks and attribution notices. Use `npm run dev` and open /guest for the public sample only. Private functions require the Worker environment. See [deployment notes](docs/live.md).

[Design gallery](https://fitatlas-designs.hamid1375jamali.workers.dev/#overview) · [Approved snapshot](design/baseline/index.html) · Retired Android code on archive/android-2026-12-28.


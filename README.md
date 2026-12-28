# FitAtlas

[Sharing, admin and health file exchange](docs/sharing.md)

[Open FitAtlas](https://fitatlas.hamid1375jamali.workers.dev) · [MCP setup](docs/chat-instructions.md) · [Brand book](docs/brand/README.md) · [Handoff](docs/README.md) · [Roadmap](ROADMAP.md)

A private-by-account training, food, hydration and body log. The public landing page is an interactive sample. Create a workspace by generating an access key in the browser. Save it in a password manager before continuing. There is no email recovery. Never paste a key in chat or a repository.

## Live beta

- Select **+ Log**, choose a record type and date, review and confirm. Different exercise loads belong on separate rows. Use Details to correct a record. Unconfirmed drafts remain separate from the dashboard.
- Overview shows the selected day and preceding six days. Targets are user-entered snapshots. Week log averages count recorded days, including partial days. Missing measurements are excluded. Dates use Asia/Tehran.
- Body atlas uses Three.js, selectable male/female models and manually tagged muscle groups. Upper arm meshes combine biceps and triceps. Joint markers are approximate. Read [credits](ATTRIBUTION.md).
- Uploads are private. Supported photos become WebP. PDFs may be flattened and lose selectable text. Keep originals. Account export includes current records and queued drafts, excluding file bytes and historical revisions.
- Manual entry and authenticated MCP are available. ChatGPT account installation is separate. Existing spreadsheet and wearable records are not imported automatically. There is no direct Fitbit sync, autonomous OCR, offline write queue or verified backup restore yet.

## Development

Node 24. Run `npm ci`, `node server/live.test.mjs`, and `npm run build`. The build prepares sports-only model chunks and attribution notices. Use `npm run dev` for the public sample only. Private functions require the Worker environment. See [deployment notes](docs/live.md).

[Design gallery](https://fitatlas-designs.hamid1375jamali.workers.dev/#overview) · [Approved snapshot](design/baseline/index.html) · Retired Android code on archive/android-2026-12-28.


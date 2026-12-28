# FitAtlas

[Approved design preview](https://fitatlas-designs.hamid1375jamali.workers.dev/#overview) · [Product and engineering handoff](docs/README.md) · [Brand book](docs/brand/README.md) · [Roadmap](ROADMAP.md)

The design baseline approved on 2026-12-28 combines 10 / 04 / 06 / 07. The root Vite app is the earlier technical prototype. To review the selected direction, open [the separate gallery snapshot](design/baseline/index.html) in a browser with the hash `#overview`. No personal records are included. Production rollout is pending.

## Technical prototype
English-first PWA design study. Android is retired and preserved on archive/android-2026-12-28. Only synthetic examples belong in this public project.

Run Node 24, npm ci, npm run build, npm run preview. The prebuild step generates both sport models and license notices. No external model hosting required. Model sources and changes are documented in ATTRIBUTION.md and public/notices.txt at build time. The three layout studies share a sample dataset. Joints are approximate catalog landmarks. Combined upper arm mesh does not distinguish biceps and triceps. Body presets are generic, with no photo reconstruction.

Files prepares local WebP copies up to 2048px and optional 2200px raster PDF copies up to 30 pages. Preserve originals separately. Visual review required. Browser decoder support varies. No uploads or accounts in this build.

## MCP
Run node server/test.mjs to check the stateless SDK handler using local SQLite. The server module is an adapter for a future authenticated Worker. Never derive principal from the request body or an unsigned header. Verify OAuth issuer, audience, subject, scopes and a user-approved single revision before calling serve. The review table is staging only. An approval receipt acknowledges the queue and does not imply import into production metrics. No live ChatGPT connection until an OAuth gateway and an approval UI exist.

## Product references
- https://www.ui-skills.com/skills/addyosmani/accessibility
- https://github.com/heydamir/unslop by Damir Sokolovsky (CC BY 4.0), used for design guidance.
- https://github.com/p3cStudio/opengym for feature research only. No source or media copied.

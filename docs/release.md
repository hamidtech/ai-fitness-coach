# Verification and recovery

**Live beta** · [Current deployment and remaining gaps](live.md) · [ChatGPT setup](chat-instructions.md). Earlier prototype notes below describe the pre-release baseline.

The approved design snapshot is [design/baseline/index.html](../design/baseline/index.html) at SHA-256 f9a919cbd288ce9aa6d38f3115a41778c1335c7a6574415c6190b9444f07a781. Its original URL is https://fitatlas-designs.hamid1375jamali.workers.dev/#overview. The Worker supplies noindex and no-store headers. The URL is public.

## Local review

```sh
sha256sum design/baseline/index.html
python3 -m http.server 8080 --bind 127.0.0.1 --directory design/baseline
# Open http://127.0.0.1:8080/#overview
```

For the separate technical prototype use Node 24, npm ci, npm run build, node server/test.mjs and npm run preview. Generated models, notices and local databases stay untracked. The demo gallery has no dependency on D1.

## Before release

- Check 360px, tablet and desktop widths, keyboard navigation, text zoom, screen reader names, contrast, WebGL failure and low-memory Android. Test all four routes, row-to-day navigation, corrections and temporary water updates.
- Verify Persian/Arabic character variants, RTL isolation, duplicate aliases and local midnight. Compare all four screens after the same edit. Check unknown weight versus zero added load.
- Test cross-account reads, edits, exports, uploads, search and restore. Reject invalid grants and superseded approvals. Simulate retries, interrupted sync and duplicate import.
- Verify actual font, model, dependency and media terms. Confirm user-facing license links and required bundled notices. Do not reuse restricted legacy art without clearance.
- Keep a known-good build and database backup. Deploy to an isolated preview with synthetic records first. Restore the prior Worker version for UI faults. Pause writes and reconcile receipts before database restoration. Do not roll back data blindly.

# FitAtlas handoff · 2026-12-28

**Live beta** · [Current deployment and remaining gaps](live.md) · [ChatGPT setup](chat-instructions.md). Earlier prototype notes below describe the pre-release baseline.

| Document | Use |
|---|---|
| [Product](product.md) | User journeys, screen mapping, acceptance criteria |
| [Brand book v1.0](brand/README.md) | Identity, voice, color, typography and logo selection |
| [Design tokens](brand/tokens.json) | Machine-readable baseline values |
| [Architecture](architecture.md) | Deployed resources, security boundaries, ingestion |
| [Data and migration](migration.md) | Field semantics, reconciliation and recovery |
| [Chat instructions](chat-instructions.md) | Review protocol for a future authenticated integration |
| [Verification and release](release.md) | Reproduce, compare, test and roll back |
| [Source notices](../ATTRIBUTION.md) | Anatomy credits |

### Decision log

1. Replace the legacy native app with an English-first, international, multi-user web PWA. Preserve the old app at `archive/android-2026-12-28` (8dd8c25). No Android release maintenance planned.
2. Keep the ten design experiments as reference. The owner approved the combined preview as the design baseline. Four distinct surfaces share navigation, date and data definitions. This approval covers design direction only.
3. Use synthetic examples in the public repo and public review site. Keep import manifests, personal source identifiers, medical context, photos and credentials private.
4. Adopt runner F and nutrition leaf, study 18 → 06. See the brand book for export rules.
5. Keep the working prototype, public review gallery and future authenticated application distinct. Neither publishing a gallery nor creating infrastructure makes health ingestion live.

For a new contributor, read product and brand first, run the release checks, then choose an unchecked item in the roadmap. Record decisions and deviations here.

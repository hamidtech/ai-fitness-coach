# FitAtlas handoff · 2026-12-28

| Document | Use |
|---|---|
| [Product](product.md) | User journeys, screen mapping, acceptance criteria |
| [Brand book v0.1](brand/README.md) | Identity, voice, color, typography and logo selection |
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
4. Select a mark from 36 studies before fixing a logo, custom lettering or app icon. No variant has been selected.
5. Keep the working prototype, public review gallery and future authenticated application distinct. Neither publishing a gallery nor creating infrastructure makes health ingestion live.

For a new contributor, read product and brand first, run the release checks, then choose an unchecked item in the roadmap. Record decisions and deviations here.
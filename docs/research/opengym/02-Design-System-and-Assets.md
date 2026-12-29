# 02 — Visual system, UI craft, responsive & assets

Evidence: pinned frontend/src/index.css, admin.css, coach.css, components/Icon.jsx, Glyph.jsx, lib/glyphs.js, views/FocusView.css, lib/page-motion.js, website/brand.html, website/styles.css, NOTICE.md. Live screenshots index doc 10. مقادیر مستند کد است نه نسخه پیشنهادی FitAtlas.

## 1. Separate brand from UI
Official website: brand ink/paper/lime، wordmark، icon construction، clear-space/min-size، light/dark، contrast/misuse، app icon/type/imagery/tone/banner/kit/changelog. Source website/brand/kit، scripts/brand. Marketing black، accent lime، app screenshot hero. App neutral iOS-inspired surfaces + per-account accent. **No copying mark/domain/logo/brand into FitAtlas.** Code license ≠ trademark.

## 2. Exact application tokens
| Role | Dark | Light |
|---|---|---|
| bg | #000000 | #f2f2f7 |
| elevated bg / sheet | #0e0e10 | #f7f7fa |
| grouped surface | #1c1c1e | #ffffff |
| nested/pressed | #2c2c2e | #ececef |
| controls/off track | #3a3a3c | #e3e3e8 |
| floating surface | #2c2c2e | #ffffff |
| floating outline | rgba(255,255,255,.09) | rgba(60,60,67,.10) |
| primary text | #ffffff | #000000 |
| secondary text | rgba(235,235,245,.60) | rgba(60,60,67,.75) |
| tertiary | rgba(235,235,245,.32) | rgba(60,60,67,.30) |
| quaternary | rgba(235,235,245,.18) | rgba(60,60,67,.16) |
| separator | rgba(84,84,88,.60) | rgba(60,60,67,.29) |
| brand accent new profile | #a3e635 | #84cc16 |
| brand contrast foreground | #0c0e12 | #0c0e12 |
| brand light text ink | — | #4a7a0e |
| blue | #0a84ff | #007aff |
| green system | #30d158 | #34c759 |
| error red | #ff453a | #ff3b30 |
| orange | #ff9f0a | #ff9500 |
| yellow | #ffd60a | #ffcc00 |
| teal | #40c8e0 | #30b0c7 |
| indigo | #5e5ce6 | #5856d6 |
| pink | #ff375f | #ff2d55 |
| purple | #bf5af2 | #af52de |
| mint | #63e6e2 | #00c7be |
| brown | #ac8e68 | #a2845e |
| grey | #8e8e93 | #8e8e93 |

Accent brand/lime/sky/orange/violet/pink/red/teal/gold + custom. Separate foreground/ink vs fill esp light; acc-soft mix16%, acc-line mix38%. Seasonal and text scaling; light secondary darkened for contrast; source comments report contrast, not full WCAG test.

## 3. Type, geometry, materials
System stack -apple-system/BlinkMacSystemFont/SF Pro Text/SF Pro Display/Segoe UI/Roboto/system-ui/sans-serif; mono account/technical tokens. 11/12/13/15/16/17/20/22/34px at 16 base rem; 34→30 ≤420px; 400 normal/600 emphasis, not all 700/800. LH 1.06/1.2/1.29/1.38; tracking -.028/-.021/-.01/-.004em. Tabular numbers. Small/control/large/XL radii 8/12/16/22px, card14, pad16, hairline .5. Grouped list and inset separator after icon rail instead of bordered cards everywhere.
Material: neutral steps; overlay brighter faint outline dark or shadow light; translucent fixed bar. Primary fill/secondary ghost/destructive semantic; switches, segmented, chips, steppers, numeric, inline editor, reorder, undo toast, bottom sheet/keyboard. Rows align icon/title/value/chevron; one action. Huge heading for page, small context label, not decorative number/filler.

## 4. Icon, image and animation system
- Hand-authored SVG components/Icon.jsx: 24×24 currentColor, rounded cap/join, stroke 1.7; named inactive/active tab variants, semantic pictograms. Settings icon colored tile. **141 glyph names**, exact complete inventory [08](08-Independent-Coverage.md). Glyph.jsx/lib/glyphs.js routine glyphs distinct from chrome, optional emoji/streak. Brand/native app icons/ adaptive/ watch/ shortcuts separate.
- Exercises: MP4/WebP preview/animation, missing-media fallback, custom image/video, substitutes, sex illustration preference; loader/cache ex-media.js, media-store*, media-ingest.js, video-shrink.js. Licensed art observed not harvested.
- MuscleMap 2D front/back zones, gender switch separate from drawing preference; color by legend, textual info; no skull or internal organs; not Three.js or personalized avatar. 
- Manifest 6,554 JSON, 6,554 MP4, 6,554 WebP. MP4 total 164,340,197 bytes; WebP 34,820,236 bytes. Demo count 5,632; discrepancy reason unverified. Metadata counts not playable checks. Catalog aliases/translations separate. 
- Motion: 140ms / 220ms, cubic-bezier(.32,.72,0,1); press .97 regular, .92 small, .985 card; list fill rather than scale. Switch knob stretch/timer button darker. Route depth forward/back slide, tabs fade; edge swipe-back, scroll restore, focus trap, Escape. Reduced motion, user preference/safe-area; swipe rows copy/delete+undo; reorder keyboard alternative; sheet drag vs scroll. Rest timer independent of route. Live transient overlay during Stats rendering and seasonal lights/snow distracting but optional; no timing benchmark.

## 5. Responsive/mobile/a11y
- #app max1080 ≥1000px, narrow640 centered, wider Stats/Library; trainer admin 1180. ≤420 title adjust, 480/430/400/359 narrow controls/set rows. Fixed nav safe area max(env inset, native-sab), status native-sat, connection banner. Logical inline positioning, keyboard-safe scroll, native back, focus, orientation & keep awake.
- Mobile-native: full-screen destination, explicit back, predictable bottom action. Dense numeric entry stepper/direct input. Stats long scroll sticky anchor vs many nested tabs. 
- AR/FA/HE and other locale runtime, Bidi/fallback/plural/range/units; website claims 27 interface languages, 23 exercise-name and 17 instruction languages, catalogue i18n 25 files not equivalent to complete translations. Food original-script preservation separate. Screen reader/actual Persian journey & mobile device not tested; contrast/native pixel-perfect not asserted.
- Applied UI craft/mobile-native/impeccable review principles: hierarchy first, intentional animation and density, accessible controls, consistent behavior. Weaknesses: centered pages underuse large desktop; feature discoverability, optional seasonal overlays, dense small touch rows, fatigue/strength deceptively precise. FitAtlas independent approved brand; subtle contextual hue, not clone. Food timeline, training active session, body & recovery, trends, settings; first class onboarding/guest/share/inbox/admin. 
   
## 6. Licensing and distribution boundaries
| Resource | Condition from upstream notice | FitAtlas action |
|---|---|---|
| App/backend code | AGPLv3; holder-specific App Store/Play exception for original author's builds, not blanket fork permission | clean-room reimplementation or comply AGPL, confirm target licensing |
| Gym Visual | non-AGPL. Unmodified provided 180px assets only limited noncommercial openGym-fork terms with notice; independent/commercial use needs direct permission; HD/plus separate. Explicit no AI train/prompt/feed/basis | no copying/redistributing/training/reference ingestion; obtain direct license or independently permitted assets |
| MuscleMap | MIT + attribution in NOTICE | evaluate exact geometry/source/license |
| Original ExerciseDB text | 1,324 original records MIT; later additions/translations AGPL | provenance per record; no indiscriminate import |
| Garmin SDK | closed SDK/build terms, not F-Droid build | no assumption of redistributability |
| Brand | name/mark use limited by guidelines; distinct fork identity | existing FitAtlas brand + attribution section |
| Dependencies/fonts | package license/NOTICE; version differences: NOTICE درباره MLKit 7.x است اما frontend/package.json نسخه ^8.2.1 و Capacitor ^8.5.3 دارد؛ QR lean-qr MIT و jsQR/MLKit Apache 2 طبق NOTICE | release SBOM + attribution; verify exact lockfile/license versions |

[NOTICE](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/NOTICE.md) · [catalogue media notice](https://github.com/DuarteSantos8/openGym/blob/1160bc003c7f568482331a089dcba18e6a472036/catalogue/media/NOTICE.md) · [brand guide](https://opengym.ch/brand.html). Source-notice analysis, not legal advice. No upstream raw code/art/health records on public branch; screenshots of public UI only in private evidence.

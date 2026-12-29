# Emil interface review

Reviewed production source for the nutrition dashboard using emil-design-eng and mobile-native; motion checked against review-animations standards. Core data remains in Google Sheets.

| Area | Before | After | Why |
| --- | --- | --- | --- |
| Trend and activity charts | 520–720ms reveal on range changes | Immediate data display | Frequent navigation should not replay decoration |
| Daily gauges and macro bars | 460–620ms value transitions | Immediate values | Keyboard/date navigation must stay responsive |
| Body visualizer | Continuous requestAnimationFrame | Render on interaction/resize, stop when hidden | Idle GPU work provides no benefit |
| Body motion | Damping always enabled | Live reduced-motion preference | Respect user motion settings |
| Controls | Some hover styles applied on touch | Capability-gated hover and short press feedback | Avoid sticky touch hover |
| Calendar | Persian default in English | Language-appropriate default and complete date labels | Predictable controls |
| Dialogs | Background scroll and viewport clipping | Scroll lock, dynamic viewport limits, safe-area padding | Reachable content on mobile |
| Preferences | Storage exceptions could interrupt controls | Session preferences work without storage | Graceful degradation |
| Localization | Input values were translation candidates | Input state excluded; duplicate dictionary keys removed | Preserve user input and valid TypeScript |
| Loading | Forced 720ms delay | No artificial minimum | Show ready data immediately |
| Master cards and tooltips | Long text could exceed containers | Wrapping and minimum-width constraints | Handle long food/activity names |
| Fresh data | Response accepted without client shape check | Reject incompatible snapshots | Keep known usable data on errors |

Coverage: navigation/header controls, daily summary and energy insight, metrics, meal list and modal, date picker, trend and activity charts, daily/weekly gauges and shared gauge primitives, body viewer and Zepp cards, Food Master and Activity Master filters/cards/calculator, loading/freshness, localization and responsive styles. Retained existing layout and data model.

Validation: TypeScript, production build, artifact validation and four existing automated tests. The model asset retains all 17 morph targets. Structural tests are not a substitute for interactive WebGL rendering. No physical-phone verification or browser interaction QA was available in this environment. A direct request to the public API returned HTTP 403; live Google Sheets/Apps Script accuracy is not certified by this UI pass. Apps Script was not deployed during this work.

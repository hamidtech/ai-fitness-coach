# Interface system

This dashboard uses a small semantic system rather than page-specific visual rules.

## Principles

- English and Persian are authored as product states, not DOM mutations.
- Missing data is distinct from zero and remains visibly labeled.
- One primary action per task: refresh data, log a meal, or inspect the source.
- Dense health data stays scannable through progressive disclosure.
- Motion explains state changes and respects `prefers-reduced-motion`.

## Semantic tokens

| Contract | CSS token | Use |
| --- | --- | --- |
| Page surface | `--surface-page` | App background |
| Panel surface | `--surface-panel` | Cards and dialogs |
| Subtle surface | `--surface-subtle` | Segmented controls and empty states |
| Primary text | `--text-primary` | Titles and values |
| Secondary text | `--text-secondary` | Help and metadata |
| Focus ring | `--focus-ring` | Keyboard focus in light and dark themes |
| Control radius | `--radius-control` | Buttons and inputs |
| Panel radius | `--radius-panel` | Cards and sections |

## Typography

The interface uses self-hosted variable fonts so language changes do not depend on a third-party font request:

- English: **Geist UI**
- Persian: **Vazirmatn UI**

| Role | Size | Line height | Weight |
| --- | --- | --- | --- |
| Display | 34–44px | 1.08 | 650 (English), 700 (Persian) |
| Title | 22px | 1.3 | 650–700 |
| Heading | 18px | 1.3 | 600–700 |
| Body | 16px | 1.6 | 400 |
| Label/control | 14px | 1.4 | 500–600 |
| Caption/metadata | 13px | 1.45 | 400–600 |

- Persian headings use a roomier line height and no tracking.
- Numeric health values use tabular lining figures for stable comparison.
- Controls and data labels do not drop below 13px; mobile inputs remain 16px to prevent browser zoom.
- Headings use balanced wrapping and longer descriptions use pretty wrapping where supported.

## Component contracts

- Interactive targets are at least 44px on primary navigation and utility controls.
- Tabs expose `tablist`, `tab`, `aria-selected`, and visible selected states.
- Modal dialogs trap focus, close on Escape, and restore focus to the trigger.
- Charts expose a concise accessible summary; missing points keep their place and are not converted to zero.
- Overview comparison bars use a shared kcal scale, show each available target as a labeled dashed marker, and state the numeric difference in text rather than relying on color alone.
- `activityCalorieTarget` is optional: when absent, Activity explicitly says no target is set and does not invent a benchmark.
- Activity bars expose date, duration, and energy in a hover, focus, and tap tooltip; displayed calories are rounded to whole kcal.
- Activity chart modes are shareable with `?activity-view=combined|duration|energy`.
- English mode uses Gregorian dates and contains no Persian UI copy except the explicit `فا` language control.
- Persian direction reverses only the arrow glyphs; Previous and Next keep their semantic meaning.

## Navigation shell

- Desktop uses a quiet fixed rail with two groups: daily views and master references.
- Mobile renders the same five destinations as separate translucent bottom controls; only the active control expands to show its short label.
- The mobile daily header keeps the date picker and primary actions in a compact control band; supporting explanation is hidden there because the navigation context already identifies the view.
- Navigation state never changes text weight. Background, text color, and the active icon communicate selection.
- The bottom dock accounts for the safe area and the workspace reserves enough bottom padding so it cannot cover content.

## Color direction

- Core surfaces use near-black and charcoal in dark mode, and cool neutral off-whites in light mode.
- Blue is the sole interface accent for navigation, focus, links, and chart emphasis.
- Green, amber, and red remain reserved for health-data status and warnings.
- Routine product surfaces do not use decorative gradients.

## Initial loading

- The first client load refreshes the Sheet snapshot automatically and shows a product-specific loading instrument for at least 720 ms.
- Loading falls back to the embedded snapshot after 4.5 seconds rather than blocking access indefinitely.
- The signal and progress animations stop under `prefers-reduced-motion`; the completed static composition remains readable.
- Loading copy describes actual work only: read-only mode and synchronization with the latest Google Sheet snapshot.

## Stress route

`/activity-chart-lab` renders empty, single-record, sparse, and 14-day data shapes using the production Activity Chart. Keep this route available for regression checks until the product owner asks to remove it.

## Chart interaction and motion

- Trend charts keep null days as visible gaps; they never connect across missing records or coerce them to zero.
- Pointer, touch, focus and arrow-key inspection share one cursor and one bilingual tooltip contract.
- Actual values use a restrained area tint, averages stay secondary, and targets remain dashed so meaning does not depend on color alone.
- Activity bars grow from the baseline in a short capped stagger. Trend lines use one directional reveal; neither motion repeats during ordinary inspection.
- Overview target bars and configured macro bars animate with transforms, retain their numeric status copy and keep the target marker visible.
- `prefers-reduced-motion` removes all chart entrance and value-change animation while preserving the final chart state.

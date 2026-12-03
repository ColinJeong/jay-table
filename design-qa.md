# Jay mobile redesign QA — 2026-12-03

final result: passed

## Source and intended changes

Source visual truth: `../audit-2026-12-03/02-home-short-viewport.jpg`, `03-explanation.jpg`, `04-calendar.jpg`, `05-preferences.jpg`, `06-high-appetite.jpg`; user-supplied Kakao screenshot in `01-kakao-entry.jpg`. The complete audit in `../audit-2026-12-03/report.md` is the authorized redesign specification, so old layout fidelity is intentionally superseded by its seven findings. User photos inform the regenerated portrait; originals are outside this public repository.

Implementation evidence: ignored local `qa/home-390.jpg`, `home-360.jpg`, `hungry-390.jpg`, `hungry-360.jpg`, `calendar-390.jpg`, `preferences-390.jpg`, `explanation.jpg`, `dish-390.jpg`, `empty-360.jpg`.

Paired visual comparison inputs opened and reviewed: `qa/home-comparison.jpg`, `calendar-comparison.jpg`, `preferences-comparison.jpg`, `explanation-comparison.jpg`. Each contains old and new 390×670 captures side by side. Both original images were 390×670 pixels at 390×670 CSS viewport; no density scaling was needed. Additional 360×600 captures were reviewed at native size. Full-size paired views render all text and detail clearly, so separate zoomed crops were unnecessary.

## Findings and changes

All P1/P2 issues in the source audit are addressed:

1. Forecast comes first: no repeated page title or week strip before the answer. Today/tomorrow and direct date selection remain available. On 360×600, forecast title starts at y161, reason ends at y354, three primary dishes end at y574; no horizontal overflow.
2. One primary meaning: home shows expected appetite in words. Preference score and hunger arithmetic are inside a collapsed advanced explanation.
3. Consistent color: coral means high expected appetite on both home and calendar; selected day has a dark outline and today an underline. Calendar shows words instead of preference scores.
4. No fixed bottom navigation. Calendar and settings have 44px header controls; food and explanation remain visible in short viewports.
5. Status, imagined child voice and concrete reason have distinct roles. Explanation explicitly identifies the voice as a preference-based forecast, not a statement the child actually made. No actual intake or snack assumption is required.
6. Darker supporting text, larger menu labels and controls; native select inputs with explicit labels and visible focus states. Calendar text is 13px instead of 10px; dates use the full cell as target. Sage canvas and light card provide separation without busy imagery.
7. Six compact natural-language preference choices and save action fit within the 390×670 settings screen. Guardian wording is in an optional disclosure. Unknown and neutral persist independently. Unchanged legacy numeric preferences and snapshots retain their values.

## Comparison iterations

- First render: long fish name broke awkwardly; shortened only its home label to ‘삼치 데리야끼조림’, retaining the full original in menu/details. Tightened forecast spacing and reason. Final home captures show all three dishes within 360×600.
- Settings first render: guardian field pushed save action down. Moved it below main preferences into a disclosure; compacted rows. Final `preferences-comparison.jpg` shows all six choices and save action in the viewport.
- Final paired comparisons: no actionable P0/P1/P2 findings. Old spiky teal cartoon is intentionally replaced by a more portrait-like pixel illustration with straight dark hair and a red shirt, as requested.

## Five visual surfaces

- Typography: local Pretendard retained; 24–26px forecast heading, 18–19px child voice, 15px reason, 14px menu labels; no clipped main copy.
- Spacing/layout: compact header, one forecast card, meal tiles, progressive disclosure; 360 and 390 widths have no horizontal overflow. Desktop retains the mobile column.
- Color/tokens: pale sage canvas, dark green text, off-white card; high-appetite coral consistently scoped. No decorative gradients.
- Images: generated transparent character set inspected; straight fringe, facial proportions and red shirt reflect references. Existing generated food images reused. No visible missing images; new wide OG card inspected with exact Korean copy and safe margins.
- Copy: predictions are labelled as estimates; explanation precedes formulas; ‘네모햄’ retained; no precision implied by foreground scores.

## Verification

Browser: Chrome with content viewports 390×670 and 360×600, not actual Kakao app emulation. Checked today/tomorrow, high-appetite marker, calendar, date selection, holiday empty state, preference change/save/reload/reset, individual-food dialog, explanation, disabled future records. Browser error/warning logs were empty. Model tests pass all 18 meal days, classification and snack scenarios, date boundaries, unknown-vs-neutral persistence, legacy record/snapshot preservation and exact-score compatibility.

Motion is limited to three 1.5s iterations on high-appetite days; reduced-motion CSS disables animation. Native dialogs provide modal focus, and page changes focus the main region.

## Remaining validation limits

Actual iPhone Kakao chrome/keyboard, VoiceOver, device font enlargement and real parent usability trials were not tested. Kakao share cache refresh is outside browser preview verification; OG metadata and public asset response are checked during deployment. Appetite is a transparent heuristic, not a validated intake forecast.

## Portrait spacing refinement

The user rejected the v3 avatar assets; those were never deployed and are excluded from this change. Existing v2 portrait is framed closer using an image viewport: 150px base portrait inside the existing 106px area, 140px hungry portrait to keep the rice bowl visible. No layout height increase or prediction changes. Verified rendered normal state at 390×670 and 360×600 and hungry state at 390×670; no text overlap, clipped face or missing assets. Browser logs empty. Evidence: `qa/portrait-close-390.jpg`, `portrait-close-360.jpg`, `portrait-hungry-390.jpg`. Reduced-motion override retained. Result: passed.

## Complete food catalog and input fixes

User evidence: three supplied Kakao screenshots of December 11, the clipped native date input, and the irrelevant canned-ham checkbox in the tofu-soup preference dialog. Scope: preserve the current design and portrait; replace missing food placeholders, contain the date control, remove per-food ham tagging.

Comparison evidence: `qa/food-dec11-comparison.jpg`, `food-date-comparison.jpg`, `food-preference-comparison.jpg`, opened and visually reviewed. Source images were cropped to app content (590×1010, excluding Kakao chrome) and normalized to 390×670 beside local Chrome captures. Browser font/control rendering differs from iOS; this comparison establishes the intended layout changes, not actual-device equivalence.

- First three dishes now show jajang rice, tofu soup and fried dumplings. Expanded menu rows include side-dish pictures; breakfast and afternoon snack have labelled pictures. Food titles and editing controls remain available.
- Exact menu-name mapping covers the December catalog. The deployment check rejects missing mappings or missing/invalid PNG files.
- Date input uses an explicitly shrinkable grid cell, zero minimum inline width, border-box sizing and WebKit date-value styling. At 320×568 the dialog client/scroll widths were both 290px and the input was 250px. At 360×600 both widths were 330px and input 290px. No horizontal overflow. Selected December 11 and confirmed the correct menu.
- Tofu-soup dialog contains only the food preference control and save action. The obsolete ham checkbox and helper are absent. Model checks verify canned-ham names and retain existing explicit food scores while dropping old ham tags.
- Full menu and snacks inspected at 390×670; all displayed images loaded. Expanded rows also fit 320×568 with document width equal to viewport width. Evidence: `qa/food-expanded-390.jpg`.
- Typography, sage/coral colors, forecast hierarchy and v2 portrait remain consistent; no new animation or prediction formula change.

Limit: actual iPhone Kakao native date picker and keyboard were not available for direct testing. CSS addresses the reported WebKit intrinsic-width issue; browser-size checks are Chrome checks.

Final catalog verification: 107 new individually generated and visually reviewed transparent PNGs saved; all 119 unique menu names pass `scripts/check-food-assets.cjs`. Model and migration tests, JavaScript syntax and whitespace checks pass. Result: passed within the browser/device limits above.

## Home-screen app (PWA)

Added a scoped manifest, 180/192/512px rice-bowl icons, standalone launch, safe-area padding, and a quiet installation link below the existing content. Installation help uses a labelled native dialog with Safari steps, an Android disclosure, and a copyable address. Supported browsers expose their native install prompt; installed standalone sessions hide the installation link. No notification permission or push subscription is requested.

Service worker precaches the app shell, menu data, font, icons and portraits; food images cache only on request after activation. The generated version hashes the shell and worker so deployments update atomically after old app windows close. Cache cleanup is limited to this app's cache namespace; localStorage is untouched.

Verification: model regression tests and PWA checks pass (manifest subpath resolution, icon dimensions, offline navigation, cache scope, image caching, quota failure fallback, unrelated-cache preservation). Chrome displayed the native install affordance. With the local HTTP server stopped, a previously unvisited `today.html?pwa-offline-check=1` navigation still rendered the forecast and all three previously cached food pictures. This checks origin-unavailable operation, not device airplane mode. Installation dialog fits 320×568 without horizontal overflow: viewport/document width 320px, dialog client/scroll widths 290px. Also inspected at 390×670. Evidence: `qa/pwa-install-320.jpg`, `pwa-install-390.jpg`, `pwa-server-offline.jpg`.

Limits: actual iPhone home-screen installation, native Safari/Android install UI and safe-area behavior require device verification. Browser storage is separate across environments; the installation guide explains that Kakao preferences may not automatically transfer. Result: passed within those limits.

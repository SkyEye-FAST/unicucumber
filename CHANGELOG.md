# Changelog

All notable changes follow the rules in [Versioning](docs/versioning.md).

## [Unreleased]

## [1.13.0] - 2026-12-12

### Changed

- Streamline global styles with a two-tier Sage+Grass semantic color palette, transient theme-switch transitions in `useTheme`, unified `accent-color` and `scrollbar-color` native UI styling, Tailwind `@theme inline` token mapping, and non-blocking web font preconnect links in `index.html`.
- Migrate `SettingsSidebar` to Reka UI `Dialog` (modal below `1024px`, non-modal on desktop), `Switch`, and `RadioGroup` with `forced-colors` support, split sections into focused subcomponents under `src/components/Settings/`, and harden `EditorHeader` with dynamic theme-toggle labels, `aria-hidden` icons, external link attributes, and consolidated breakpoints.
- Upgrade `ToolButtons` to Reka UI `ToggleGroup` and `Popover` with accessible selection/disabled wiring and labeled mobile overflow items, extract `EditorActionStack`, replace desktop `font-size: 0` label hiding with visually hidden spans, add visual dividers on the editor rail, and style Clear as a ghost danger action.
- Migrate `CustomSelect` to Reka UI `Select` (desktop), `Combobox` (searchable desktop), and `Dialog` (narrow mobile modal), removing the global `pointerdown` listener while preserving `visualViewport` adaptation.
- Migrate `DialogBox` to Reka UI `Dialog` with danger-dialog backdrop/focus protections, shared `.ui-button` styling, aligned responsive breakpoints, and non-blocking `NotificationCenter` interaction while dialogs are open.
- Add `reka-ui` (`2.12.0`) and wrap the application root in `ConfigProvider` with synced locale, disabled body scroll lock, and localized assistive translations.
- Update Unifont lookup data and chunks to 18.0.02.

### Fixed

- Limit service worker registration, update notices, and Settings update checks to installed PWA sessions, automatically unregister legacy service workers and Workbox shell caches in regular browser tabs, and fix update-check installation races, dismissed-notice deadlocks, reload reliability, and missing `navigator.serviceWorker` guards.
- Prevent `GlyphManager` single-image upload from opening an error `DialogBox` behind `ImageImportDialog` when preparing non-standard dimensions.
- Add missing `--space-5` spacing token and unify `z-index` layering tokens so `DialogBox` always appears above full-screen modal workspaces.
- Improve light/dark WCAG AA contrast for primary, danger, and selected states via semantic foreground/text tokens (`--on-primary`, `--on-danger`, `--primary-text`, `--danger-text`), and add `<meta name="color-scheme">` and root `color-scheme` declarations to prevent initial theme flash.
- Localize the `CustomSelect` mobile modal close button label and add unit test coverage.

## [1.12.1] - 2026-10-22

### Changed

- Retire the dev branch and target the repository's default branch for dependency updates.
- Upgrade the Corepack-pinned package manager to pnpm 12.15.0.
- Replace Dependabot with Renovate for weekly dependency, pnpm, and GitHub Actions updates on the default branch.

### Fixed

- Clear composition drafts to an empty canvas instead of restoring the first editor glyph, and prevent pending draft loads from bringing discarded content back.
- Map 糹 composition components to both 糹 and 糸 for character and code-point searches, IDS lookup, and component labels.

## [1.12.0] - 2026-10-16

### Added

- Complete Unicode 18.0 block filtering with all seven new blocks and their Chinese names from Wikipedia's rendered Simplified and Traditional variants.
- Export saved, selected, filtered, or pasted character lists as HEX or zipped SVG/PNG files (#50).
- Add configurable Ctrl+[ / Ctrl+] shortcuts for previous/next character navigation, retaining unsaved-edit confirmation (#50).
- Copy the composed glyph directly from the composition canvas as a PNG image (using the export scale and background settings) or a Unifont HEX line, without saving it to the glyph manager.

### Changed

- Update Vue I18n with security fixes, upgrade Happy DOM to 21 and vite-plugin-pwa to 2, and refresh Playwright, Vite, Vue tooling, formatting, and icon dependencies (#51–#54).
- Optimize the Glyph Manager export menu layout for desktop and mobile viewports with segmented batch export controls, group sheet export options, replace left and bottom accent stripe box styles with unified borders, use fullwidth parentheses in Chinese locales for block names and metadata summaries, and retain the interval dot in Unicode plane names.
- Remove redundant layout, animation, static-rendering, and screenshot-only test checks while retaining editing, persistence, accessibility, and platform regression coverage.
- Emit typed files from the glyph-manager upload section instead of synthetic input events, and remove unused clipboard and test-reset helpers.
- Replace a fixed glyph-manager browser-test delay with a deterministic sidebar-close wait, and add regression tests for flushing every pending draft before reporting a failure.

### Fixed

- Keep the full-screen library export menu scrollable when a nested select opens, use the shared custom select for the batch image pixel scale with a distinct accessible name, and give every custom select a unique listbox id.
- Offer Undo after deleting a single glyph from the glyph manager, restoring it at its original position, and distinguish an empty glyph collection from a search without matches.
- Offer Undo after discarding a composition draft, and keep Add blank layer and component insertion working after a restored draft already uses the next layer number; the offline browser test now expects the restored and newly added layers.
- Keep notifications clickable and announced while dialogs or the composition workspace are open, and announce error notifications as alerts instead of nested status regions.
- Keep the composition workspace header, canvas, and toolbar usable on phones and short tablet viewports: the code point and IDS hints no longer overflow under the close button, the canvas fits the available height, and Undo/Redo become icon-only below 400px.
- Keep character encoding details and Unicode names available offline by runtime-caching their lazily loaded modules after first use, and ignore intermittent Chromium preload warnings in the offline browser test.
- Start the editor's Copy image clipboard write within the click gesture so Safari accepts it, via a shared clipboard platform adapter.
- Scroll the glyph navigator into view before the desktop mouse-wheel browser test, matching the editor's scrollable short-viewport layout.

## [1.11.0] - 2026-10-13

### Changed

- Replace internal component hashes and raw bounds with dimensions and bottom-right coordinates, and add undoable layer shifts by a chosen pixel distance (#49).
- Streamline glyph and page navigation into 4 standalone icon buttons (`<<`, `<`, `>`, `>>`), stabilize editor grid cell size and height when switching between glyph widths (such as 16px and 8px), start editor sessions with an unselected state instead of defaulting to U+0000, polish character input and document status visual affordances, unify bottom panel card styling, and optimize the settings drawer for mobile viewports with responsive touch ergonomics and refined control alignment (#49).
- Allow typing a character directly in the editor preview and navigating to the previous or next available character, retaining unsaved-edit confirmation (#49).
- Keep the desktop editor canvas at a readable size with scrollable secondary controls, place mobile save and history actions before export, and reduce export panel spacing (#49).
- Update unicode-name and Vue I18n, plus the icon data, Node.js types, linting, Vite, and Vue type-checking dependencies (#47, #48).
- Refine Literary Chinese translations for editor tools, glyph navigation, settings, and preview messages (#44).
- Update Unifont lookup data and chunks to 18.0.01.
- Update production dependencies (@vueuse/core to 15.0.0, unicode-name to 1.2.0, vue to 3.5.43, and vue-i18n to 11.4.12) and development toolchain dependencies to current releases.
- Allow configuring download timeout in `scripts/update-unifont.js` via `UNIFONT_TIMEOUT_MS` with a 120-second default.

### Fixed

- Allow subpixel viewport-edge rounding in the mobile toolbar browser test so Linux WebKit does not fail on a 0.03125px flex-layout difference.

## [1.10.1] - 2026-09-15

### Fixed

- Move mobile Paste and Pan actions into More and keep primary tool labels on one line, giving Smart brush sufficient space on narrow screens.

## [1.10.0] - 2026-09-14

### Added

- Add Smart brush (A) to desktop and mobile tools: start on a blank pixel to draw or a filled pixel to erase, keeping that operation throughout the stroke with a single undo entry.
- Make editor keyboard shortcuts configurable with key recording, conflict detection, unbinding, reset, and local persistence; update shortcut hints dynamically and isolate editing shortcuts from inputs, IME composition, and dialogs.

### Fixed

- Keep the hexadecimal input and export panel aligned with the glyph navigator on tablets, matching the desktop layout.

## [1.9.4] - 2026-09-12

### Changed

- Use native CSS CJK autospace without modifying translated strings, and remove visual spacing from Chinese messages.
- Accept only the current theme preference key and format; remove obsolete theme migrations. Installations that only contain legacy theme settings return to the automatic theme. Existing glyph-storage migration remains supported.

## [1.9.3] - 2026-09-12

### Changed

- Reduce redundant viewport/theme test combinations, static translation and styling assertions, and glyph navigation screenshot delays while retaining representative layouts and behavioral regressions.

### Fixed

- Keep the desktop glyph navigator's horizontal scrollbar visible independently of system scrollbar settings and remove redundant glyph hover tooltips.
- Allow one CSS pixel of browser scroll rounding in editor control visibility regression checks.

## [1.9.2] - 2026-09-12

### Fixed

- Restore readable two-row glyph navigation with visible code points and a scrollbar, support horizontal browsing with the mouse wheel, and allow short screens to scroll vertically instead of compressing editor controls.

## [1.9.1] - 2026-09-12

### Fixed

- Account for the glyph navigator's measured height and use a single-row navigator on tablets and desktops so editor controls remain within the viewport.
- Wait for the glyph-library scrollbar to become stable before its coordinate-based drag regression test.
- Preserve the complete fitted grid on short screens by keeping its minimum viewport height and compacting desktop glyph navigation.

## [1.9.0] - 2026-09-12

### Added

- Add an editor glyph strip with searchable Unicode blocks, bitmap previews, and quick switching through the existing unsaved-edit confirmation (#29).

### Changed

- Update Playwright, Node.js types, Vue ESLint rules, Happy DOM, and TypeScript ESLint development dependencies.
- Scope the settings tooltip regression check to the activated button so focus-driven tooltips in the opened drawer remain valid.

## [1.8.1] - 2026-09-12

### Fixed

- Prevent the context menu from interrupting right-drag erasing in Safari and recover mouse strokes when a pointer release is missed (#38).

## [1.8.0] - 2026-09-05

### Added

- Add shared icon-button tooltips with viewport-aware positioning, right-side hints for editor commands, vertical hints for horizontal toolbars, and reduced-motion-aware fade and slide transitions.
- Preserve glyph-library search and Unicode filters after choosing a glyph, with a persisted Settings option to clear filters after selection when preferred.

### Changed

- Smooth the glyph-library transition by revealing the workspace from the sidebar edge, staging content entry without resizing the virtual grid, and shortening motion on phones.
- Make “Open glyph library” a prominent entry with collection guidance, retain a compact return arrow, and place “Add and import” directly above its expandable controls.
- Streamline glyph-manager and library layout styles with Tailwind, consolidate glyph-adder button rules, and remove obsolete inspector styling and redundant breakpoint declarations.
- Simplify editor and Settings layouts with Tailwind utilities, consolidate shared settings typography, and remove duplicate dialog styles.
- Integrate Tailwind CSS 4 through Vite for composition-panel static styles, reuse existing theme tokens without Preflight, and document the migration tradeoffs with cross-browser layout and theme regression coverage.
- Scale agent verification to change scope and risk, avoid mandatory full test runs for routine edits, and allow explicitly shared project editor configuration.
- Update the component-testing, DOM simulation, linting, type-checking, coverage, and Material Symbols development dependencies.
- Update Vue and Vue I18n to their latest compatible patch releases.
- Remove an unused conversion module and obsolete locale keys, consolidate duplicate glyph sorting, and drop stale test-runner paths from the TypeScript configuration.
- Remove duplicate Unicode-block locale assertions from the test suite.
- Remove redundant locale-key checks, internal Escape-state coverage, and wall-clock glyph-preview assertions from the test suite.

### Fixed

- Recognize Tailwind directives and import syntax in VS Code through the official Tailwind language mode, with shared workspace settings and an extension recommendation.
- Keep the glyph-library export panel above the bulk-selection action bar when both are open.
- Correct stale glyph-data length guidance and inconsistent wording and punctuation across locales.
- Restore localized editor branding in Literary Chinese, including the “匯翠” title and translated GitHub repository label.

## [1.7.0] - 2026-08-23

### Added

- Add a Literary Chinese (`lzh`) locale with browser and settings recognition, consistent UniCucumber branding, on-demand Shanggu Sans presentation, Traditional Chinese Unicode block labels, and automatic locale validation.
- Add separate light- and dark-mode glyph foreground and background color controls in Settings, with live updates, persistence, and a dedicated default-color reset.
- Add a source-neutral visual 16×16 glyph composition workspace with layered bitmap operations, IDS-assisted component discovery, safe drafts, generated component data, and versioned offline caches.

### Changed

- Refine the visual glyph composition workspace around the canvas, add undoable layer deletion, and use a layer-based entry icon.
- Show real component bitmap previews, strengthen the composition grid, add a desktop full-screen view and responsive motion, refine mobile navigation and action sizing, reserve a responsive aligned header region for complex IDS guidance beside or below the target code point, align desktop code-point editing with the main editor, and keep compact header actions available through Settings.
- Reduce the default Playwright matrix from 903 duplicated project entries to 156 purpose-tagged full, cross-browser, phone, and tablet checks.
- Update development dependencies and maintenance tooling for composition data, generated type declarations, and completed design plans.

### Fixed

- Remove unintended left-side accent bars from mobile command buttons and selected composition layer cards.
- Launch Playwright's web server through Corepack so browser tests always use the repository's pinned pnpm version.
- Keep editor paste previews, bitmap canvases, image-import pixels, and both glyph-library layouts synchronized with the active light or dark theme.
- Make the editor wheel-scrolling browser regression construct its own scrollable page so Linux CI does not depend on platform-specific layout height.
- Replace the glyph library export menu's native `details/summary` toggle with explicit Vue state so export actions are stable in WebKit CI runs.
- Treat missing IDS chunks as empty guidance, keep the composition workspace independent from the main editor, and save composed glyphs to the glyph manager.
- Add an explicit mobile code-point confirmation action and ignore stale IDS responses during rapid target changes.
- Allow the generated composition consistency check enough time under parallel quality gates.

## [1.6.0] - 2026-08-17

### Added

- Import TTF, OTF, WOFF, or WOFF2 files as a browser-local preview font that is persisted separately and always takes priority over the existing preview fallback stack.

### Changed

- Replace full-browser parsing of the bundled Unifont map with a compact build-generated catalog index, visible-range bitmap hydration, bounded versioned caches, and chunk-based BMP font export.
- Restore preferred Google Fonts and ZeoSeven web-font stylesheets while retaining platform fallbacks for offline and blocked-network startup.
- Update Vue to 3.5.41 and the development toolchain dependencies to their current patched releases.

### Fixed

- Prevent Glyph Library searches from entering a reactive bitmap-hydration loop when the full Unifont catalog contains unloaded glyph previews.
- Fit the glyph grid to both available width and constrained desktop/tablet height so every row remains visible after resetting the view.
- Preserve the default grid size on tall desktop screens when the surrounding editor has enough vertical room.
- Avoid shrinking the glyph grid on desktop and tablet windows at least 720px wide around 871px high, while keeping secondary hexadecimal and export controls below it.

- Harden glyph storage fallback and rollback semantics, clear stale drafts after undoing back to a saved document, reject invalid Unicode scalar values before saving, search Unicode names across the expanded catalog, preserve current catalog caches, restore current settings fixtures, and run browser/PWA workflows in CI without duplicating Vitest.
- Keep Glyph Manager catalog test fixtures aligned with the chunk lookup helper.
- Keep draft flush retry status checks type-safe after asynchronous saves complete.

## [1.5.0] - 2026-08-10

### Changed

- Load the OpenType export engine only when an OTF export is requested, batch preview glyph loading, use offline-safe platform fonts, reduce repeated editor fingerprint and Unicode-name work, and honor reduced-motion preferences globally.
- Preserve glyph-manager searches across sidebar reopen, allow Playwright runs to use an isolated server port, and keep the Vite config compatible with its native loader.
- Require every change to be recorded here with an explicit release recommendation.
- Wrap long text preview rows automatically and raise the input limit to 500 characters.
- Expand the README Features section and development guide to document current editor, library, import/export, PWA, and maintenance capabilities.
- Update the Material Symbols data, Playwright, auto-import generation, and Vue type-checking development dependencies.

### Fixed

- Recover touch input after interrupted pen interactions, preserve edits made while draft storage opens, restore 44-pixel mobile header targets, reject malformed draft grids safely, and retry IndexedDB after transient open failures.
- Reflow the full-screen glyph library toolbar across wide desktop sizes and harden its responsive interaction checks.
- Clear saved drafts reliably, make appearance choices fully clickable, restore drawer focus and mobile anchoring in Safari, keep narrow-screen export selectors reachable, and stabilize asynchronous preview, transition, and version checks.
- Keep the glyph grid readable on height-constrained desktop and tablet viewports by fitting its zoom to the available width and preserving vertical panning.

## [1.4.0] - 2026-07-30

### Added

- Preview text with the current glyphs directly in the editor.
- Add font export options and editable font metadata, including improved TrueType version metadata.
- Add merged Unifont overlay glyph data and show the source commit in the application version display.
- Improve Glyph Manager tool controls, accessibility, and dark-mode selection styling.

## [1.3.0] - 2026-07-29

### Added

- Display the application version in Settings.
- Let users manually check for a new PWA release while preserving their draft before an update is applied.
- Validate release versions, changelog entries, and release tags in CI.

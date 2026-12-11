# Platform and PWA guide

## Input and clipboard

- One finger uses the active tool. Select and drag inside a selection to move it;
  use the contextual controls to nudge or paste.
- Two fingers zoom and pan without drawing. The Pan tool provides explicit
  one-finger panning, and Fit/reset restores a predictable viewport.
- Desktop grids fit the available width without shrinking to make room for
  secondary panels; scroll the page to reach navigation and export. On phones,
  save, clear, undo, and redo appear immediately below the canvas, before glyph
  navigation and export.
- Type one Unicode character in the character preview and confirm with Enter or
  blur to change the current glyph's code point without changing its pixels.
  Previous/next character opens the adjacent available glyph in Unicode order,
  across block boundaries, with saved edits taking priority over Unifont data.
  Opening another glyph asks for confirmation when the current glyph is unsaved.
- Composition component details show width, height, and the bounding box's
  exclusive bottom-right corner measured from the canvas's top-left origin.
  Select an unlocked layer in Layers to shift it left, right, up, or down by a
  positive whole number of pixels; each button press is one undoable action.
- A pen behaves as a precise pointer; active pen input suppresses accidental
  palm-touch drawing.
- Copy always uses the in-session editor clipboard, which survives tool changes and
  glyph switches until the page session ends. When permitted, the same selection is
  also copied as plain text with a `UNICUCUMBER/1` header followed by `0` and `1`
  pixel rows.

## Browser support

Current stable Chrome/Chromium, Firefox, Safari, Mobile Safari, and Android Chrome
are the support baseline. Pointer Events, ES modules, IndexedDB, and service
workers are expected. Web Share, image clipboard, camera capture, and related
platform APIs are progressively enhanced and always have a core-workflow fallback.

## PWA updates and offline behaviour

Installed PWA sessions (`display-mode: standalone`, `display-mode: window-controls-overlay`,
iOS standalone mode, or Android TWA) register a service worker in production builds with
user-controlled update notices. Settings always displays the application version and shows
**Check for updates** only in installed PWA environments. When a new release is found,
manual checks wait for an installing worker to finish before reporting status, dismissing
the notice does not block re-checking, and the current draft is flushed before reloading
onto the activated service worker.

Regular browser tabs do not register a service worker, hide **Check for updates**, and
rely on standard HTTP revalidation so refreshing the page loads the latest deployment
directly. When a regular browser tab encounters legacy service worker registrations from
earlier releases, it unregisters them and removes legacy Workbox shell caches without
discarding user data or drafts.

Development intentionally does not register a service worker, so stale cached assets
do not hide local changes. In an installed PWA, the editor shell works offline after a
successful production load; large optional Unifont and Unicode-name lookup data is not
blindly precached. The lazily loaded encoding and Unicode-name modules are kept in a small
runtime cache after their first online use, so encoding details keep working offline.

Test installation, offline operation, and updates with:

```shell
pnpm build && pnpm preview
```

The Unifont data version is independent from the application version. Release
semantics and version bump rules live in [Versioning](versioning.md).

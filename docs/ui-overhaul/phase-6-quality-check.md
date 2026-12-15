# Phase 6: Quality check

**Status:** Complete
**Date:** 2026-12-15
**Branch:** ui-redesign

## Goal

Prove the redesign builds, runs and behaves exactly as before:
- every flow, in dark, light and phone widths
- with no console errors, readable contrast and full keyboard access

Fix anything that falls short.

## What I Did

- Ran every automated check the project has:
  - type checking, the unit and component tests, ESLint
  - the consistency lint and the contrast report
  - the Go tests and the production web build
  - the full Playwright suite in WebKit (the engine the macOS app uses) and Chromium
- Ran the screenshot job (normally off) to capture every screen in dark and light, and reviewed the light set by eye.
  The dark set was reviewed live during Phase 5.
- Clicked through every sidebar screen in the dev preview at desktop width and at 375px. The mobile drawer was
  checked at 375px.
- Tabbed from the top of the page to check the focus ring and the skip link.
- Tested the `?` and `[` shortcuts.
- Read the browser console after the click-through.
- Fixed the three problems found (below).

## Files Created

- `docs/ui-overhaul/phase-6-quality-check.md`: this file.

## Files Modified

- `apps/web/src/features/labs/LabsPage.tsx`: the empty state's button is now "Add your first lab".
- `apps/web/src/features/settings/SettingsPage.tsx`: the custom accent picker uses the swatch style.
- `apps/web/src/styles/components.css`: `.swatch-custom`; the settings cards are `inline-flex` so WebKit keeps
  each card whole in its column.

## Checklist

| Check | Result | What was fixed |
|---|---|---|
| `npm run typecheck` (web, shared, desktop) | Pass | None |
| Vitest unit and component tests (172) | Pass | None |
| ESLint | Pass: 0 errors, the 2 warnings already on main | None |
| `node tool/consistency-lint.mjs --strict` (tokens, radii, 2px grid, spelling) | Pass: 0 warnings | The first custom-swatch gradient used raw hex; it now uses status tokens |
| `node tool/contrast-report.mjs`: every text and control pair, both themes, every accent preset | Pass: all pairs at least 4.5:1 (text) or 3:1 (UI) | Fixed in Phase 3 (Rose and Violet labels, Violet accent text) |
| `go test ./...` | Pass | None |
| Production web build (`npm run build:web`) | Pass | None. The "chunk larger than 900 kB" notice is the editor libraries and also appears on main (+7 kB here). |
| Playwright e2e, WebKit (10 tests) | Pass | "a whole session survives a restart" failed: on an empty library the new Labs empty state added a second "New lab" button. Renamed it "Add your first lab". |
| Playwright e2e, Chromium (10 tests) | Pass | None |
| axe accessibility scan, every page, dark and light (in e2e) | Pass: no violations | None |
| Every screen opens from the sidebar without errors (e2e parity) | Pass | None |
| Main flows: archive and Undo, delete dialog, help, theme and density (e2e parity) | Pass | None |
| Sidebar rail remembered; jump bar; Labs filters (e2e parity) | Pass | None |
| Vault: starts locked, rejects a wrong passphrase, unlocks (e2e) | Pass | None |
| Editor tables, toggles, concept source (e2e) | Pass | None |
| Browser console during the click-through | Pass: no errors or warnings (only Vite debug lines) | None |
| Dark theme, every screen | Pass | None |
| Light theme, every screen (screenshot job, 44 images) | Pass after fix | The Settings right column started about 30px low: WebKit split a block-level flex card across the two columns. Cards are now `inline-flex`. |
| Custom accent picker | Pass after fix | It was drawn as a wide unstyled bar (also on main). It is now a round swatch with a colour-wheel ring. |
| Phone width (375px): Home, Labs, Concepts, drawer | Pass | Home hero and Labs board fixed in Phase 5 |
| Tablet (768px) and laptop | Pass: icon rail, 2-column stat tiles, wrapping board and toolbars | None |
| Ultrawide (1440px+) | Pass: content keeps its max widths; settings in 2 columns | None |
| Keyboard: Tab order, visible focus ring, skip link | Pass | None |
| Keyboard: ⌘K palette, `?` help, `[` sidebar, Esc closes overlays | Pass | None |
| Reduced motion | Pass: every animation and transition is disabled under `prefers-reduced-motion` | None |
| No layout shift on load | Pass: the cached appearance paints the right theme and accent first; entrance animations move only opacity and transform, not layout | Accent flash fixed in Phase 3 |

## Key Decisions and Reasoning

- **Rename the empty-state button rather than change the test.**
  - Two buttons with the same name confuse screen-reader users as well as tests.
  - "Add your first lab" says what the empty state is for, and the header keeps the one "New lab".
- **Fixed two small bugs that were already on main.** The settings column offset and the unstyled colour picker were
  both visual problems on screens this overhaul restyles, so they belonged in scope.

## Problems Hit and How They Were Solved

- **Synthetic key presses:** the first `[` test showed no change because the event was sent twice (to `document` and
  `window`), and toggling twice ends where it started. A single key event confirmed the shortcut works.
- **The custom swatch's first colour ring** used raw hex values, which the token lint flags. It now uses the status
  tokens.

## How to Verify This Phase

```bash
npm run typecheck && npx vitest run && npx eslint apps/web/src
```

```bash
node tool/consistency-lint.mjs --strict && node tool/contrast-report.mjs
```

```bash
cd go && go test ./...
```

```bash
npx playwright test
```

To capture every screen in both themes, set `CK_SHOTS` to an output folder:

```bash
CK_SHOTS=/path/to/folder npx playwright test e2e/screenshots.spec.ts --project=webkit
```

## What Comes Next

Phase 7 is the final summary:
- what changed
- the design system and new components
- how to run it and how to revert
- suggested next steps

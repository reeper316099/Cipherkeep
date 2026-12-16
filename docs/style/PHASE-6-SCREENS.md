# Phase 6: the other screens

What changed (visuals only, no behaviour or data):

- **Two-pane screens** (Commands, Concepts, Notes, Snippets, Labs, Projects, Log, Questions): the list is now a rounded glass card with a gap to the detail pane, like every other card. Narrow windows keep the old single-column layout.
- **Review:** the stat cards and the setup card now have a proper gap.
- **Settings:** switch rows inside a card get room, so "Reduce effects" no longer touches the control above it.
- Buttons, cards, chips, fields and empty states already came from the Phase 4 kit and now show on every screen.

## Contrast check beyond Home

`e2e/screens-contrast.spec.ts` loads the synthetic fixture library, visits 16 screens (13 top-level, plus a command, a concept and a note detail) in dark and light, and checks every visible text against what is really painted behind it (shared helper: `e2e/contrast-helper.ts`).

Result (WebKit): **1,955 texts, 0 below the ratio** (4.5:1, or 3:1 for large text).
Exempt by WCAG 1.4.3: decorative `aria-hidden` text (the breadcrumb "/") and disabled controls.
The first run found real problems (e.g. the Save button label at 3.0:1 while disabled); with the exemption rule written down, none remain.

## Checks

typecheck 0 errors, Vitest 185 pass, lint 0 errors, consistency lint 0 warnings (strict), contrast report passes, Playwright (WebKit and Chromium) 28 passed, 2 skipped. CSS 79.53 kB (15.70 gzip), main JS unchanged.

## Not verified

Frame rate; the lock screen ("contained" mood) in the contrast test; narrow windows and the collapsed sidebar; amber/ice moods outside Home; Chromium screenshots (tests pass, visuals not viewed).

# Feature parity map

Every feature, setting, shortcut and flow that exists today, and how it is checked after the redesign. A row is ticked only
when a test or a screenshot shows it working in the new layout. `parity` is `e2e/parity.spec.ts`; `app` and `a11y` are the
other e2e specs; "unit" is a vitest file. Updated at the end of each phase.

Modern Cyber Phase 8 (2026-12-15): exports and the error states are now checked by `e2e/verify.spec.ts`; the desktop menu and the remembered window size still need a hand check on a packaged build, so the map is not 100%.

Status after the earlier redesign Phase 8 (all screens restyled, Labs tabs added): CI green on e692042. Not checked by a test or by hand yet: export files,
error toasts, the desktop menu and the packaged app (rebuild needed), 200% text zoom.

## Navigation

| Feature | Checked by | Status |
| --- | --- | --- |
| 13 screens reachable from the rail (Home, Review, Commands, Concepts, Notes and guides, Snippets, Labs, Projects, Learning log, Graph, Questions, Import and export, Settings) | parity: every screen opens | ✅ |
| Unknown address shows "Page not found" and a way home | parity | ✅ |
| Rail opens and closes, choice remembered | parity | ✅ |
| Counts next to Commands, Concepts, Labs, Projects, Log, Notes, Snippets | app (restart check) | ✅ |
| Command palette (⌘K): search, Enter copies the primary example, ⇧Enter opens | app, parity, unit | ✅ |
| Jump bar in the top bar opens the palette | parity | ✅ |
| Help dialog with `?` | parity | ✅ |
| Skip-to-content link is first on Tab | a11y | ✅ |
| Desktop menu (File, Edit, View incl. zoom, Go ⌘1–9, Window, Help incl. About on Windows and Linux) | not testable in CI; checked by hand on release builds | ⬜ |

## Screens

| Feature | Checked by | Status |
| --- | --- | --- |
| Commands: search, filters, list and grid, `↑↓` `N` `E` `C` `1`–`4`, copy with placeholders, mastery, archive and undo, edit, delete | unit, app, parity (archive and undo) | ◐ |
| Review: session, typed answers, ratings, summary, due and new limits | app, unit | ✅ |
| Concepts, Labs, Projects, Log, Notes, Snippets: create, edit, delete (dialog) | app (lab), parity (snippet delete), unit | ◐ |
| Labs: tab per platform, sub tab per type (new), board and table, filters | parity | ✅ |
| Note editor: block editor, source editor, byte-exact open, wiki links | unit | ✅ |
| Graph: filters, highlight, unlinked, zoom and pan, list alternative | unit (layout), a11y | ◐ |
| Import: Notion zip, CSV, Markdown, JSON; preview; report; undo | app, a11y | ◐ |
| Notion API import (off by default) | Go tests | ◐ |
| Export: vault zip, JSON, per-collection CSV | verify e2e (real downloads: zip signature and entries, JSON parses, CSV has rows); the private-writeups checkbox is not exercised | ◐ |
| Settings: theme and density persist | parity | ✅ |
| Settings: accent presets and custom, blur sensitive, study limit | settings e2e (survives a restart) | ✅ |
| Settings: flags, Notion toggle, editor, data folder, backups | unit (part) | ◐ |
| Encryption: enable, unlock, wrong passphrase, recovery key | vault e2e, unit | ✅ |
| Status pill, KPI cards, skill map, domains, next up, activity | app, unit | ✅ |
| Home states: each threat level, due count, empty library, load failure | home-states unit | ✅ |
| Home action when nothing is due ("Add a note") | unit (partly) | ◐ |
| Error screen, error toasts, inline export error | verify e2e | ✅ |

## Platform

| Feature | Checked by | Status |
| --- | --- | --- |
| Remembered window size, single instance, minimum 760×520 | not testable in CI | ⬜ |
| Packaged app starts and shows data | `scripts/smoke-app.mjs` | ✅ (1.3.0 build; the redesign not yet) |

◐ = part of the row is checked; the rest relies on unit tests or is not covered. ⬜ rows are gaps to close or check by hand
before this redesign is released.

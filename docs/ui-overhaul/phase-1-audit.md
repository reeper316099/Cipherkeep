# Phase 1: Audit the current app

**Status:** Complete
**Date:** 2026-12-15
**Branch:** main (nothing changed yet; Phase 2 creates `ui-redesign` and commits this file there)

## Goal

Learn how Cipherkeep is built and what every screen does, then list the design problems that remain after the 1.6.0
redesign. No app file changes in this phase.

## What I Did

- Read the root and `apps/web` `package.json` files to confirm the stack and scripts.
- Read the router in `apps/web/src/App.tsx` to list every route, and `components/Shell.tsx` for navigation, the top bar and
  the global shortcuts.
- Listed every file in `apps/web/src` with its line count to find screens, shared components and styles.
- Read `styles/tokens.css`, `lib/theme.ts`, `components/ui.tsx` and `components/Toasts.tsx` for the current design system
  and states.
- Found every dialog (`<Dialog` users), every `<table>`, every `@media` query, every `@keyframes`, and every emoji used as
  an icon in TSX files.
- Checked the desktop window limits in `go/app/main.go` (`MinWidth: 760`, `MinHeight: 520`).
- Wrote this file and `README.md`.

## Files Created

- `docs/ui-overhaul/phase-1-audit.md`: this audit.
- `docs/ui-overhaul/README.md`: index of the phase files.

## Files Modified

None.

## The audit

```
UI AUDIT
──────────────────────────────────────────
Stack:               Go 1.x + Wails v2 desktop shell (WebKit on macOS, WebView2 on Windows, WebKitGTK on Linux).
                     UI: React 18 + TypeScript, Vite 7, React Router (HashRouter), TanStack Query + Virtual,
                     Zustand-style store (lib/store.ts), Milkdown/Crepe 7.24 block editor, CodeMirror 6 source
                     editor, Recharts on Home. Styling: plain CSS in three files (tokens.css, base.css,
                     components.css) with CSS variables; no CSS framework. Fonts: Inter Variable and
                     JetBrains Mono Variable, bundled through @fontsource. Monorepo with npm workspaces
                     (apps/web, packages/shared). Build: `npm run build:web`; desktop `npm run app:build`
                     (wails build); dev `npm run dev` (Go API on 5174 + Vite) or `npm run app:dev`.
                     Tests: Vitest (apps/web/test), Playwright + axe (e2e/), Go tests (go/), and
                     tool/consistency-lint.mjs (hex only in tokens, radius tokens, 2px spacing grid).

Screens/views:       Routes (apps/web/src/App.tsx):
                     /            Home (features/dashboard/Dashboard.tsx)
                     /study       Review: spaced-repetition cards (features/study/StudyPage.tsx)
                     /commands    Commands library + detail + editor (features/commands/*)
                     /concepts    Concepts with Source tabs (features/concepts/ConceptsPage.tsx)
                     /notes       Notes (features/notes/NotesPage.tsx)
                     /snippets    Snippets (features/snippets/SnippetsPage.tsx)
                     /labs        Labs board and table (features/labs/LabsPage.tsx)
                     /projects    Projects (features/projects/ProjectsPage.tsx)
                     /log         Daily log with calendar (features/log/LogPage.tsx)
                     /questions   Open questions (features/questions/QuestionsPage.tsx)
                     /graph       Link graph (features/graph/GraphPage.tsx)
                     /import      Import, incl. Notion API card (features/import/*)
                     /settings    Settings + vault security (features/settings, features/vault/SecurityCard.tsx)
                     /gallery     Component gallery, dev builds only (features/gallery/Gallery.tsx)
                     *            Not found (features/Home.tsx)
                     Gate:        Vault unlock / create screen (features/vault/VaultGate.tsx)
                     Overlays:    Command palette (components/Palette.tsx), Quick create (QuickCreate.tsx),
                                  Keyboard help (HelpDialog.tsx), About (AboutDialog.tsx), Confirm delete
                                  (ConfirmDelete.tsx), command editor dialog, lab dialogs, settings dialogs,
                                  vault security dialogs, toasts (Toasts.tsx), unsaved-changes bar (SaveBar.tsx)
                     Shared:      Shell (sidebar + top bar), MasterDetail (list + detail split), Tabs,
                                  EntityPicker, BacklinksPanel, MarkdownView, MarkdownEditor/BlockEditor/
                                  SourceEditor, ErrorBoundary, ui.tsx (Skeleton, Loading, EmptyState,
                                  ErrorState, FileButton), Icons.tsx (inline SVG set)

Core user flows:     1. Unlock (or create) the encrypted vault, land on Home.
                     2. Capture: Cmd+K palette or Quick create → new command / concept / note / snippet / lab /
                        project / log entry → edit in the block editor → save (SaveBar, Cmd+S).
                     3. Find: search box per list, Source tabs on Concepts, filters on Commands, palette jump.
                     4. Study: Review → flip card → grade → next; due count in the top bar pill.
                     5. Run commands: open a command, fill placeholders (PlaceholderBar), copy the result.
                     6. Track labs: board columns by status, table view, private writeups.
                     7. Daily log: pick a day on the calendar, write the entry; heatmap on Home.
                     8. Connect: link items, see backlinks, explore the Graph.
                     9. Import from files or the Notion API; export/backup and security in Settings.
                     10. Personalise: theme (dark/light/system), accent, density, sensitive blur (Cmd+Shift+B).

Biggest UI problems: Ranked by how much they hurt the feel of the app:
                     1. Emoji used as UI icons in 11 places: BacklinksPanel.tsx (📚 🧪 🛠 📅 📝), StudyPage.tsx:324
                        (📚 concept), ConceptsPage.tsx:291 and :426 (📖, 📚), CommandDetail.tsx:288 and :293
                        (📚, 🧪), SnippetsPage.tsx:101 (📎), LabsPage.tsx:585 (🔒 in the writeup header),
                        Palette.tsx:29 (⚙). They render differently per OS and clash with the SVG set.
                     2. The top bar crumb repeats the page title right below it, so every screen opens with the
                        same word twice and no clear "most important thing".
                     3. Little motion: --dur-fast is 90ms (below a smooth 150ms), lists appear without any
                        entrance, page changes cut instantly, and there is no hover lift on cards.
                     4. Responsive layout stops at 900px. Nothing is designed below that, so the browser dev
                        build at tablet or phone width squeezes the list/detail split and sidebar.
                        (The desktop window's minimum is 760×520.)
                     5. The type scale has fractional sizes (12.5, 13.5) and no named roles (display, h1–h4,
                        caption). Headings pick sizes ad hoc across 2,331 lines of components.css.
                     6. The spacing scale tops out at 32px (no 48/64), so hero areas and empty states use
                        one-off margins; the compact density overwrites --space-3/4 instead of a separate set.
                     7. Light theme is weaker than dark: the Graph radar grid and some chart strokes read too dark,
                        hero glow and the gradient primary button are turned off (--gradient-primary is flat).
                     8. Tooltips are native title="" attributes (29 of them): slow, unstyled, invisible to
                        keyboard users.
                     9. Tables (.flags, lab table) have no sortable headers or row hover; sort lives in
                        separate dropdowns.
                     10. Toasts appear at the corner with no icon or progress, and errors look like successes
                         except for color.

Features that MUST keep working:
                     Vault create/unlock/lock and passphrase change; every CRUD flow on the 8 collections;
                     block editor (toggles, table column widths, slash menu, Markdown round-trip) and source
                     editor with Vim mode; command placeholders and copy; Source tabs and search on
                     Concepts; labs board/table and private writeups; spaced-repetition review and due
                     count; log calendar and heatmap; backlinks and Graph; Import (files + Notion API);
                     export/backup; theme/accent/density/blur settings saved in the library's settings
                     (not localStorage) and the system-theme listener; palette (Cmd+K), help (?), blur
                     (Cmd+Shift+B), native menu actions; sidebar collapse saved in localStorage ck.rail;
                     archived items hidden from counts; the CSP (fonts must stay files, not data: URLs);
                     all Playwright, axe, Vitest, Go and consistency-lint checks.

Proposed design direction: Keep the calm, dark-first "pro tool" base from 1.6.0, but give it a stronger identity:
                     a deep graphite background with an electric teal-to-violet signature gradient reserved for
                     the hero, primary actions and focus, and a single SVG icon language everywhere. Add a real
                     type and spacing scale, 150–250ms motion with staggered list entrances, styled tooltips and
                     toasts, and a layout that holds from 375px to ultrawide, so it reads like a
                     security product from a dedicated design team rather than a styled developer tool.
```

## Key Decisions and Reasoning

- **Audit the 1.6.0 design, not the old terminal one.** The repo already shipped a redesign two days ago (commit
  `6432e1c`), so the problems above are what is left, not a restatement of fixed issues.
- **Theme stays stored in the library settings, not `localStorage`.** The brief asks for `localStorage`, but the app
  already saves the theme with the library (`Settings.theme` in `lib/api.ts`) and already follows the system preference
  when it is `system`. Moving it would break existing users' saved theme; I propose keeping it and documenting why.
- **Mobile is a real target only in the browser dev build.** The desktop window cannot shrink below 760px, so 375px work
  matters for `npm run dev` and future web use. I still plan to make it work, but with lower priority than desktop
  widths.
- **No new dependency proposed yet.** Inter is already bundled; an inline SVG icon set already exists in `Icons.tsx`, so
  Lucide is not needed. If Phase 3 picks a different font (for example Geist), I will ask first.

## Problems Hit and How They Were Solved

- The brief's Phase 2 asks for a `ui-redesign` branch, while this project's standing rule is to commit straight to
  `main`. Your brief is the newer, explicit instruction, so Phase 2 will use the branch. Merging back to `main` will be
  your call at the end.

## How to Verify This Phase

- `git status` shows only the new `docs/ui-overhaul/` folder; no app file changed.
- Spot-check the emoji list: `grep -rnP "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]" --include=*.tsx apps/web/src`
- Spot-check routes: open `apps/web/src/App.tsx`.

## What Comes Next

Phase 2 creates the `ui-redesign` branch from `main`, commits these docs to it, and writes
`phase-2-safety-setup.md` with the exact revert command.

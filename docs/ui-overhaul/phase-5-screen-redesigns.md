# Phase 5: Screen redesigns

**Status:** Complete
**Date:** 2026-12-15
**Branch:** ui-redesign

## Goal

Apply the design system and component library to every screen, so the most important thing on each one is obvious
at a glance. Make every screen work from 375px to ultrawide. Improve the UX where it saves clicks or prevents mistakes.

## What I Did

- Gave every full-page screen the same header (`.page-head`): an h1 at `--text-h1`, a one-line `.page-sub` saying what
  the screen is for, and the actions in a wrapping `.toolbar` on the right.
- Replaced the top bar's repeated page title with a breadcrumb: the sidebar group, then the screen
  (`Library / Concepts`, `Practice / Labs`, `Data / Settings`), marked up as `nav[aria-label=Location]` with
  `aria-current="page"`.
- Rebuilt the Home hero, stat tiles, charts and activity list (details below).
- Gave every list search box a magnifier (`.search`) and every "+ New …" button a plus icon instead of a typed `+`.
  The empty "nothing selected" panel now shows the screen's own item icon instead of a generic inbox.
- Added staggered entrances (`.enter` with `--i`) to Labs board cards, Questions cards and the vault unlock card. Home
  keeps its existing staggered rise.
- **UX additions:**
  - Inline validation on the project repository link.
  - Undo after marking a question answered.
  - A `[` shortcut to collapse or expand the sidebar.
  - A grouped keyboard-shortcuts dialog.
- **Responsive fixes:**
  - The Home hero overflowed at 375px; it now wraps.
  - The Labs board pushed its third column off screen below about 1000px; it now wraps.
  - Home stat tiles: 4 across on wide windows, 2 on laptops and tablets, 1 on phones.
- **Fixed a layout bug:** if the mobile drawer was open when the window widened, its backdrop became a grid item and
  broke the layout. The backdrop is now hidden outside the drawer breakpoint, and widening the window closes the drawer.

## Files Created

- `docs/ui-overhaul/phase-5-screen-redesigns.md`: this file.

## Files Modified

- `apps/web/src/components/Shell.tsx`: breadcrumb, `[` shortcut, drawer closes on widen.
- `apps/web/src/components/HelpDialog.tsx`: grouped shortcuts in a `<dl>`, new `[` entry.
- `apps/web/src/components/MasterDetail.tsx`: new `emptyIcon` prop.
- `apps/web/src/features/dashboard/Dashboard.tsx`: hero, stat tiles, gradient charts, activity icons.
- `apps/web/src/features/labs/LabsPage.tsx`: header, toolbar, empty state, board card entrance and move buttons.
- `apps/web/src/features/questions/QuestionsPage.tsx`: header, switch, empty state, Undo, `.question` rows.
- `apps/web/src/features/projects/ProjectsPage.tsx`: inline repository link validation.
- `apps/web/src/features/graph/GraphPage.tsx`: header, toolbar, search icon.
- `apps/web/src/features/settings/SettingsPage.tsx`, `features/study/StudyPage.tsx` and
  `features/import/ImportPage.tsx`: page headers.
- `apps/web/src/features/concepts/ConceptsPage.tsx`, `features/notes/NotesPage.tsx`,
  `features/snippets/SnippetsPage.tsx` and `features/log/LogPage.tsx`: search icon, plus icon, empty-panel icon.
- `apps/web/src/features/vault/VaultGate.tsx`: logo mark instead of the letters "ck", title style, entrance.
- `apps/web/src/styles/components.css`: hero, KPI, activity, board, toolbar, question, shortcut, gate and drawer
  styles.
- `apps/web/src/styles/base.css`: entrance animations use `backwards` fill, so hover transforms still work after them.
- `e2e/app.spec.ts`: the "New lab" button name no longer starts with "+".

## Screen by screen

### Shell (sidebar and top bar)

- **Before:**
  - Sidebar with a flat active fill.
  - The top bar showed only the screen name, which each page then repeated as its h1.
  - No navigation below 900px other than an icon rail.
- **Now:**
  - Gradient brand mark and overline group labels.
  - The active link gets a raised fill, an accent icon and a gradient indicator bar.
  - The top bar is frosted glass and shows a `Group / Screen` breadcrumb, the ⌘K search, the due pill and icon
    buttons with tooltips.
  - Below 640px the sidebar becomes a drawer behind a menu button.
- **Components:** `.sidebar`, `.nav`, `.crumb`, `.cmdk`, `.due-pill`, `.btn.ghost.icon`, `data-tip`, `.drawer-scrim`.
- **UX:**
  - `[` collapses or expands the sidebar.
  - The drawer closes on Esc, on a backdrop click, when you navigate, and when the window widens.

### Home (dashboard)

- **Before:**
  - A hero with the status pill, a title and a plain due number.
  - Four KPI tiles that wrapped 3 + 1 at laptop widths.
  - Single-colour charts and a plain activity list.
- **Now (hero):**
  - A greeting line ("Good afternoon · Tuesday, December 15").
  - The status pill, a display-size title that balances its line breaks, and the streak.
  - The due count at 52px in the brand gradient beside the main action, all on `--gradient-hero` with a faint grid
    texture.
- **Now (stat tiles):** an item-type icon tile and a gradient meter on each, in a balanced grid (4, 2 or 1 across).
- **Now (charts):**
  - The radar fill is a gradient from the accent to the secondary colour.
  - The hours-per-week bars use a vertical accent-to-secondary gradient.
  - Tooltips have the raised shadow.
- **Now (activity):** each row shows the item type's icon.
- **Components:** `.hero`, `.status-pill`, `.card.kpi` with `.kpi-label` and `.meter`, `.panel`, `.bars`, `.heat`,
  `.activity`, `TypeIcon`.
- **UX:** the most important fact (cards due) and action (Start review) sit together at the top. Every stat tile is a
  link to its screen.

### Review (study)

- **Before:** an h1, then stat tiles and the session setup card. Flashcards labelled with the "›_ command" and
  "📚 concept" glyphs, and results shown as "✓ Correct" / "✗ Not quite" text glyphs.
- **Now:**
  - Page header with a description.
  - Item-type icon chips on flashcards.
  - Results show a check or cross icon next to "Correct" or "Not quite".
  - The "Session complete" page uses the same header.
- **Components:** `.page-head`, `.card.kpi`, `.study-card`, `.rate-row`, `.progress`, `TypeIcon`, `IconCheck`/`IconX`.

### Commands

- **Before:** the list and detail layout with a plain search box.
- **Now:**
  - It inherits the restyled rows: hover fill, raised selected row with a gradient side bar, and command cards that
    lift on hover.
  - The "New" button has a plus icon.
  - Related-item chips use item icons instead of 📚 and 🧪.
- **Components:** `.library.wide-list`, `.row`, `.cmd-card`, `.chip`, `table.flags` (with row hover), `.code`,
  `.example`.

### Concepts

- **Now:**
  - Search with an icon, and a "New concept" button with a plus icon.
  - The Source chip uses a book icon instead of 📖.
  - Related concept chips use item icons.
  - The "nothing selected" panel shows the concepts icon.
- **Components:** `MasterDetail` (`emptyIcon`), `.search`, `Tabs` (Source tabs), `.chip`.

### Notes, Snippets, Projects, Learning log

- **Notes, Snippets, Projects:** search with an icon, a plus-icon "New" button, and the item-type icon in the empty
  detail panel.
- **Snippets:** the 📎 file marker is now a paperclip icon.
- **Learning log:** "+ Log today" uses an icon, and the calendar and rows use the new tokens.
- **Projects:** the repository link is validated as you type. A value that cannot become an http(s) link gets a red
  border, `aria-invalid`, and an error line under the field linked by `aria-describedby`. Partial input such as `htt`
  is not flagged. The save-time check is kept as a safety net.

### Labs

- **Before:**
  - The title row and controls were jammed into one non-wrapping row.
  - Board columns had a fixed 240px minimum, so the third column ran off screen.
  - Move buttons were sized with inline styles, and the private writeup used 🔒.
- **Now:**
  - Page header with a description, and controls in a wrapping toolbar (search with icon, difficulty, Board/Table,
    New lab).
  - Board columns wrap (`auto-fit, minmax(260px, 1fr)`).
  - Cards enter with a stagger and lift on hover; the move buttons are a compact `.lab-moves` group.
  - The empty state has an icon and a "New lab" action.
  - The table view's sortable headers show their direction.
- **Components:** `.page-head`, `.toolbar`, `.search`, `.seg`, `Tabs`, `.board`, `.board-col`, `.cmd-card`,
  `.lab-table`, `EmptyState`.

### Questions

- **Before:**
  - The title row had a lowercase "show answered" checkbox.
  - The empty state was plain text in a card, and rows were laid out with inline styles.
  - Marking a question answered could not be undone.
- **Now:**
  - Page header with a description and a "Show answered" switch.
  - An `EmptyState` with an icon and a "Go to concepts" action.
  - `.question` rows, cards that enter with a stagger, and an **Undo** action on the "Marked answered" toast.
- **Components:** `.page-head`, `.switch`, `.card.panel`, `.question`, `EmptyState`, toast with action.

### Graph

- **Now:** page header with a description, plus a toolbar holding a search with icon (highlight by title), the "Show
  unlinked" switch and Reset view.
- **Components:** `.page-head`, `.toolbar`, `.search`, `.switch`, `.chip` filters, `.graph-tip`.

### Import and export, Settings

- **Both:** page headers with descriptions.
- **Settings:**
  - On/off options are switches.
  - Card headings use `--text-h4`.
  - Cards flow in two columns, or one on phones.
- **Components:** `.page-head`, `.settings-grid`, `.card`, `.switch`, `.seg`, `.swatch`, `FileButton`.

### Vault unlock

- **Before:**
  - A brand tile showing the letters "ck".
  - An inline 18px title and a small radial glow.
- **Now:**
  - The shield logo in a 44px gradient tile and an h2-size title.
  - The card floats with `--shadow-floating` on `--gradient-hero` and enters with a fade and rise.
- **Components:** `.gate`, `.gate-card`, `.brand-mark`, `.field`, `.btn.primary`.

### Overlays (palette, shortcuts, dialogs, toasts)

- **Command palette:** frosted glass, with icon tiles per row instead of text glyphs.
- **Keyboard shortcuts:** grouped into "Everywhere" and "Command library" as a definition list.
- **Dialogs and toasts:** as described in Phase 4.

### Not found and the gallery

- **Not found:** uses the shared `EmptyState` and page title (unchanged).
- **Gallery:** the dev-only `#/gallery` is the live component library (Phase 4). The top bar now names it.

## Key Decisions and Reasoning

- **A breadcrumb instead of removing the top-bar title.**
  - The list screens (Commands, Concepts, Notes, and others) have no h1 of their own, so the top bar is their only
    title.
  - Showing `Group / Screen` adds information (where the screen lives) instead of repeating the page h1 word for word.
- **Headers carry a one-line purpose.** New users learn what each screen is for. The line uses
  `--text-secondary`, so it never competes with the title.
- **Wrap instead of horizontal scroll for the Labs board.** At narrow widths a wrapped board shows every card without
  hidden columns. Horizontal kanban scrolling was considered and rejected because the board has only three columns.
- **The Home due count gets the brand gradient.** It is the one number that asks for action today, so it gets the
  signature treatment. A `forced-colors` fallback keeps it readable in high-contrast mode.
- **Undo only where an action is a single click.** Marking a question answered happens on one checkbox click, so
  Undo is valuable there. Deletes already ask for confirmation first, and archiving a command already offers Undo.

## Problems Hit and How They Were Solved

- **Drawer backdrop in the grid:** when the window widened with the drawer open, the backdrop `div` took the first
  grid column and broke the whole layout.
  - Fix: hidden outside the drawer breakpoint, and a `matchMedia` listener closes the drawer on widen.
- **The nav-toggle showed on desktop:** `.btn` (later in the file) overrode `.nav-toggle { display: none }`. The
  selector is now `.btn.nav-toggle`.
- **Old stat tiles lost their label order:** Review's tiles still use the old markup. The label rule now covers both
  `.kpi-label` and the old second-child pattern.
- **Entrance animations could pin a transform:** with `both` fill, a finished entrance could interfere with hover
  lifts. They now use `backwards` fill (applies only before the animation starts).
- **Emoji in concept section headings (🧠 What is it?)** are left alone: they are imported Notion content in the
  user's own notes, not interface icons.

## How to Verify This Phase

```bash
npm run dev
```

Then visit every route in the sidebar:
- check each page header and the top-bar breadcrumb
- resize the window to phone width and open the menu
- on Projects, type `ftp://x` into Repository link
- on Questions, tick a question, then press Undo
- press `[` to collapse the sidebar

```bash
npm run typecheck && npx vitest run
```

```bash
node tool/consistency-lint.mjs --strict
```

## What Comes Next

Phase 6 runs the full quality check:
- the production build and the desktop smoke test
- the full Playwright suite, with axe in both themes
- contrast and keyboard checks
- screenshots at desktop and phone widths in both themes

It fixes anything it finds and records the results as a checklist.

# Phase 4: Component library

**Status:** Complete
**Date:** 2026-12-15
**Branch:** ui-redesign

## Goal

Make every shared building block polished, consistent and token-driven, with all variants and states, so Phase 5 can
redesign screens by composing them. Replace emoji icons with one SVG icon set.

## What I Did

- **Styles:** restyled `apps/web/src/styles/components.css` on top of the Phase 3 tokens. Class names are unchanged,
  so no screen broke. New families:
  - form controls: checkbox, radio, switch, range slider, search field, invalid state
  - feedback: tooltips, badges, toasts, spinner and busy buttons, skeleton shimmer
  - layout: interactive cards, sortable table headers
  - the mobile navigation drawer
- **Emoji removed:** replaced all 11 emoji used as icons with SVG icons, and added a `TypeIcon` component so each item
  type shows the same icon as in the sidebar.
  - Files: `BacklinksPanel.tsx`, `Palette.tsx`, `StudyPage.tsx`, `ConceptsPage.tsx`, `CommandDetail.tsx`,
    `SnippetsPage.tsx`, `LabsPage.tsx`.
  - The palette's text glyphs (`›_ ▶ ⌂ ⇩ ⚙ ◐`) became icons too.
- **New icons** in `components/Icons.tsx`: `IconPaperclip`, `IconPlay`, `IconMenu`, `IconContrast` and `IconKeyboard`,
  plus `TypeIcon`.
- **Toasts:** rewrote `components/Toasts.tsx`.
  - Each kind has its own icon: success (check), error (alert) and info (i).
  - Every toast has a close button and a countdown bar that matches the store's timer (2.6s, or 7s with an action).
  - Undo actions are kept.
- **Tooltips:** added CSS tooltips (`data-tip`) that show on hover **and keyboard focus**.
  - The shell's icon buttons, sidebar links, due pill and backlink chips now use them in place of `title=""`.
  - They're created only while shown (`display` toggles), so hidden tips never widen the page.
- **Mobile drawer:** below 640px the sidebar becomes a slide-in drawer.
  - It opens from a menu button in the top bar (`.nav-toggle`, `aria-expanded`, `aria-controls="sidebar"`) and has a
    blurred scrim.
  - It closes on Esc, on a scrim click and when you navigate.
- **Switches:** on/off settings now use the switch style (`className="switch"` on the native checkbox).
  - Settings: blur sensitive content, store flags in labs, Notion API, Vim mode.
  - Graph: "Show unlinked". Labs: "Private writeup".
- **Sortable tables:** they show the sort direction from `aria-sort`. Lab table header text no longer wraps under its
  arrow. Also removed an inline style on the lab title cell by fixing the CSS specificity instead.
- **Appearance cache (flash fix):** the saved theme, accent and density are now mirrored to `localStorage`
  (`ck.appearance`), and `main.tsx` applies them before the first paint.
  - Before this, the app flashed the default amber accent and dark theme for a moment on every start.
  - The library's `settings.json` is still the source of truth.
- **Gallery:** rebuilt the dev-only gallery (`#/gallery`, `features/gallery/Gallery.tsx`) as the living component
  library. It shows every component below, in each variant and state, and is wired up so toasts, the dialog, tabs,
  sorting, the switch and the slider actually work.
- Raised the a11y e2e settle time from 400ms to 800ms (`e2e/a11y.spec.ts`), so axe never measures text mid-entrance.

## Files Created

- `docs/ui-overhaul/phase-4-component-library.md`: this file.

## Files Modified

- `apps/web/src/styles/components.css`: component styles (details below).
- `apps/web/src/styles/base.css`: `.enter` stagger capped at 8 rows.
- `apps/web/src/styles/tokens.css`: `--stagger` 30ms.
- `apps/web/src/components/Icons.tsx`: 5 icons and `TypeIcon`.
- `apps/web/src/components/Toasts.tsx`: icons, close button, countdown bar.
- `apps/web/src/components/Shell.tsx`: tooltips, mobile drawer and menu button, gallery name in the top bar.
- `apps/web/src/components/Palette.tsx`: SVG icons in a tinted icon tile.
- `apps/web/src/components/BacklinksPanel.tsx`: `TypeIcon` and tooltips.
- `apps/web/src/lib/theme.ts`: `applyCachedAppearance()`, `APPEARANCE_KEY`, cache written by `applyTheme()`.
- `apps/web/src/main.tsx`: applies the cached appearance before render.
- Feature files: `StudyPage.tsx`, `ConceptsPage.tsx`, `CommandDetail.tsx`, `SnippetsPage.tsx`, `LabsPage.tsx` (icons,
  switch), `SettingsPage.tsx` (switches), `GraphPage.tsx` (switch, sentence case).
- `apps/web/src/features/gallery/Gallery.tsx`: the living component library.
- Tests: `apps/web/test/lib.test.ts` (appearance cache), `apps/web/test/m5.test.tsx` ("Correct" text without the ✓
  glyph), `e2e/a11y.spec.ts` (settle time).

## Component catalogue

All styles live in `apps/web/src/styles/components.css`; React components are in `apps/web/src/components/`. Every
example below is live in `#/gallery` (dev builds).

### Buttons

`.btn`, with variants `primary`, `secondary`, `ghost`, `danger` and `icon`, and sizes `sm` and `lg`.

- **primary:** the accent gradient (`--gradient-primary`). On hover it lifts 1px and glows (`--glow-soft`).
- **States:**
  - hover: border and fill shift
  - active: `scale(0.98)`
  - focus: 2px accent outline
  - disabled: 45% opacity
  - loading: `aria-busy="true"` hides the label and shows a spinner, on-accent colour for primary
- **Icon buttons** need an `aria-label`; add `data-tip` for a tooltip.

```tsx
<button className="btn primary">Save</button>
<button className="btn primary" aria-busy="true">Saving</button>
<button className="btn ghost icon" aria-label="Copy" data-tip="Copy"><IconCopy /></button>
```

`FileButton` (`components/ui.tsx`) is a file picker that looks like `.btn`.

### Inputs, selects, search

- **Base:** `.input`, `.select` and `.textarea` (monospace), 36px tall, on `--surface-elevated`.
- **Focus:** accent border plus a 4px soft ring.
- **Invalid:** `aria-invalid="true"` turns the border red and the ring a soft red. Put a `.field-error` line (icon +
  text) under the field.
- **Field label:** `.field` wraps a label `<span>` and the control. `.field-hint` is helper text.
- **Search bar:** `.search` puts a magnifier inside the input.

```tsx
<label className="field">
  <span>Repository link</span>
  <input className="input" aria-invalid={bad} />
  {bad && <span className="field-error"><IconAlert /> Must start with http:// or https://</span>}
</label>
<div className="search"><IconSearch /><input className="input" aria-label="Search" /></div>
```

### Checkbox, radio, switch, slider

- **Checkbox and radio:** native inputs drawn by CSS. The checkmark and dot pop in with `--ease-spring`. Checked
  colour is the accent, and the mark uses `--on-accent`.
- **Switch:** `<input type="checkbox" className="switch">` is a 34×20 track whose knob springs across (200ms). It is
  still a checkbox to assistive tech and tests.
- **Slider:** `input[type=range]` with an accent fill set by `--fill`, and a ringed thumb that grows on drag.
- **Segmented control:** `.seg` with buttons using `aria-pressed`, for small mode switches (list or grid, and so on).

```tsx
<label className="rowflex"><input type="checkbox" className="switch" checked={on} onChange={…} /> Vim mode</label>
<input type="range" value={v} style={{ '--fill': `${v}%` }} onChange={…} />
```

### Cards

- **Content card:** `.card` is the surface, hairline border and soft sheen. `.card.panel` adds padding and a heading
  style.
- **Stat card:** `.card.kpi`, with `.n` (number), a label, `.l` (detail) and `.meter > i` (a progress fill).
- **Interactive card:** `.card.interactive`, or any `a.card`. It lifts 2px with `--shadow-raised` on hover and presses
  back on click. `.cmd-card` (command grid) follows the same pattern.

```tsx
<a className="card kpi" href="#/labs"><span className="n">2</span><span>Labs completed</span><span className="l">of 6</span></a>
```

### Navigation

- **Sidebar** (`Shell.tsx`, `.sidebar`, `.nav`):
  - The brand mark uses the brand gradient.
  - Groups use uppercase overline labels.
  - The active link gets a raised fill, an accent icon and a gradient indicator bar.
  - It collapses to a 64px icon rail; the choice is saved in `localStorage` `ck.rail`.
  - Collapsed links show tooltips to the right.
- **Top bar** (`.topbar`): frosted glass with the screen name, the ⌘K search button (`.cmdk`), the due-cards pill
  (`.due-pill`) and icon buttons with tooltips.
- **Mobile, under 640px:** the sidebar is a drawer opened by `.nav-toggle`. Between 640 and 900px it is an icon rail.

### Tabs

- **Component:** `Tabs` (`components/Tabs.tsx`). It uses `role="tablist"`, arrow keys, Home and End, and optional
  counts.
- **Look:** the selected tab gets a brand-gradient underline.
- **Sub tabs:** `sub` draws the smaller pill row.

```tsx
<Tabs label="Sources" value={v} onChange={setV} tabs={[{ value: 'all', label: 'All', count: 24 }]} />
```

### Badges and chips

- **Badge:** `.badge`, with `accent`, `success`, `warning`, `danger` and `info`. It's a small status label in colour
  plus text, on a matching soft background.
- **Chip:** `.chip` is a tag or link. Variants are `risk-safe`, `risk-caution`, `risk-destructive` and `mono`.
  `a.chip` gets a hover state.
- **Item icon:** `TypeIcon` gives each item type its sidebar icon.

```tsx
<span className="badge warning">Due</span>
<Link className="chip" to="/labs/1"><TypeIcon type="labs" /> Lame</Link>
```

### Tables and lists

- **Data table:** `table.flags`. Uppercase headers, divider rows, a hover highlight and no border under the last row.
- **Sortable table:** `.lab-table`. Headers carry `aria-sort`, and CSS draws the direction arrow (dim when unsorted,
  accent when active). Rows with `tr.clickable` are keyboard focusable.
- **Virtual list rows** (`MasterDetail`, `.row`, `.row-tall`): hover fill. The selected row gets a raised fill and a
  gradient side bar.
- **Activity list:** `.activity`, with divider rows.

### Progress and charts

- **Progress:** `.progress > i` (6px) and `.bar > i` in `.bars .bar-row` (label, bar, value). Fills use the accent
  gradient and animate width.
- **Charts:** Home uses Recharts and reads its colours from tokens through `useTokens()` in `lib/overview.ts`.
  - That covers text, secondary text, border, surface, accent, secondary, success, warning and danger, so charts
    follow the theme and accent.
  - The heatmap uses accent alpha steps from 28% to 100%.
  - Phase 5 restyles the chart surfaces themselves.

### Overlays

- **Dialog** (`components/Dialog.tsx`, `.dialog`): focus trap, Esc closes the top-most dialog and focus is restored.
  - It sits on a blurred `--overlay` scrim and pops in at 280ms.
  - It has a header, body, and a footer on `--surface-2`.
- **Command palette** (`components/Palette.tsx`):
  - Frosted glass (`--glass`, `--blur`).
  - Each row has a tinted icon tile that turns accent-coloured when selected.
  - Footer key hints.
- **Dropdown** (`.picker-list`, used by `EntityPicker`): floating shadow, drops in at 200ms, hover rows.
- **Drawer:** the mobile sidebar (above).
- **Tooltip:** `data-tip="…"` on any element.
  - `data-tip-side="right"` places it beside the element; `data-tip-align="end"` keeps right-edge tips on screen.
  - It appears after 350ms on hover, or immediately on keyboard focus after the same delay.
- **Toast** (`components/Toasts.tsx`, `useUI().toast(text, { kind, action })`):
  - Kinds: success (default), info and error. Each has an icon, a close button and a countdown bar.
  - An optional action such as Undo.
  - Toasts stack bottom-right; on phones they run the full width.

```tsx
toast('Note archived', { action: { label: 'Undo', run: restore } });
toast('That did not work.', { kind: 'error' });
```

### Empty, error and loading states

- **Empty state:** `EmptyState` (`components/ui.tsx`) has a title, hint, icon and action. The icon sits in a raised
  tile with a soft accent halo.
- **Error state:** `ErrorState` is the same layout with a red alert icon and `role="alert"`.
- **Loading:** `Loading` shows skeleton rows with `role="status"` and a screen-reader label. `Skeleton` is a single
  bar; both shimmer in 1.6s, or stay still under reduced motion.
- **Spinner:** `.spinner` is a small ring for in-control progress. Screens use skeletons, not spinners.

### Avatars

Not added. Cipherkeep is single-user and offline, with no people, accounts or authors to show. An avatar component
would have nothing to display.

## Key Decisions and Reasoning

- **Restyle in place, keep class names.**
  - About 60 feature files use these classes. Renaming them would mean touching every screen twice.
  - Keeping the names made the visual change global and the risk local.
- **CSS-drawn native controls instead of custom React widgets.**
  - The checkbox, radio, switch and slider are still real `<input>` elements.
  - So labels, keyboard handling, forms and the existing tests, which query `getByRole('checkbox')`, all keep working.
    A custom switch with `role="switch"` would have broken those queries for no user-visible gain.
- **CSS tooltips (`data-tip`) instead of a tooltip library.**
  - No dependency, and they work on keyboard focus.
  - They don't need positioning code for the places they are used: shell controls and chips.
  - Rejected: Floating UI, which would be a new dependency, or keeping `title`, which is slow, unstyled and
    mouse-only.
- **Inline SVG icons, not Lucide.** The app already had a consistent 24px, 1.8px-stroke set, and adding seven icons
  in the same style kept one visual language with zero bytes of dependency.
- **The theme cache lives in `localStorage` as a mirror, not the source.** This meets the brief's "saved to
  localStorage" and removes the startup flash, without moving settings out of the encrypted library or breaking
  existing users' saved theme.

## Problems Hit and How They Were Solved

- **Tooltips made the window scroll.** Hidden tooltips still counted as overflow at the right edge, so the whole app
  could scroll a few pixels and shift.
  - Fix: tips are created only while shown (`display` + a `tip-in` animation).
  - `.app` now clips overflow.
  - Right-edge buttons align tips to their own edge.
- **Collapsed-rail tooltips were clipped** by the sidebar's scroll container. The collapsed rail now lets overflow
  show in windows at least 700px tall; shorter windows keep scrolling.
- **The lab table's first column turned monospace and accent-coloured.** A higher-specificity `table.flags` rule beat
  `.lab-table`, and the screen hid this with an inline style. The CSS selector is fixed and the inline style removed.
- **Startup accent flash.** Found while screenshotting: the default amber painted before settings loaded. Fixed with
  the appearance cache (above).
- **Light theme looked grey in a script-driven check.** This was a test artefact: flipping `data-theme` by script
  without the app's own toggle. Verified with the real toggle, the light theme renders correctly.
- **consistency-lint flagged four off-grid values** (5px, 9px, 7px, 3px). All were moved to the 2px grid.

## How to Verify This Phase

```bash
npm run dev
```

Then open `http://localhost:5173/#/gallery` and flip the theme with the sun/moon button.

```bash
node tool/consistency-lint.mjs --strict
```

Expect `0 warnings`.

```bash
npm run typecheck && npx vitest run
```

Expect 172 tests to pass.

```bash
grep -rnP "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]" --include='*.tsx' apps/web/src
```

Expect no output (no emoji icons left).

## What Comes Next

Phase 5 applies the system to every screen:
- a top bar that no longer repeats the page title
- a stronger Home hero and charts
- consistent page headers
- responsive fixes found here (the Home hero overflows at 375px)
- staggered entrances on card lists
- inline validation and other UX touches

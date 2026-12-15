# Phase 7: Final summary

**Status:** Complete
**Date:** 2026-12-15
**Branch:** ui-redesign (6 signed commits on top of main `575f03e`, pushed, not merged)

## UI REDESIGN COMPLETE

### What changed

- **Every screen restyled on one design system:**
  - Home, Review, Commands, Concepts, Notes, Snippets, Labs, Projects, Learning log, Questions, Graph, Import and
    export, Settings, the vault unlock screen, the command palette, dialogs and toasts.
- **Home (dashboard):**
  - A greeting, the status pill, a display-size title, and today's due count in the brand gradient next to Start
    review.
  - Stat tiles with icons and meters, gradient radar and bar charts, and icons on recent activity.
- **Shared page headers:** title, a one-line purpose and a wrapping toolbar. The top bar shows a
  `Library / Concepts`-style breadcrumb.
- **Interface emoji replaced by matching SVG icons.** Emoji inside your own notes are untouched.
- **New interactions:**
  - Tooltips on every icon button.
  - Toasts with icons, a close button and a countdown.
  - Switches for on/off settings, and search fields with icons.
  - Sortable table arrows, skeleton loaders, and busy spinners on buttons.
- **Responsive at every size:**
  - A slide-in drawer on phones and an icon rail on tablets.
  - The Labs board and every toolbar wrap instead of overflowing.
  - Home's hero and stat tiles reflow at 375px.
- **UX:**
  - Repository links are checked as you type.
  - Undo after marking a question answered.
  - `[` collapses the sidebar.
  - A grouped keyboard-shortcuts dialog.
  - Empty states with icons and a next step.
  - New libraries follow the system light or dark theme.
  - No theme or accent flash at startup.
- **Accessibility:**
  - Every accent preset passes WCAG AA (Rose and Violet labels were failing).
  - A visible focus ring everywhere.
  - Labelled breadcrumb and drawer.
  - The axe scan is clean on every page in both themes.
  - Reduced-motion is respected.
- **Bugs fixed on the way:**
  - The Settings column split in WebKit.
  - The unstyled custom colour picker.
  - A table style that overrode the Labs table.
  - The startup accent flash.

### Design system

All of it lives in `apps/web/src/styles/tokens.css`. The live reference is the component library at `#/gallery`
(dev builds only).
- **Type:** 10 role sizes (display 36, h1 28, h2 22, h3 18, h4 15, body 14, small 13, caption 12, micro 11, code 13)
  with matching `.t-*` classes.
- **Spacing:** a 4/8/12/16/24/32/48/64 scale on a 2px grid.
- **Radii:** sm 6, md 8, lg 12, xl 16, full.
- **Elevation:** subtle, raised and floating shadows, plus a soft accent glow.
- **Motion:** 150/200/280ms, an out ease and a spring ease, a 30ms stagger, and the `.enter` entrance.
- **Colour:**
  - Neutral dark and light palettes with three text levels (text, secondary, muted).
  - Soft status colours.
  - Your accent plus a derived secondary (an OKLCH mix with violet).
  - Brand, primary and hero gradients, glass, overlay and skeleton tokens.

### New components

- `TypeIcon` (one icon per item type) and 5 new icons (paperclip, play, menu, contrast, keyboard).
- Rebuilt toasts (`Toasts.tsx`) with icons, a close button and a countdown bar.
- A mobile navigation drawer and menu button (`Shell.tsx`), and the `nav.crumb` breadcrumb.
- `MasterDetail`'s new `emptyIcon` prop.
- CSS components:
  - `.switch`, `.search`, `data-tip` tooltips, `.badge` variants, `.card.interactive`.
  - `.skeleton`, `.spinner`, `.field-error`, `.field-hint`.
  - `.page-head`, `.toolbar`, `.hero`, `.kpi`, `.activity`, `.question`, `.shortcuts`, `.swatch-custom`.
- The living component library page (`features/gallery/Gallery.tsx`).

### New dependencies

None. Fonts, icons and charts all use what the app already had (bundled Inter and JetBrains Mono, hand-drawn SVG
icons, SVG charts).

### How to run it

```bash
git switch ui-redesign
```

```bash
npm ci
```

```bash
npm run dev
```

That opens the web UI with a local API. For the desktop app, use `npm run app:dev` (or `npm run app:build`).

Checks:

```bash
npm run typecheck && npx vitest run && node tool/consistency-lint.mjs --strict && npx playwright test
```

### How to revert

Nothing is merged. `main` is untouched, so switching back is enough:

```bash
git switch main
```

To drop the work completely (destructive):

```bash
git branch -D ui-redesign && git push origin --delete ui-redesign
```

To undo one phase after a merge, revert its commit:

```bash
git revert <sha>
```

| Phase | Commit |
|---|---|
| 1 | `39576e3` |
| 2 | `949658a` |
| 3 | `bd3311e` |
| 4 | `555b51c` |
| 5 | `053be4c` |
| 6 | `d6d5636` |

### Suggested next steps

1. **Merge into main.** That runs CI on macOS, Windows and Linux; CI is set up for `main` and pull requests only.
   After that, cut a release (1.7.0).
2. **Split the editor bundle.** The 1.25 MB main chunk is mostly the Markdown editors. Lazy-loading them outside the
   editing screens would speed up startup.
3. **More Undo.** Extend it to lab moves on the board and to project status changes.
4. **Keyboard parity.** Give the other list screens the Commands library's `N` / `/` / `↑↓` shortcuts.
5. **Charts.** Add a weekly-review trend line to Home once there is enough review history.

### Docs

- [README.md](README.md): index of all phases
- [phase-1-audit.md](phase-1-audit.md)
- [phase-2-safety-setup.md](phase-2-safety-setup.md)
- [phase-3-design-system.md](phase-3-design-system.md)
- [phase-4-component-library.md](phase-4-component-library.md)
- [phase-5-screen-redesigns.md](phase-5-screen-redesigns.md)
- [phase-6-quality-check.md](phase-6-quality-check.md)
- [phase-7-final-summary.md](phase-7-final-summary.md)

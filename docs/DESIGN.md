# Design

Cipherkeep looks like a modern, quiet work tool: near-black or near-white neutral surfaces, hairline borders, a six
pixel corner on controls, one accent colour, Inter for reading and JetBrains Mono for code and numbers. The status line
is a small pill, not a banner. This is the "Linear-style" polish pass that followed the 2026 glow-up; the working notes
for it are in `docs/POLISH-LEDGER.md`. Behaviour changed only where the ledger says so.

![Home, dark](images/home-dark.png)

## Principles

- **Quiet first.** Content is the loudest thing on the screen. Colour marks what you can act on and what needs care.
- **One accent.** Amber by default. You can pick Mint, Cyan, Violet, Rose, Green or any colour in Settings; every
  accent-coloured surface derives from the one value, in both themes.
- **Readable everywhere.** Normal text is at least 4.5:1 against its background in both themes, focus is always
  visible, and the end-to-end suite runs axe on every page in dark and light.
- **No network, no surprises.** Fonts are bundled. Nothing loads from the internet to draw the UI.

## Tokens

All of them live in `apps/web/src/styles/tokens.css`. Components use tokens, never raw values.

| Group      | Tokens                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------- |
| Colour     | `--bg`, `--surface`, `--surface-2`, `--surface-3`, `--border`, `--border-soft`, `--text`, `--text-secondary`, `--text-muted`, `--accent`, `--accent-text`, `--on-accent`, `--success`, `--warning`, `--danger` |
| Shape      | `--radius-sm` 4px, `--radius-md` 6px, `--radius-lg` 10px, `--radius-pill`                               |
| Type       | `--sans` (Inter), `--mono` (JetBrains Mono); `--text-xs` 11 to `--text-2xl` 28; `--leading-*`, `--weight-*`, `--tracking-label` |
| Space      | `--space-1` 4px to `--space-6` 32px                                                                      |
| Layers     | `--z-sticky`, `--z-dropdown`, `--z-overlay`, `--z-toast`                                                 |
| Motion     | `--dur-fast` 90ms, `--dur` 140ms, `--dur-slow` 240ms, `--ease`, `--ease-out`                             |

Dark is `#0b0c0e` on `#111214` cards with `#ececee` text; light is `#f7f7f8` on white with `#17181b` text. The rule is
the same in both: normal text is at least 4.5:1, and CI checks it with axe on every page. If you change a colour,
run the end-to-end job; do not trust your eyes.

## Components

- Controls are plain CSS classes in `components.css`: `.btn` (`primary`, `ghost`, `danger`, `sm`, `lg`, `icon`),
  `.input`, `.select`, `.textarea`, `.seg`, `.chip`, `.card`, `kbd`.
- React pieces live in `components/ui.tsx`: `Skeleton`, `Loading` (placeholder rows), `EmptyState`, `ErrorState`,
  `FileButton`. `Dialog`, `ConfirmDelete` (names the item, says it cannot be undone) and `ErrorBoundary` (a crash on one
  screen leaves the sidebar working) sit beside them.
- Words live in `lib/copy.ts`: screen names and toast wording, so the sidebar, titles and desktop menu agree.
- Icons are one inline-SVG set (`components/Icons.tsx`, 1.8px stroke, `currentColor`). Emoji are not used.
- In development, `#/gallery` shows every control and icon. It is not part of release builds (see `App.tsx`).

## Motion

Short and quiet: pages and dashboard cards rise 6px, toasts slide in, hovers ease. Only
`transform` is animated, so text never fades under the contrast rules. `base.css` turns all of it off, including
endless loops, for people who set reduced motion.

## Fallbacks

Older web views still get a usable UI: `color-mix()` colours have a plain value before them, blurred bars and overlays
sit behind `@supports`, and scrollbars are styled with both the WebKit pseudo-elements and `scrollbar-color`.

## Looking at a change

The **Screenshots** workflow (`.github/workflows/screenshots.yml`, also runnable by hand) takes a screenshot of every
screen in both themes on macOS, Linux and Windows, using invented demo data only, and reports the built UI size.
Run it, download the artifact and compare. The spec is `e2e/screenshots.spec.ts`; it is skipped unless `CK_SHOTS` is set.

![Notes editor, dark](images/note-editor-dark.png)
![Home, light](images/home-light.png)
![Command detail, light](images/commands-detail-light.png)

## Copy style

Sentence case ("Import and export", "Choose file…"), American spelling, buttons are verbs, and one word per idea:
Delete means gone for good, Archive means you can get it back. Errors say what happened and what to do next, in
plain words.

## Consistency lint

`npm run lint:consistency` (`tool/consistency-lint.mjs`, no dependencies) fails the build on hard-coded colours outside
the token and theme files, radii off the 4/6/10 scale, leftover `console.*`, TODO or placeholder text, "undefined" or
"NaN" as text, British spelling, and icon-only buttons with no label. It is blocking in CI.

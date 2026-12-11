# Design

Cipherkeep looks like a calm terminal: slate surfaces, small square-ish corners, one accent colour, a monospace
voice for headings and numbers, and a plain sans for reading. Nothing glows, nothing is decoration. This is the
"Terminal Calm" direction chosen in the 2026 glow-up. Behaviour did not change in that work.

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
| Colour     | `--bg`, `--surface`, `--surface-2`, `--surface-3`, `--border`, `--border-soft`, `--text`, `--text-muted`, `--text-faint`, `--accent`, `--accent-text`, `--on-accent`, `--success`, `--warning`, `--danger` |
| Shape      | `--radius-sm` 3px, `--radius-md` 4px, `--radius-lg` 6px, `--radius-pill`                                |
| Type       | `--sans` (Inter), `--mono` (JetBrains Mono); `--text-xs` 11 to `--text-2xl` 28; `--leading-*`, `--weight-*`, `--tracking-label` |
| Space      | `--space-1` 4px to `--space-6` 32px                                                                      |
| Layers     | `--z-sticky`, `--z-dropdown`, `--z-overlay`, `--z-toast`                                                 |
| Motion     | `--dur-fast` 90ms, `--dur` 140ms, `--dur-slow` 240ms, `--ease`, `--ease-out`                             |

Measured contrast (text on the page, surface and raised surface): dark 15.2 / 14.2 / 12.9 for body text, and the
faintest text is 4.7 or better; light 14.5 / 16.5 / 15.3, faintest 4.5 or better. Light-theme success, warning and
danger text is 4.9 or better on its own tint.

## Components

- Controls are plain CSS classes in `components.css`: `.btn` (`primary`, `ghost`, `danger`, `sm`, `lg`, `icon`),
  `.input`, `.select`, `.textarea`, `.seg`, `.chip`, `.card`, `kbd`.
- React pieces live in `components/ui.tsx`: `Skeleton`, `Loading` (placeholder rows), `EmptyState`.
- Icons are one inline-SVG set (`components/Icons.tsx`, 1.8px stroke, `currentColor`). Emoji are not used.
- In development, `#/gallery` shows every control and icon. It is not part of release builds (see `App.tsx`).

## Motion

Short and quiet: pages and dashboard cards rise 6px, toasts slide in, the streak flame flickers, hovers ease. Only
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

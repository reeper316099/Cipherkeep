# Phase 3: Design system

**Status:** Complete
**Date:** 2026-12-15
**Branch:** ui-redesign

## Goal

Make `apps/web/src/styles/tokens.css` the single, complete source for colour, type, spacing, shape, depth and motion,
in dark and light. Every later phase builds only on these tokens.

## What I Did

- Rewrote `apps/web/src/styles/tokens.css` around the brief's token names. The older names stay as aliases so no rule
  breaks: `--surface-2`, `--shadow-sm/md/lg`, `--text-xs` to `--text-2xl`, and `--radius-pill`.
- Renamed the two text tokens across the app to match the brief:
  - The old `--text-muted` (second-level text) is now `--text-secondary`.
  - The old `--text-faint` (third-level text) is now `--text-muted`.
  - Files changed: `components.css`, `editor.css`, `codeTheme.ts`, `SourceEditor.tsx`, `GraphPage.tsx`,
    `ConceptsPage.tsx`, `QuestionsPage.tsx`, `lib/overview.ts`, `tool/contrast-report.mjs`, `docs/DESIGN.md`.
- Added a type scale with named roles (display, h1–h4, body, small, caption, micro, code).
  - `base.css` gives `h1`–`h4` their role sizes.
  - New classes: `.t-display`, `.t-h1`…`.t-h4`, `.t-small`, `.t-caption`, `.t-overline`, `.num`.
  - Inter's alternate glyphs are turned on: `cv11` (single-storey a), `ss01` (open digits) and `ss03` (round quotes).
- Extended spacing with `--space-7` (48px) and `--space-8` (64px).
- Softened the radii to 6/8/12/16 and added `--radius-full`.
- New shadow tiers `--shadow-subtle`, `--shadow-raised` and `--shadow-floating`, plus `--glow-soft`.
- New gradients and surfaces:
  - `--gradient-brand` and `--gradient-hero`.
  - `--glass-border`, `--overlay` and `--blur` for frosted overlays.
  - `--skeleton` and `--skeleton-hi` for loaders.
  - Soft versions of each status colour: `--success-soft`, `--warning-soft`, `--danger-soft`, `--info-soft`.
- Motion moved into the 150–280ms range, with `--ease-in-out`, `--ease-spring`, `--stagger` and `--lift`.
  - `base.css` gained `.enter`: fade and rise, with an optional `--i` index for a staggered list, capped at 12 steps.
  - It also gained `.fade-in`.
  - The existing reduced-motion rule still turns all of it off.
- **Fixed a contrast bug:** with the Rose accent, the main button's label was 2.7:1, and with Violet it was 4.2:1.
  - Cause: `onAccent()` in `lib/theme.ts` used a fixed luminance cut-off to choose dark or white text.
  - Fix: it now compares both choices and takes the one with more contrast. The rename and this fix were the only
    changes to existing behavior in this phase.
  - New test cases in `apps/web/test/lib.test.ts`.
- Made dark-theme accent text slightly lighter (`--accent-text` = 82% accent + white), so dark accents such as Violet
  read at 6:1 on cards instead of 4.4:1.
- Extended `tool/contrast-report.mjs`:
  - It checks every pair against all six accent presets, not only amber.
  - It adds sidebar and info pairs.
  - A new `--tokens` flag prints every colour token resolved to hex (used for the table below).
- **First paint follows the system theme:**
  - `main.tsx` sets `data-theme` from `prefers-color-scheme` before React renders, so a light-mode Mac no longer
    flashes dark while settings load.
  - New libraries now default to `theme: "system"` (`go/internal/domain/config.go`). Existing libraries keep their
    saved choice.

## Files Created

- `docs/ui-overhaul/phase-3-design-system.md`: this file.

## Files Modified

- `apps/web/src/styles/tokens.css`: the full design system (below).
- `apps/web/src/styles/base.css`: heading roles, type utility classes, font features, `.enter`, `.fade-in`.
- `apps/web/src/lib/theme.ts`: `onAccent()` picks the higher-contrast label; new `ON_ACCENT_DARK` export.
- `apps/web/src/main.tsx`: sets the system theme before first render.
- `go/internal/domain/config.go`: new-library default theme is `system`.
- `apps/web/test/lib.test.ts`: Rose and Violet label cases.
- `tool/contrast-report.mjs`: per-accent checks, more pairs, `--tokens`.
- Token rename in the ten files listed under What I Did.

## Token tables

### Colour (resolved with the default amber accent)

The accent is set by the user, so `--accent`, `--primary`, `--secondary` and `--accent-text` change with it. The
`--accent` value used throughout this table is the default amber, `#fbbf24`. Your library uses Green (`#4ade80`).

| Token | Dark | Light | Role |
| --- | --- | --- | --- |
| `--primary` | #fbbf24 | #fbbf24 | Main buttons, selected state. Equals the accent. |
| `--secondary` | #f772ba | #d34ab4 | Partner colour for the brand gradient: the accent blended toward violet in OKLCH. With Green it is #00b4ff (dark) and #0091f1 (light). |
| `--accent` | #fbbf24 | #fbbf24 | User-chosen accent (Settings). |
| `--accent-text` | #fccb61 | #543e05 | Accent-coloured text and links. |
| `--on-accent` | #04110e | #04110e | Label on accent fills; chosen at run time per accent. |
| `--bg` | #0b0c10 | #f6f7f9 | Page background. |
| `--sidebar` | #08090c | #eff1f4 | Navigation sidebar. |
| `--surface` | #111318 | #ffffff | Cards, panels, lists. |
| `--surface-elevated` | #171a20 | #ffffff | Inputs, menus, raised cards. |
| `--surface-2` | #171a20 | #f6f7f9 | Hover and inset fills. |
| `--surface-3` | #1f232b | #eceef2 | Pressed fills, chips, tracks. |
| `--border` | #282c35 | #dde0e6 | Control and card borders. |
| `--border-soft` | #1c1f26 | #e9ebef | Dividers inside cards. |
| `--text` | #eceef2 | #11131a | Body text and headings. |
| `--text-secondary` | #a6abb7 | #474c58 | Supporting text. |
| `--text-muted` | #8b909c | #5d626e | Captions, metadata, placeholders. |
| `--violet` | #8b7bff | #5b46e6 | Fixed partner hue for `--secondary` and the hero glow. |
| `--success` | #34d399 | #047857 | Done, correct, mastered. |
| `--warning` | #fbbf24 | #92400e | Caution, due. |
| `--danger` | #fb7185 | #be123c | Destructive, errors. |
| `--info` | #60a5fa | #1d4ed8 | Neutral notices. |
| `--code-bg` | #0e1014 | #f3f4f7 | Code blocks. |
| `--skeleton` / `--skeleton-hi` | #1c1f26 / #262a33 | #eceef2 / #f6f7f9 | Loader shimmer. |

Translucent tokens (same in spirit in both themes):

- `--hairline`: white at 6% (dark) or ink at 7% (light).
- `--accent-soft`: accent at 12–14%.
- `--accent-line`: accent at 35–50%.
- `--*-soft`: each status colour at 8–12%.
- `--glass`: page colour at 74–78%.
- `--glass-border`: white at 7% (dark) or ink at 8% (light).
- `--overlay`: the dialog backdrop.
- `--selection`: accent at 26–30%.

### Gradients

| Token | Value |
| --- | --- |
| `--gradient-brand` | `linear-gradient(135deg, accent, secondary)`: hero marks, logo, key accents |
| `--gradient-primary` | Accent with a 14% white highlight at the top: primary buttons |
| `--gradient-hero` | Two radial glows: the accent at top left, violet at top right (dark 22%, light 12%) |
| `--gradient-surface` | Faint top sheen on cards |

### Contrast (WCAG AA, 4.5:1 for text)

`node tool/contrast-report.mjs` checks 17 pairs in both themes, plus the 3 accent pairs for all six presets. All pass.

| Pair | Dark | Light |
| --- | --- | --- |
| Text on page | 16.8 | 17.3 |
| Secondary text on card | 8.1 | 8.6 |
| Muted text on raised surface (worst muted case) | 4.9 | 5.3 |
| Text in the sidebar | 8.7 | 7.6 |
| Primary button label, worst preset (Violet) | 4.5 | 4.5 |
| Accent text on card, worst preset (Violet dark, Amber light) | 6.0 | 10.2 |
| Success / Warning / Danger / Info on card | 9.7 / 11.1 / 6.9 / 7.3 | 5.5 / 7.1 / 6.3 / 6.7 |

### Type scale

Font: Inter Variable (bundled), fallback `system-ui, -apple-system, 'Segoe UI', sans-serif`. Code: JetBrains Mono
Variable, fallback `ui-monospace, 'SF Mono', Menlo, Consolas`.

| Role | Token | Size | Weight | Line height | Tracking |
| --- | --- | --- | --- | --- | --- |
| Display | `--text-display` | 36px | 680 | 1.1 | -0.028em |
| H1 | `--text-h1` | 28px | 680 | 1.25 | -0.016em |
| H2 | `--text-h2` | 22px | 600 | 1.25 | -0.016em |
| H3 | `--text-h3` | 18px | 600 | 1.25 | -0.016em |
| H4 | `--text-h4` | 15px | 600 | 1.25 | 0 |
| Large body | `--text-lg` | 16px | 400 | 1.55 | 0 |
| Body | `--text-body` | 14px (13px compact) | 400 | 1.55 | 0 |
| Small | `--text-small` | 13px | 400–500 | 1.55 | 0 |
| Caption | `--text-caption` | 12px | 400–500 | 1.4 | 0.01em |
| Micro / overline | `--text-micro` | 11px | 600, uppercase | 1.4 | 0.08em |
| Code | `--text-code` | 13px (mono) | 400 | 1.55 | 0 |

Weights: `--weight-regular` 400, `--weight-medium` 500, `--weight-semibold` 600, `--weight-bold` 680.

### Spacing

| Token | `--space-1` | `--space-2` | `--space-3` | `--space-4` | `--space-5` | `--space-6` | `--space-7` | `--space-8` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Value | 4px | 8px | 12px | 16px | 24px | 32px | 48px | 64px |

Compact density narrows `--space-3` to 8px and `--space-4` to 12px. Density is a user setting that must keep working,
so this is kept on purpose.

### Radii

| Token | Value | Used for |
| --- | --- | --- |
| `--radius-sm` | 6px | kbd, inline code, chips, small buttons |
| `--radius-md` | 8px | buttons, inputs, list rows |
| `--radius-lg` | 12px | cards, panels |
| `--radius-xl` | 16px | dialogs, hero |
| `--radius-full` (`--radius-pill`) | 999px | pills, badges, toggles, avatars |

### Shadows and glows

| Token | Dark | Light |
| --- | --- | --- |
| `--shadow-subtle` | `0 1px 2px` black 40% | `0 1px 2px` ink 6% |
| `--shadow-raised` | `0 6px 16px` black 32% + `0 1px 3px` black 40% | `0 6px 16px` ink 7% + `0 1px 3px` ink 6% |
| `--shadow-floating` | `0 28px 72px` black 60% + `0 8px 24px` black 38% | `0 28px 72px` ink 16% + `0 8px 24px` ink 8% |
| `--inner-hi` | inset top line, white 5% | inset top line, white 70% |
| `--glow-accent` | 1px accent ring 55% + 4px halo 14% (focus) | 75% + 18% |
| `--glow-soft` | `0 8px 28px` accent 22% (hover on primary) | `0 8px 24px` accent 20% |

Glass: `--glass` background with `backdrop-filter: var(--blur)` (saturate 160%, blur 16px), only on the top bar, the
palette and dialogs.

### Motion

| Token | Value | Use |
| --- | --- | --- |
| `--dur-fast` | 150ms | hover, press, colour changes |
| `--dur` | 200ms | toggles, tabs, dropdowns |
| `--dur-slow` | 280ms | entrances, dialogs, page transitions |
| `--stagger` | 35ms | delay per list row (max 12 rows) |
| `--ease` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | general |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | entrances |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | moving things |
| `--ease-spring` | `cubic-bezier(0.34, 1.4, 0.64, 1)` | toggle knobs, small pops |
| `--lift` | `translateY(-2px)` | card hover |

`prefers-reduced-motion: reduce` sets every animation and transition to 0.001ms (`base.css`).

## Key Decisions and Reasoning

- **Why this palette.**
  - Cipherkeep is a security notebook you use for hours, so the base is graphite rather than pure black. Graphite has
    less glare, and the near-black layers (`#0b0c10` → `#111318` → `#171a20` → `#1f232b`) separate surfaces by lightness
    instead of heavy borders.
  - Saturated colour is kept for two jobs: the accent (what you can act on) and the status colours (what needs care).
  - The signature is the **accent-to-violet gradient**. The violet partner reads as "security / cryptography" without
    the generic SaaS blue. Blending in OKLCH keeps the colour vivid; an OKLab blend turned amber + violet into a dusty
    lavender (`#b39fc4`), which I rejected.
- **The accent stays user-chosen.**
  - Settings already offers six presets and any custom colour. Your library uses Green.
  - Hard-coding a brand colour would remove a working feature. Instead, every derived token (`--secondary`,
    `--gradient-*`, `--accent-text`, `--on-accent`) adapts, and contrast is checked for every preset.
- **Light-theme buttons use the bright accent**, not a darkened one, with the label colour chosen per accent.
  - The old approach darkened the accent to 72% and still picked label colour from the bright accent. That mismatch
    is what let some presets fail.
- **Theme is saved in the library settings, not `localStorage`** (agreed in Phase 1).
  - The first-load system preference is handled in `main.tsx`.
  - The new-library default is now `system`.
- **Aliases instead of a big rename.** `--surface-2`, `--shadow-md`, `--text-sm` and friends point at the new role
  tokens. This keeps Phase 3 small and safe; Phase 4 moves component rules onto the role names as it restyles them.
- **Inter, not Geist or Plus Jakarta Sans.** Inter is already bundled and is excellent at small UI sizes. A second font
  would add download weight and a dependency for little gain. No dependency was added.

## Problems Hit and How They Were Solved

- **Accent contrast failures:**
  - The extended contrast report found Rose (2.7:1) and Violet (4.2:1) button labels and Violet accent text (4.4:1)
    failing AA.
  - Fixed in `onAccent()` and with `--accent-text`. Report now passes for all presets.
- **Dusty gradient partner:** OKLab blending desaturated the secondary colour. Switched `--secondary` to OKLCH mixing.
- **Port conflict while previewing:** port 5173 was in use by another session's dev server. Previewed on port 5175 via
  an extra local launch entry instead (not committed).
- **Base heading sizes:** I first reset heading margins in `base.css`. I removed that again because about 50 headings
  rely on the default margins until Phase 4 restyles them.

## How to Verify This Phase

```bash
node tool/contrast-report.mjs
```

Expect `all pairs pass`.

```bash
node tool/contrast-report.mjs --tokens
```

Prints the colour table above.

```bash
node tool/consistency-lint.mjs --strict
```

Expect `0 warnings`.

```bash
npm run typecheck && npx vitest run
```

```bash
cd go && go test ./...
```

## What Comes Next

Phase 4 restyles the component layer in `apps/web/src/styles/components.css` and the shared components:
- buttons (adding a loading state)
- inputs and toggles
- cards, navigation, dialogs and drawers
- styled tooltips replacing native `title` hints
- toasts with icons and undo
- sortable tables, tabs, badges, progress, charts, and empty, error and loading states
- emoji icons replaced with SVG icons

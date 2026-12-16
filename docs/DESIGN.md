# Design: Modern Cyber

Cipherkeep looks like a calm, dark "security product": a near-black canvas with a soft glow, floating glass surfaces with
big radii, one sans typeface, and a single word on Home that says how your practice is going. The look is original to
this app. The glow, the word and the art all come from your real data, never from decoration.

![Home, dark](images/home-dark.png)

The build log, with the evidence for each decision, is in `docs/style/` (start with `STYLE-EVIDENCE.md`, then
`PHASE-3` to `PHASE-8`). This file is the reference.

## Principles

1. **The UI never lies.** The state word, the glow, the constellation and the top-bar chip all read one source
   (`lib/mood.ts`), which reads the real overview. No data to judge means "Ready", not a made-up mood.
2. **Calm first.** Content is loudest. Glow and glass sit behind it. Colour marks what you can act on and what needs care.
3. **State is never colour alone.** Every state has a word (and usually an icon or number) next to its colour.
4. **Readable over everything.** Text passes 4.5:1 (3:1 for large text) over glow, art and glass, in every state and both
   themes. A script checks it (see "Checking a change").
5. **Every effect has a fallback and an off switch.** See "Effects".
6. **No network.** Fonts and icons are bundled. Nothing loads from the internet to draw the UI.

## Tokens

All in `apps/web/src/styles/tokens.css`. Components use tokens, never raw values; the consistency lint enforces it.

| Group | Tokens |
| --- | --- |
| Surfaces (dark) | `--bg` #070a09, `--surface` #111715, `--surface-elevated` #161d1a, `--surface-3` #1f2724, `--hairline` |
| Surfaces (light) | `--bg` #f6f7f9, `--surface` #ffffff, `--surface-3` #eceef2 |
| Text | `--text`, `--text-secondary`, `--text-muted` (dark #f2f5f4 / #d3dad7 / #a7b1ad; light #11131a / #474c58 / #5d626e) |
| Accent (yours) | `--accent`, `--accent-rgb`, `--accent-text`, `--accent-soft`, `--accent-line`, `--gradient-primary`. Default amber `#fbbf24`; Mint, Cyan, Violet, Rose, Green or any colour in Settings. It colours buttons and selection only. |
| State (fixed) | `--state-ok` (green), `--state-attention` (amber), `--state-alert` (ice blue), `--state-danger` and `--state-danger-text`. Dark and light values differ so both pass contrast. Never derived from the accent. |
| Mood | `--mood`, `--mood-text`, `--mood-soft`, set by `[data-state=calm | attention | alert | contained | neutral]` on any element |
| Glass | `--glass`, `--glass-solid` (the fallback), `--glass-border`, `--scrim` (sits behind text drawn over art), `--glass-blur` |
| Effects | `--fx-ambient`, `--fx-art` (0 hides the glow / the art) |
| Type | `--sans` Inter, `--mono` JetBrains Mono (code only); `--text-display` 36, `--text-h1` 28, `--text-h2` 22, `--text-h3` 18, `--text-h4` 15, `--text-body` 14, `--text-small` 13, `--text-caption` 12, `--text-micro` 11, `--text-state` (64 to 112, the state word), `--text-stat` 30 |
| Space | `--space-1` 4 to `--space-8` 64, on a 4 px grid (the lint wants multiples of 2) |
| Radius | `--radius-sm` 6, `--radius-md` 8, `--radius-lg` 16, `--radius-xl` 28, `--radius-card` 28, `--radius-control` 16, `--radius-full` |
| Motion | `--dur-fast` 150ms, `--dur` 200ms, `--dur-slow` 280ms, `--ease`, `--ease-out`, `--ease-in-out`, `--ease-spring` |

Hex colours are allowed only in `tokens.css`, `lib/theme.ts`, `lib/overview.ts` and the gallery.

## The state system

| Mood | When (real data) | Word | Colour |
| --- | --- | --- | --- |
| calm | threat level LOW | Sharp. | green |
| attention | MODERATE or ELEVATED | Drifting. | amber |
| alert | HIGH | Rusty. | ice blue |
| contained | the vault is locked (wins over everything) | Locked. | ice blue |
| neutral | no data yet, or an empty library | Ready. | grey |

`moodOf()` maps threat to mood; `Shell` sets `data-state` on `<html>` and `VaultGate` sets `contained` while locked. The
threat level itself is computed by the study engine (Go and `packages/shared`), from days since activity, streak and
overdue cards. To add a state, add it to `Mood`, `moodOf`, `MOOD_WORD`, the `[data-state]` block in `tokens.css`, and
the contrast tests; the test list in `e2e/screens-contrast.spec.ts` shows where.

Where the mood shows: the glow behind every screen (`.ambient`), the state word and constellation on Home, the
state chip in the top bar, the Home callout. All read `--mood`.

## Components

Plain CSS in `components.css` (older base) and `cyber.css` (this restyle, loaded after it).

- **Buttons:** `.btn` (40 px, radius 16), `.primary` (accent gradient with a soft glow), `.ghost`, `.danger`, `.sm`, `.lg`, `.icon`. States: hover, pressed, focus-visible, disabled.
- **Cards:** `.card` (radius 28, hairline border), `.glass-card`, `.panel`. Two-pane screens put the list in a rounded card (`.lib-left`) beside the detail.
- **Small things:** `.chip`, `.badge` (`.ok`, `.attention`, `.alert`, `.hot`), `.dpill` (a domain with a coloured dot and its number), `.seg` (segmented control; the selected segment takes the accent), `.tile`, `.stat-tile`, `.callout-state`, `.timeline` (`.tl-ev`, `.quiet`, `.now`).
- **Shell:** a floating glass sidebar (all 13 screens, grouped Library and Practice, collapsible to icons) and a pill top bar with the breadcrumb, state chip, search, due pill and toggles. Under 641 px the sidebar becomes a drawer.
- **React helpers** (`components/ui.tsx`): `Skeleton`, `Loading`, `EmptyState`, `ErrorState`, `FileButton`; `Dialog`, `ConfirmDelete`, `ErrorBoundary` beside them. Words live in `lib/copy.ts`.
- **Icons:** one inline-SVG set (`components/Icons.tsx`, rounded strokes, `currentColor`). No emoji.
- **Gallery:** `#/gallery` shows every control, the four moods and the accent on every control. It exists in development and when the build sets `VITE_GALLERY=1`; release builds leave it out.

## Hero art guide

The Home constellation (`features/dashboard/Constellation.tsx`) is inline SVG, built from the user's own skill domains.

- One orb per domain, bigger for a higher score, on three tilted orbits (golden-angle spacing so neighbours never bunch). An empty library draws only the orbits.
- Colour comes from `--mood` through CSS, so it can never disagree with the state.
- It is decoration: `aria-hidden`, behind the text (the mask starts at 38% of the width), and the text sits on a scrim where it overlaps.
- It is still. The only motion is a very slow opacity breath on the whole element. Spinning SVG groups repainted every frame and halved the frame rate next to glass, so do not add them back.
- It hides under Reduce effects and `prefers-reduced-transparency`.
- To make new art: build it from real data, colour it with `--mood`, keep it `aria-hidden`, keep text clear of it, and add it to the contrast test.

## Effects

| Effect | Fallback | Off switch |
| --- | --- | --- |
| Ambient glow | none needed (a gradient behind the page) | Settings, Reduce effects; system reduce-transparency |
| Glass blur | solid `--glass-solid` surface (`@supports` and effects off) | same |
| Constellation | hidden | same |
| Crossfade, state word swap, timeline intro | none: they are optional | same, plus `prefers-reduced-motion` |

Only opacity and transform are animated. The crossfade between moods uses two layers with their own `data-state`, so no
colour is ever animated. The preference is stored on this computer only (`localStorage`, key `ck.effects`).

## Voice

Plain, warm, specific, a little personality, no jargon, no hype, no exclamation marks, no scare tactics, no fake hacker slang.

- Explain the consequence, then the choice. Say what each option does in a muted helper line.
- Short headline words. The state word is one word with a full stop.
- Admit uncertainty ("unverified", "not recorded") rather than guess.
- Sentence case, American spelling ("practiced"), buttons are verbs, one word per idea: Delete means gone for good, Archive means you can get it back.
- Never a verdict on the person: "Drifting" describes a gap, not a failing.

`docs/style/PHASE-7-MOTION-COPY.md` has 20 before-and-after examples.

## How to add a screen in this style

1. Create `features/<name>/<Name>Page.tsx`. Start with a `<div className="pad">` and a `<header className="page-head">` holding `<h1 className="page-title">` and a one-line `<p className="page-sub">`.
2. Put groups of content in `.card` (or `.panel`); use `.kpis` for a row of stat cards. For a list beside a detail, use `MasterDetail`.
3. Add the screen name to `SCREEN` in `lib/copy.ts`, the route in `App.tsx`, the sidebar entry and group in `Shell.tsx` (`screenName`, `screenGroup`).
4. Write the empty, loading and error states with `EmptyState`, `Loading` and `ErrorState`, in the voice above.
5. Use tokens only. Do not set the mood; the shell does. Do not put the accent on a status.
6. Add the route to `routes` in `e2e/screens-contrast.spec.ts` and run it. Add the screen to `e2e/parity.spec.ts`.
7. Run the checks below.

## Do and don't

| Do | Don't |
| --- | --- |
| Read colour from `--mood` and the state tokens | Colour a status with the accent |
| Show the word as well as the colour | Use colour alone |
| Animate opacity and transform | Animate blur, layout or SVG groups |
| Give every effect a fallback and an off switch | Add decoration the data does not drive |
| Use `.card` and tokens | Hard-code a hex, a radius or a pixel gap |
| Say "unverified" when you did not see it | Claim a mood the data does not have |
| Keep text off busy art, or put a scrim behind it | Trust your eyes for contrast |

## Checking a change

```bash
npm run typecheck && npx vitest run && node tool/consistency-lint.mjs --strict && node tool/contrast-report.mjs
npx playwright test          # WebKit and Chromium: contrast on 16 screens x 2 themes x 3 moods, motion, keyboard, sizes, axe
CK_SHOTS=$PWD/shots npx playwright test e2e/screenshots.spec.ts --project=webkit   # 60 demo-data screenshots
CK_PERF=1 npx playwright test e2e/perf.spec.ts     # startup and frame times, effects on and off
```

Compare a change with `docs/style/BASELINE.md` and `PHASE-8-VERIFICATION.md`. Screenshots use the synthetic library only.

## Consistency lint

`node tool/consistency-lint.mjs --strict` (also `npm run lint:consistency`) fails the build on hard-coded colours outside
the token and theme files, radii that are not tokens, spacing off the grid, leftover `console.*`, TODO or placeholder
text, "undefined" or "NaN" as text, British spelling, and icon-only buttons with no label. It is blocking in CI.

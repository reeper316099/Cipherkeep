# Modern Cyber mockups (Phase 2)

**Status:** three mockups built and measured; waiting for your pick. Nothing in the app was changed.
**Date:** 2026-12-15 · **Branch:** `modern-cyber`

The mockups are standalone HTML files (fonts embedded, no network) in `scratch/cyber/`, which is gitignored, so they are not
in the repository. Open any of them in a browser; a small switcher at the bottom right flips between Home, Review and
Commands and between the three states. Screenshots (1600 × 1000) are in `scratch/cyber/shots/`. All numbers on screen are
made up. The generator is `scratch/cyber/build.py`.

| File | Name |
| --- | --- |
| `mockup-a-cinematic.html` | A. Cinematic |
| `mockup-b-calm-glass.html` | B. Calm Glass |
| `mockup-c-minimal-noir.html` | C. Minimal Noir |

## What every mockup shows

- **Three screens:** Home, Review and Commands, which are the ones used every day.
- **Three states, driven by the app's real threat level:**
  - **Sharp** (LOW): green atmosphere.
  - **Drifting** (ELEVATED): amber.
  - **Rusty** (HIGH, long idle): ice blue with a red edge.
  - The state word, ambient glow, top-bar state label, timeline and callout all change together. The wording stays
    encouraging; nothing says "danger".
- **The floating glass sidebar** you chose, with all 13 screens in their groups and counts, and a status dot and version at
  the foot. It can still collapse to icons (not drawn here).
- **Your accent** (green here) colours the main button, the selected tile and the selected segment, while the state colours
  stay fixed.
- **One consistent voice:** my own words ("Sharp.", "Drifting.", "Rusty."), what happened, what it means, one recommended
  action and a muted line saying what each button does.

## The three directions

### A. Cinematic
- **Idea:** the Home screen as a poster. A 112 px state word, a large constellation of the user's own topics behind the text,
  a strong ambient glow, floating glass pills with each domain's score, and a dial for session size.
- **State moment:** in the alert state the one stale topic is wrapped in a frosted ice capsule ("Cryptography, quiet for 9
  days") and a few satellites turn red.
- **Radii:** cards 32 px, buttons 20 px, pills fully round. A soft dark scrim sits behind the text so it stays readable over
  the art.
- **Best at:** first impression and memorability. **Cost:** the most pixels to paint, and the most to keep readable.

### B. Calm Glass
- **Idea:** everything lives in frosted cards; the constellation is a faint texture inside the Home hero card; session
  size is a segmented control; domains are a quiet chip row.
- **Radii:** cards 28 px, buttons 18 px. `backdrop-filter` blur with a solid-colour fallback (`@supports`).
- **Best at:** long reading and editing screens, and the lowest risk in the desktop webviews. **Cost:** least dramatic.

### C. Minimal Noir
- **Idea:** type and glow only. A 120 px state word, hairline borders, almost transparent surfaces, no art.
- **Radii:** cards 24 px, buttons 16 px.
- **Best at:** speed, simplicity and the lightest rendering. **Cost:** nothing "cinematic" beyond the glow, so it reads as a
  dark theme more than a new identity.

## Palette and contrast

Shared dark palette (values are a starting point; Phase 3 turns them into tokens):

| Token | Value | Use |
| --- | --- | --- |
| background | `#070A09` | page |
| card | `#111715` (A is 93% opaque, B 66%, C 3% white) | surfaces |
| text / text-2 / muted | `#F2F5F4` / `#D3DAD7` / `#A7B1AD` | three text levels |
| ok / amber / ice / danger | `#34E0A1` / `#F2B33D` / `#8ED2FF` / `#FF5A4D` | states |
| accent (yours) / on-accent | `#4ADE80` / `#04110E` | buttons, selection |

**How I measured.** For every text element on all 21 screens per mockup (about 520 texts each), I rendered the page with all
text made transparent, took the brightest-2% background pixel directly behind each element, and compared it with that
element's real colour. That is a worst case, and it includes the glow, the art, the scrim and the glass. Needed ratios:
4.5 : 1, or 3 : 1 for text of 24 px or more (or 19 px and bold).

| Mockup | Texts checked | Below the needed ratio | Lowest result |
| --- | --- | --- | --- |
| A. Cinematic | 521 | 0 | 4.1 : 1, bold "9 days" (large text, needs 3) in the alert state |
| B. Calm Glass | 533 | 0 | 4.8 : 1, "Overdue by 9 days." |
| C. Minimal Noir | 533 | 0 | 5.8 : 1, "Overdue by 9 days." |

Token pairs, worst case (full-strength glow behind a card): text 11–16 : 1, text-2 9–13 : 1, muted 5.6–8 : 1, ok 7–10 : 1, ice
7.5–11 : 1, accent 7–10 : 1, dark label on the accent button 11–12 : 1.

Two things to fix in Phase 3:
- **Red as small text fails.** `#FF5A4D` is 4.0–4.5 : 1 on the worst backgrounds. It passes only because I use it for large
  text and dots. I would add a lighter `danger-text` (about `#FF7A6E`, 5.1 : 1) for small text.
- **Green accent and green "Sharp" are nearly the same colour** (`#4ADE80` and `#34E0A1`). With a green accent, "good" and
  "primary action" look alike. That is acceptable ("green is good"), but with a rose or violet accent they separate, and the
  gallery in Phase 4 must show every accent.

## Type

All three use **Inter Variable** (already bundled, SIL Open Font License) with **JetBrains Mono** only in code blocks. No new
font. Sizes: state word 112 / 68 / 120 px, sentence 21–26 px, card titles 15 px muted, body 15 px, captions 13 px.

## What is borrowed as principle, and what is invented

| Borrowed as a principle (not as artwork or words) | Invented for Cipherkeep |
| --- | --- |
| A one-word state headline with a full stop and a sentence with coloured numbers | The words Sharp, Drifting, Rusty, and the learning-based meaning |
| A state-coloured atmosphere | The three-state mapping from the app's real threat level |
| Dark glass cards with big radii | The floating labelled sidebar with 13 screens |
| A callout, then one recommended action and a muted helper line | The constellation of linked topics, built from orbits and orbs (no diamonds, no web mesh, no cube) |
| A timeline with a frosted "now" segment | A 7-day activity timeline with real gaps drawn as dashes |
| A selected tile that glows | "Review from" tiles and the "Up next" list from the recommendation engine |
| A tactile control for one setting | A frosted capsule around the one stale topic, instead of an object in a block of ice |

## Similarity check against ABA (honest)

Compared side by side with the three reference screenshots:
- **Nothing copied:** no logo or gem, no hero art, no icons, no wording, no colour value taken as a design token. The icons
  are hand-drawn for this file. The art is drawn from scratch.
- **Close in structure, by design (principles you asked for):** a large state word with a full stop, a bento column on the
  right, a floating rounded sidebar, a timeline ending in a frosted segment, a glowing selected tile, glass pills with status
  dots over a network of nodes.
- **Closest points, and what I would do about them:**
  1. **The dial in A** (ticks, a glowing arc, a knob) is the nearest thing to ABA's "Protection level" dial. It is also a
     poor fit: session size has four fixed values, which a segmented control (B and C) shows more honestly and accessibly.
     **Recommendation: drop the dial.**
  2. **Glass pills floating over a node network** in A. The art is different, but the arrangement is similar. In the product
     I would keep pills only where they carry real data (domain scores) and arrange them in a row, not scattered.
  3. **The tile group** with a bright gradient selected tile. It is a standard pattern and the content differs, but I would
     add a small icon per tile so it reads as Cipherkeep's own.
- **Verdict:** none of the three is a clone; A with the dial and scattered pills is the closest, and the two changes above
  remove most of the resemblance.

## Things in the mockups that do not exist in the app yet (to confirm)

- "Add a note", "Open questions" and "See what is due" are shortcuts to screens that exist. The Home "Recommended" label is
  new copy only.
- The 7-day timeline needs per-day events. `overview.recent` has real events with times; per-day card counts such as
  "14 cards" would come from the review log and are **unverified** (Phase 5 would check, and drop the counts if the data
  is not there).
- The status word and ambient colour depend only on the existing threat level, so no new data is needed.

## Recommendation

**Use A's Home with B's everywhere else, and a segmented control instead of the dial.**
- Home is the one screen where a poster pays off, and it carries the state; the other 12 screens are for reading, editing
  and studying, where B's frosted cards are easier on the eyes and safer in WebKitGTK and WebView2.
- C is the fallback if the art costs too much on slow machines: it is the same structure with the art removed, so it can
  be a "Reduce effects" setting rather than a separate design.
- This keeps your chosen intensity (full Modern Cyber) without making every screen busy. Phase 8 measures the paint cost of
  the art; if it is high, Home falls back to C.

## Open question

Hero art: do you want to supply rendered art for the Home slot, or have me build it in SVG as in these mockups? The layout
takes either (a single swappable Home hero slot per state).

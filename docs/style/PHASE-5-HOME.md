# Modern Cyber phase 5: shell and Home

**Status:** done, waiting for "go" to start Phase 6 (remaining screens). The shell (floating glass sidebar and top bar) came with Phase 4; this phase rebuilds Home and adds the Reduce effects switch.

## What Home shows now (every value comes from the overview)
- **State word** (Sharp, Drifting, Rusty), from the real threat level through `lib/mood.ts`: LOW calm, MODERATE and ELEVATED attention, HIGH alert. An empty library keeps the "Welcome to Cipherkeep" heading (neutral).
- **Sentence:** "47 cards due, 18 of them overdue. Last practised 9 days ago." Numbers are the real due count, overdue count and days since activity; "Nothing practised yet." when there is no activity.
- **Callout** (attention and alert only; calm has none): overdue count or days since practising, then "Short, regular sessions beat long gaps." / "One short session today starts to turn it around."
- **Actions:** Start review (main), Add a note, Open questions. With nothing due and nothing new, Add a note becomes the main button, as before. A muted line says what the main button does.
- **Constellation art** (`Constellation.tsx`, original SVG): one orb per skill-map domain on three slow orbits, sized by score, coloured by the mood. It is drawn from data, so an empty library shows only orbits. Hidden by Reduce effects; decorative (hidden from screen readers).
- **Domain pills:** the five strongest domains with their score; the dot colour is the score band (60 or more ok, 25 to 59 attention, below 25 alert) and the number is always shown.
- **Right column:** cards due (and new), New cards today (links to Settings), Next up (moved here from the lower panel; same recommendations and reasons), Retention (hidden when there is no data).
- **Your last 7 days:** the six days before today plus a frosted Today segment, from the real activity heatmap. Per-day card counts are not recorded anywhere in the data, so the timeline shows action counts ("5 actions") and the first real event of the day, and never claims cards. A day with no activity is a dashed "Quiet" marker.
- **Not built, because the data or setting does not exist as shown in the mockup:** the dial and "Session size" control, and the "Review from" tiles on Home (those belong to the Review screen). Below the new top section, Home keeps the KPI cards, skill map, domain bars, activity, time and labs charts unchanged.

The threat pill now uses the same colours as the rest of the state (it showed ELEVATED and HIGH in red before).

## Reduce effects
Settings, Appearance: a switch that turns off the glow, the art and the blur at once. It is stored on this computer (`ck.effects`), applies immediately, and survives a restart. Also automatic for `prefers-reduced-transparency`; the orbits stop moving for `prefers-reduced-motion`.

## Results (real numbers)
| Check | Result |
| --- | --- |
| typecheck | 0 errors |
| vitest | 185 pass (one Home test updated on purpose: Add a note and Open questions now always appear as shortcuts) |
| eslint | 0 errors, 2 old warnings |
| consistency lint (strict) | 0 warnings |
| contrast report | all pairs pass |
| **Home contrast test (new, `e2e/home-contrast.spec.ts`)** | every text element on Home, 3 states × 2 themes, text over the art and glow included: all at or above 4.5:1 (3:1 for large text). Proved able to fail: a deliberately dull helper colour failed at 2.2:1 |
| **Reduce effects test (new, `e2e/effects.spec.ts`)** | applies at once, survives a reload, turns off again |
| Playwright | WebKit and Chromium: 26 passed, 2 skipped (axe included) |
| CSS / main JS | 79.1 kB CSS (15.6 gzip), main JS 1,260.8 kB (370.2 gzip); Phase 4 was 75.6 kB and 1,254.2 kB |

The contrast test uses invented overview data (route in the spec) so the three states can be checked without touching a real library; it covers Home only. Other screens come in Phase 6.

## Seen by eye (WebKit, 1600 × 1000)
Home in calm, attention and alert, dark and light. The mock-data demo showed three things that were fixed: the overview was cached so the first run showed the empty state; the threat pill colours; and orbs crossing the sentence (the art now fades in from 38% of the width). **Unverified:** the contained mood on the lock screen (set in code, not yet viewed), a narrow window, the collapsed icon sidebar, and frame rate (no profiler run yet; the only animation is a slow transform rotation).

## Open choices for Phase 6 / 8
- With a green accent, the primary button and the "ok" green are close in hue (noted in Phase 2). Seen in the gallery, acceptable.

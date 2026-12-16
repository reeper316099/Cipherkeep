# Phase 8: verification (run on 2026-12-15, macOS, branch `modern-cyber`)

Everything below was run today. "Not verified" means I did not see it.

## 1. Checks against the baseline (`BASELINE.md`)

| Check | Baseline (main) | Now |
| --- | --- | --- |
| typecheck | 0 errors | 0 errors |
| Vitest | 181 pass | 185 pass |
| ESLint (app, e2e, packages) | 0 errors, 2 old warnings | 0 errors, 2 old warnings |
| consistency lint, strict | 0 warnings | 0 warnings |
| contrast report (all accent presets) | all pass | all pass (state pairs included) |
| `go test ./...` | pass | 17 packages ok |
| Playwright WebKit + Chromium | 11 + 11 passed | 48 passed, 4 skipped (the screenshot and perf jobs, which run on request) |
| axe scan, every page, both themes | clean | clean (part of the run) |

## 2. Contrast, every screen, every mood

`e2e/screens-contrast.spec.ts`: 16 screens (13 top-level plus a command, concept and note detail) x dark and light x the calm (green), attention (amber) and alert (ice) glow. Each visible text is compared with the brightest 2% of the pixels really painted behind it (art, glow, glass, gradients included). Result in WebKit: **5,954 texts, 0 below 4.5:1 (3:1 for large text)**.
`e2e/home-contrast.spec.ts` (Home, three states, both themes) and `e2e/vault-contrast.spec.ts` (the lock screen, which really sets the "contained" state) also pass.
Exempt under WCAG 1.4.3: decorative `aria-hidden` text and disabled controls.

## 3. Keyboard, zoom, sizes

- **Keyboard only** (`e2e/verify.spec.ts`): the skip link is the first stop; 40 Tab presses reach more than 20 controls and every focused control shows an outline or ring and is on screen; the palette (Cmd/Ctrl+K), help (`?`) and the Commands list (arrows, `C` copies) work from the keyboard. WebKit needs Alt+Tab to reach links (Safari's default); the test uses it there. Passes in both browsers.
- **Reduced motion:** `e2e/motion.spec.ts` checks the crossfade is instant and the second glow layer is hidden; `home-contrast` and `screens-contrast` run with reduced motion on. **Reduce effects** has its own test (`e2e/effects.spec.ts`).
- **200% text:** the UI sizes text in px tokens, so there is no text-only scaling; the desktop View menu zoom scales everything. I tested the equivalent of 200% zoom on a 1440x900 window (720x450 CSS px at 2x), the smallest window (760x520), a large 2560x1440 window and a 2x HiDPI window. Eight screens, both themes: **no sideways overflow in any of them.**
- Not done by eye: I looked at screenshots at normal sizes only, not at 200%.

## 4. Parity map

Closed today with real tests: exports (real files downloaded and opened), error screen, error toast, inline export error. Still open and honest: the desktop menu and the remembered window size / single instance need a hand check on a packaged build (the map says so). So the map is **not** 100% ticked.

## 5. Performance (measured, same method as the baseline)

| Measure | Baseline | Now |
| --- | --- | --- |
| Stylesheet | 64.97 kB (13.17 gzip) | 81.10 kB (15.96 gzip), +16.1 kB |
| Main script chunk | 1,253.50 kB (367.89 gzip) | 1,261.86 kB (370.64 gzip), +8.4 kB |
| Other app chunk | 390.60 kB | 390.60 kB |
| First contentful paint, Home (median of 7 loads) | WebKit 92 ms, Chromium 128 ms | WebKit 102 ms, Chromium 92 ms |

WebKit FCP moved between 59 and 105 ms across my runs, so a difference of about 10 ms against the baseline is inside the noise; I cannot claim a change either way.

**Cost of glow, art and blur (Chromium, 1600x1000, frame gaps while Home scrolls, `e2e/perf.spec.ts`):**

| | p95 frame gap |
| --- | --- |
| Effects on, first build of Phase 5-7 | 33.4 ms (about 30 fps) |
| Effects off | 16.7 ms |
| Effects on, after the fix below | 16.7 ms |

This was a real FAIL: the slowly spinning SVG orbits repainted every frame, and next to the blurred glass cards that halved the frame rate. Removing any one of the three (art, blur or the animation) fixed it, so I removed the spin: the art is now still, with a very slow opacity "breath" on the whole element, which the compositor handles. During the 600 ms state-change crossfade Chromium shows 1-3 frames at 33 ms (median 16.7 ms); WebKit shows a worst gap of 57-70 ms once. Both are short, once, and under reduced motion absent.
WebKit scrolling numbers (p95 about 35 ms) are the same with effects on and off, so they come from the headless harness, not the effects. I have **not** profiled the packaged app's WKWebView on a real display; that needs a person with the app and a frame-rate overlay.

## 6. Platform notes

Tested: macOS, Playwright's WebKit build (the macOS app's engine) and Chromium, both headless. Fallbacks that exist in CSS: solid surfaces when `backdrop-filter` is missing (`@supports`), `prefers-reduced-transparency`, `prefers-reduced-motion`, forced-colors rules, and the explicit Reduce effects switch. Not tested: the packaged app's WKWebView, Windows WebView2, Linux WebKitGTK, and the forced-colors rules by eye.

## 7. Similarity re-check against ABA

- No ABA words anywhere in code (searched for its state words and button labels: none).
- No ABA files in the repo: its public repo clone lives in `reference/`, which is git-excluded, and no image, icon or font changed since `main` other than the four README screenshots of this app.
- Logo (shield tile), wordmark, constellation art (built from your own domains), icons (the existing set), colours (own palette, accent picker) and copy are our own. Shared ideas only: a dark glass look, a state word, floating navigation.

## 8. Final review checklist (section 7 of the brief)

| Item | Result |
| --- | --- |
| First impression: dark, cinematic, calm, readable | PASS (my judgement from screenshots; yours is the one that counts) |
| Main screens lead with a real-state headline and sentence | PASS for Home. The other screens lead with their own title by your decision ("A's Home, B elsewhere") |
| Glow, hero art and top bar match the true state | **FAIL found, fixed:** the top bar did not name the state. It now shows a chip (dot plus word) from the same source; a test checks the word for all three states |
| Radii, spacing, shadows, icons consistent | PASS (consistency lint strict) |
| Mono only in code, one sans family | PASS (lint) |
| Decisions explained plainly, one Recommended option | PARTIAL: the Home actions and the helper line do this; most settings still lack a Recommended marker |
| Text over art and glow passes contrast, every pair, every state | PASS (section 2) |
| Hover, pressed, focus-visible, disabled on every control | PASS for focus-visible and disabled (tests); hover and pressed not tested automatically |
| Loading, empty, error, long-content states in one voice | PARTIAL: empty and error states reworded and tested; long-content states not checked |
| Every effect has a fallback and an off switch; no frame drops; reduced motion | PASS after the spin fix, with the short crossfade drops noted above |
| Parity map 100% | **FAIL (open):** two rows need a packaged build |
| Nothing copied from ABA; no personal data in screenshots | PASS (section 7; screenshots use the synthetic library) |

## 9. Open items

1. "Next up" cards still say "Practise"/"practised" (Go and shared TypeScript text, parity fixtures). Needs a fixture re-record.
2. Hand-check the desktop menu and window memory on a packaged build.
3. Look at the packaged app with a frame-rate overlay.
4. Most settings lack a "Recommended" marker.

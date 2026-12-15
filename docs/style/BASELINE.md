# Baseline before the Modern Cyber restyle (Phase 1)

**Date:** 2026-12-15 · **Code:** `main` at `d58c25e` (Release 1.7.0) plus the two new safety-net tests below.
**Machine:** macOS, local run. Every result here was run today; none is copied from an older note.

## Checks (all green)

| Check | Result |
| --- | --- |
| `npm run typecheck` | 0 errors |
| `npx vitest run` | 181 tests pass (172 before, plus 9 new Home state tests) |
| `npx eslint .` | 0 errors, 2 old warnings (unchanged since 1.6.0) |
| `node tool/consistency-lint.mjs --strict` | 0 warnings |
| `node tool/contrast-report.mjs` | all pairs pass, every accent preset |
| `go test ./...` | pass, 17 packages with tests |
| Playwright, WebKit (the macOS app's engine) | 11 passed, 1 skipped (the screenshot job, only runs on request) |
| Playwright, Chromium | 11 passed, 1 skipped (same) |
| axe accessibility scan, every page, dark and light | clean (part of the Playwright run) |

## Size and speed

| Measure | Value |
| --- | --- |
| Main script chunk | 1,253.50 kB (367.89 kB gzip), mostly the Markdown editors |
| Block editor chunk | 680.89 kB (224.15 kB gzip) |
| Source editor chunk | 339.41 kB (120.64 kB gzip) |
| Other app chunk | 390.60 kB (127.19 kB gzip) |
| Stylesheet | 64.97 kB (13.17 kB gzip), plus 32.53 kB for the editor |
| First contentful paint, Home | WebKit 92 ms, Chromium 128 ms |
| DOMContentLoaded / load | 56 ms / 64 ms in WebKit, 56 ms / 56 ms in Chromium |

How the speed numbers were taken: median of 7 fresh page loads against the synthetic parity library
(`fixtures/compat/parity/library`), on loopback with the Go server warm, waiting for Home's hero to exist. This is the web
UI only, not the packaged desktop app's cold start, so it is a floor, not a user-facing startup time. Re-measure with
the same method after the restyle. The cost of glows, hero art and state changes is not covered yet (nothing exists to
measure) and is a Phase 8 item.

## Before-screenshots

60 images (every screen and the main dialogs, dark and light, demo data only) in `scratch/cyber/before/webkit/`.
`scratch/` is gitignored and never committed. They come from the existing `e2e/screenshots.spec.ts`:

```bash
CK_SHOTS=$PWD/scratch/cyber/before npx playwright test e2e/screenshots.spec.ts --project=webkit
```

Gap: Home is captured in one state only. The app's alert and attention states depend on how many days you have been idle,
so they cannot be shown without shifting dates in the demo library. The Phase 2 mockups use made-up numbers for those states.

## Safety-net tests added in this phase (today's behaviour only)

| Test | What it protects |
| --- | --- |
| `apps/web/test/home-states.test.tsx` (9 tests) | Home shows each threat level (LOW, MODERATE, ELEVATED, HIGH) with its reason, the due count and "Start review", the "Add a note" action when nothing is due, the streak text, the empty-library welcome, and the load-failure message |
| `e2e/settings.spec.ts` | A preset accent, a custom accent, blur for screen sharing and the new-cards limit survive closing and reopening the app. It was checked to fail when a persisted value is wrong |

Not added (you chose to skip them): export-file checks and the error-screen test. They remain open rows in
`docs/redesign/PARITY.md`.

## Known limits of this net

- It checks behaviour and words, not looks. A restyle can pass every test and still look wrong, which is what the
  screenshots and the Phase 8 review are for.
- The desktop menu, the remembered window size and the packaged app are not testable in CI.

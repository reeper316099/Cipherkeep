# Redesign baseline

Measured before any redesign work, on `main` at 48e1744 (release v1.3.0). Compare every phase against this.

| What | Baseline |
| --- | --- |
| CI | Green on macOS, Windows and Linux: lint, typecheck, unit tests, Go tests (`-race`), e2e (WebKit and Chromium), axe on 13 pages in dark and light |
| Built UI | about 2.9 MB (Screenshots workflow figure; includes the dev gallery chunk) |
| Packaged app (macOS) | 33 MB binary |
| Startup | Packaged 1.3.0 smoke test: first-screen data in 1587 ms (this Mac, `scripts/smoke-app.mjs`) |
| Style code | 1,827 lines of CSS (tokens 122, base 120, components 1,585); 8,119 lines of TSX; 228 inline `style={{…}}` blocks |
| Tests | about 55 unit tests in 11 files (counted by pattern); e2e specs: app, vault, a11y, screenshots, parity (added with this baseline); the Go suite |

JavaScript checks (typecheck, lint, unit, e2e) only run in CI; the Go tests also run on the Mac. Screenshots come from the
`Screenshots` workflow with invented demo data. The feature list this has to preserve is in `PARITY.md`.

## After the redesign (CI build of e692042, macOS universal, ad-hoc signed, run from a scratch folder)

| | Before | After |
| --- | --- | --- |
| macOS app size | 33 MB | 33 MB |
| Time to first screen data (`scripts/smoke-app.mjs`) | 1587 ms | 1238 ms (one run; machine load varies) |
| Smoke test (start, data, live update) | pass | pass |

Not measured here: built UI size, 200% text zoom, a keyboard-only pass, the desktop menu by hand.

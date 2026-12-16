# Phase 9: docs and wrap-up

Written: `docs/DESIGN.md` (rewritten for Modern Cyber: principles, tokens, state system, components, hero art guide, effects, voice, how to add a screen, do and don't, how to check a change), `THIRD-PARTY-LICENSES.md` (no third-party files added by the restyle), `CHANGELOG.md` (Unreleased entry: what is new, what changed, what stayed the same, known gaps). README screenshots were refreshed in Phases 7 and 8.

## What I'd do next, ranked by impact against effort

| # | Item | Impact | Effort |
| - | --- | --- | --- |
| 1 | Hand-check the packaged app: desktop menu, window memory, and frame rate of glow and blur with an overlay on a real display (closes the two open parity rows and the one unprofiled risk) | High | Low (an hour, needs a release build) |
| 2 | Reword the study text in Go and `packages/shared` ("practise" to "practice") and re-record the parity fixtures | Medium | Low-medium |
| 3 | Add a "Recommended" marker and a muted helper line to the main Settings choices (the voice guide asks for it) | Medium | Low |
| 4 | Check long-content states (very long titles, 10,000 notes) in the new list card and the top bar | Medium | Medium |
| 5 | Windows and Linux visual pass (WebView2, WebKitGTK): glass fallbacks and forced-colors rules by eye | Medium | Medium (needs those machines) |
| 6 | A short GIF or video of the state change and the timeline intro for the README | Low | Low |
| 7 | Real rendered 3D hero art, pre-rendered to WebP, as an optional skin | Low-medium | High |
| 8 | A "held for" timer chip, only if the study engine ever records a real duration | Low | Depends on data |

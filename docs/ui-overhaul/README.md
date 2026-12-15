# UI overhaul

A phase-by-phase record of the Cipherkeep UI overhaul. Each phase file says what was done, why, and how to check it.

| Phase | File | Summary |
| ----- | ---- | ------- |
| 1 | [phase-1-audit.md](phase-1-audit.md) | Stack, every screen and flow, ranked UI problems, must-keep features, proposed direction. |
| 2 | [phase-2-safety-setup.md](phase-2-safety-setup.md) | `ui-redesign` branch from `main` at `575f03e`; how to revert. |
| 3 | [phase-3-design-system.md](phase-3-design-system.md) | Full token set (colour, type, spacing, radii, depth, motion), accent contrast fix, system theme on first load. |
| 4 | [phase-4-component-library.md](phase-4-component-library.md) | Every component restyled with variants and states, SVG icons replace emoji, tooltips, toasts, switches, mobile drawer, live gallery. |
| 5 | [phase-5-screen-redesigns.md](phase-5-screen-redesigns.md) | Every screen: shared headers, breadcrumb, new Home hero and charts, responsive fixes, inline validation, Undo, `[` shortcut. |
| 6 | [phase-6-quality-check.md](phase-6-quality-check.md) | Every check passes (types, 172 unit tests, lint, contrast, Go, e2e in WebKit and Chromium, axe); 3 visual bugs fixed. |
| 7 | [phase-7-final-summary.md](phase-7-final-summary.md) | Release-note summary: what changed, design system, components, no new dependencies, how to run and revert, next steps. |

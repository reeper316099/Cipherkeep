# Changelog

## 1.2.0 - 2026-12-11

### Changed: a new look ("Terminal Calm")

- New design system: a cooler slate palette in dark and light, square-ish corners, a type scale, layer and motion
  tokens. Every text colour is at least 4.5:1 against its background. See `docs/DESIGN.md`.
- Amber is the default accent for new libraries. Existing libraries keep the colour they chose.
- Home has a plain title with the status line as a small label, and the header lays out in a row (it was stacked).
- Emoji and symbol characters are replaced by the icon set. Loading screens show placeholder rows instead of "Loading…".
- Quiet motion that respects the reduced-motion setting, which now also stops endless loops.
- Links inside sentences are underlined; the learning-log calendar dims days outside the month with colour, not opacity.
- The command list lines its syntax column up across rows.

### Added

- Screenshot run (`Screenshots` workflow) for reviewing visual changes with invented demo data.
- A development-only component gallery at `#/gallery`.
- `THIRD-PARTY-LICENSES.md` for the bundled fonts.

No data format, API or behaviour changed.

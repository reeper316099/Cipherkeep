# Phase 2: Safety setup

**Status:** Complete
**Date:** 2026-12-15
**Branch:** ui-redesign

## Goal

Put all overhaul work on its own branch so `main` (released as 1.6.0) stays untouched until you decide to merge.

## What I Did

- Confirmed the working tree on `main` was clean apart from the new `docs/ui-overhaul/` folder.
- Created the branch: `git switch -c ui-redesign` from `main` at commit `575f03e` ("Release 1.6.0", tag `v1.6.0`).
- Committed the Phase 1 docs to it as `39576e3` ("UI overhaul phase 1: audit"), signed like every commit in this repo.
- Wrote this file and updated `README.md`.

## Files Created

- `docs/ui-overhaul/phase-2-safety-setup.md`: this file.

## Files Modified

- `docs/ui-overhaul/README.md`: added the Phase 2 row.

## Key Decisions and Reasoning

- **A branch, not a backup folder.** The project is a git repo, so a branch is the cheaper and safer copy. `main` and the
  `v1.6.0` tag both point at the untouched original.
- **Branch stays local for now.** Pushing it would start CI on every push but changes nothing on `main`. I will push it
  when there is app code to test in CI (Phase 5/6), so the Windows and Linux builds are checked too.
- **No new dependencies.** Inter Variable and JetBrains Mono Variable are already bundled (`@fontsource-variable/*`), and
  `apps/web/src/components/Icons.tsx` already holds an inline SVG icon set. Adding Lucide or another font would only add
  weight. If that changes, I will ask before installing anything.
- **Nothing removed.** No route, data logic, Go code or API changes are planned. The overhaul is limited to `apps/web/src` (styles, components, feature screens) plus tests that assert on
  visible text.

## Problems Hit and How They Were Solved

None.

## How to Verify This Phase

```bash
git branch --show-current
```

Expect `ui-redesign`.

```bash
git log --oneline main..ui-redesign
```

Lists only the overhaul commits.

## How to revert

Go back to the original at any time (your branch stays intact):

```bash
git switch main
```

Throw the overhaul away completely (destructive; deletes the branch):

```bash
git switch main && git branch -D ui-redesign
```

## What Comes Next

Phase 3 rebuilds the design system in `apps/web/src/styles/tokens.css`: palette, type scale, spacing, radii, shadows and
motion tokens for dark and light, documented with a full token table.

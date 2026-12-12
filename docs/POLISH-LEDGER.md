# Polish ledger

Every change in the Pro Polish pass traces to a row here. Evidence is a file and line or a screenshot from the
Screenshots workflow (demo data only). Severity: S1 blocks trust, S2 noticeable, S3 nit.
Status: open, fixed, needs-approval, won't-fix.

Copy style chosen: **sentence case** everywhere ("Import and export", "Choose file"), American spelling, "…" for
ellipses, one word per concept (Delete = gone for good, Archive = recoverable).

## Findings

| ID | Screen | Axis | Finding | Evidence | Sev | Fix | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P-01 | Whole app | Reliability | No error boundary: a render error leaves a blank screen. | no `ErrorBoundary` in `apps/web/src` | S1 | Friendly error screen with "Copy details" (local only) | fixed (phase 6) |
| P-02 | Not found | Microcopy, states | Unknown routes say "Not built yet. This screen arrives in —." | `features/Home.tsx:55`, `App.tsx:70` | S1 | A true "Page not found" screen with a way home | fixed (phase 4) |
| P-03 | Editors | Forgiveness | Delete is a two-click confirm that names no item and no consequence. | `LabsPage.tsx:596`, `CommandEditor.tsx:77`, 4 more | S1 | Dialog naming the item and what is lost; button repeats the verb | fixed (phase 6) |
| P-04 | Windows, Linux | Chrome | No About window (macOS only). | `go/app/main.go:125` | S2 | About dialog: name, version, license, third-party licenses | fixed (phase 6) |
| P-05 | Unlock | Microcopy | A raw `err.message` is shown to the user. | `features/vault/VaultGate.tsx:61` | S2 | Plain-language message per cause | partly fixed (phase 5: generic fallbacks) |
| P-06 | Home | Hierarchy | With nothing due, the primary button is still "Start review". | screenshot 11-home-dark | S2 | Quiet the button and offer the next real action when 0 are due | fixed (phase 6) |
| P-07 | Home | States | Skill map and 13 domain bars show no empty state on a fresh library. | screenshot 11-home-dark | S2 | Empty state that says what fills them | fixed (phase 4) |
| P-08 | Import | Microcopy | Report warnings read like internals ("Is: unresolved labs relation", "computed natively"). | screenshot 09-import-report-dark | S2 | Rewrite in plain words | open |
| P-09 | Import | Consistency | Native "Choose File" control is unstyled; ellipses mix "..." and "…". | screenshot 09-import-report-dark | S2 | Styled file button, one ellipsis style | fixed (phase 3, file button) |
| P-10 | Settings | Consistency | Lowercase options ("dark", "comfortable") next to Title Case labels; narrow column. | screenshot 33-settings-dark | S3 | Sentence case options; align the layout | open |
| P-11 | Nav, pages | Consistency | "Import / Export" vs "Import & export"; "Knowledge Graph" vs "Graph". | `Shell.tsx`, `go/app/app.go:256` | S3 | One name per screen in nav, title and menu | fixed (phase 2) |
| P-12 | Whole app | Consistency | British "favourite" mixed with American spelling. | `CommandDetail.tsx:126` and others | S3 | American spelling throughout | fixed (phase 2) |
| P-13 | Packaging | Project finish | `productVersion` is "0.1.0" in the repo (the build script overrides it). | `go/app/wails.json` | S3 | Keep it in step with the release | open |
| P-14 | Menu | Chrome | No zoom shortcuts, no Help link for licenses or issues. | `go/app/app.go:262-293` | S2 | Zoom in/out/reset, Help items | fixed (phase 6) |
| P-15 | Whole app | States | Long titles, very small window and 200% text are untested; charts have no loading or error state. | none yet | S2 | Test and fix in Phase 7 | open |

## Rubric scores (0 to 3), before

| Screen | Consistency | Hierarchy | States | Microcopy | Forgiveness | Chrome | Data | First run |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shell and nav | 3 | 3 | 2 | 2 | n/a | 1 | n/a | n/a |
| Home | 2 | 2 | 1 | 2 | n/a | n/a | 2 | 1 |
| Lists | 3 | 3 | 2 | 2 | n/a | n/a | 2 | 2 |
| Detail and editors | 2 | 2 | 2 | 1 | 1 | n/a | 2 | n/a |
| Import and export | 2 | 2 | 2 | 2 | 2 | n/a | 2 | 1 |
| Settings | 2 | 2 | 2 | 2 | 2 | n/a | n/a | n/a |
| Review session | 2 | 3 | 2 | 2 | 2 | n/a | 2 | n/a |
| Not found | 1 | 1 | 1 | 1 | n/a | n/a | n/a | n/a |

## Approved but not built

- **Undo for delete (approval item 6):** not built. A true undo needs a restore path in the Go store (a trash folder, or
  soft delete with the original id), because re-creating an item makes a new id and loses the links to it. That is a data
  model change, so it needs its own plan. Until then, delete asks first in a dialog that names the item and says it cannot
  be undone.

## Status at the end of the pass

- Fixed: P-01, P-02, P-03, P-04, P-06, P-07, P-08, P-09, P-10, P-11, P-12, P-14.
- Open: P-05 (raw `err.message` still shown on unlock and in Security; some come from Go), P-13 (`wails.json` still says
  0.1.0; the build script overrides it), P-15 (long titles, very small window and 200% text were not tested by hand; the
  screenshot run shows small and large windows render without breakage on Home and Commands).
- Not built: undo for delete.
- Rubric re-scoring was not done by hand; the scores above are the "before" scores. The fixes above are what changed.

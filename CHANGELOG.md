# Changelog

## 1.9.0 - 2026-12-30

- **Lab timeline.** Each lab can now hold a step-by-step story: pick a stage (recon, foothold, privilege escalation,
  solve, cleanup), note what happened and how long it took, reorder or remove steps, and write what you would do
  differently. One button adds the timeline to the writeup as Markdown. Labs without steps are untouched on disk.
- **Command drill.** Review has a new Command drill card: practice the commands of one category (or all) right now, even
  when nothing is due. You type each command from its description. A drill never changes your schedule, mastery or
  review counts.
- The lab CSV export and template gained two columns, `steps` and `retro`.

## 1.8.0 - 2026-12-15: Modern Cyber

A new look for the whole app. No behavior or data changed.

### What's new

- **Home leads with how you are doing.** One big word (Sharp, Drifting or Rusty) with a plain sentence under it, a glow
  behind the page and a constellation of your skill domains, all drawn from your real practice. With nothing to judge it
  says Ready, and a locked library says Locked.
- **The top bar names the state** with a small chip, and the last seven days appear as a timeline on Home.
- **Reduce effects** (Settings, Appearance) turns off the glow, the background art and the glass blur.
- **A short crossfade when the state changes**, and a timeline that lights up once per session. Both respect your
  system's reduced-motion setting.
- **Clearer words.** Empty screens, the "page not found" screen and the Home helper lines were rewritten to say what to do
  next, and "practised" became "practiced" on Home.

### What changed

- A floating glass sidebar and a pill-shaped top bar (all 13 screens stay), rounded glass cards, bigger radii, and a new
  dark palette. Light and Dark themes and the accent picker stay; the state colours are fixed so a warning never looks like
  a theme choice.
- Two-pane screens (Commands, Concepts, Notes, and the rest) show the list as a rounded card beside the detail.
- Buttons, chips, segmented controls, tiles and callouts were rebuilt as one component set (`docs/DESIGN.md`).

### What stayed the same

- Every feature, setting, shortcut, file format and number. Your library is untouched.
- No new fonts, icons or libraries; no network use; no telemetry.
- Still readable: 5,954 texts on 16 screens, in both themes and all three moods, pass the contrast ratio in the test suite.

### Known gaps

- "Next up" cards on Home still say "Practise" (the text comes from the study engine and is recorded in test fixtures).
- Frame rate was measured in headless browsers only; the packaged app's web view has not been profiled.
- The desktop menu and window-size memory were not re-checked on a packaged build.

## 1.7.0 - 2026-12-15

- **A complete UI overhaul.** Every screen now shares one design system: a type scale, spacing grid, corner radii,
  shadows and motion tokens. Pages have matching headers with a one-line description, and the top bar shows a
  breadcrumb such as Library / Concepts.
- **A new Home.** A greeting, today's due count beside Start review, stat tiles with icons and progress bars, gradient
  charts, and icons on recent activity.
- **Icons instead of emoji** throughout the interface (your own notes are untouched), tooltips on icon buttons, toasts
  with a close button, on/off switches, and search boxes with icons.
- **Works at every size.** Phones get a slide-in menu, tablets an icon strip, and the Labs board, toolbars and Home wrap
  instead of overflowing.
- **Small touches.** The project repository link is checked as you type, marking a question answered can be undone,
  `[` collapses the sidebar, the shortcuts list is grouped, and empty screens say what to do next.
- **Accessibility.** Every accent colour now meets contrast guidelines (the Rose and Violet button labels did not).
- **Fixed:** a flash of the wrong theme and accent at startup, the Settings columns starting at different heights, and
  the custom accent picker showing as an unstyled bar.
- New libraries now follow the system light or dark theme until you pick one.

## 1.6.0 - 2026-12-14

- **A new look.** The terminal-style "Console" theme is replaced by a calmer, professional design: one clean sans-serif
  typeface (monospace only for commands and code), layered surfaces, softer corners, and the accent kept for what is
  selected or primary. The sidebar now shows names by default, grouped into Library and Practice, with a new shield logo;
  it still collapses to icons. The top bar shows the screen name, a search box and a "due" button that opens Review.
  Home has a new header with the status line, progress bars on the stat tiles and a tidier activity list. Form labels are
  sentence case, Settings uses two columns, and lists, boards, dialogs, tables and the editor were all restyled.
- **Fixed:** sidebar counts included archived items (Labs showed 7 when the list had 6).
- **Fixed:** some characters of the bundled fonts never loaded, because the build inlined small font files that the
  app's security policy refuses.
- **Fixed:** Markdown tables drew their border wider than the table.

- **Source for concepts.** Each concept can name where you learned it (a book, course or video). The source shows on the
  concept, is searched along with the title, and gets its own tab above the list (like platforms in Labs), with a
  "No source" tab for the rest. A separate **Chapter / section** field is kept with the concept but only shown while
  editing, not in the list, the page or search.

## 1.5.0 - 2026-12-14

### Changed

- **Concepts are one Notes body** instead of a dozen template sections. Category, difficulty, tags, confidence and the
  linked commands and concepts stay as fields. Older concepts open as one Notes body, each old section a heading; nothing
  changes on disk until you edit and save one.
- Wide tables in the editor wrap long text onto more lines instead of stretching sideways.
- Headings written in a note no longer get the `$` prefix or the small-label style of the screen's own titles.

### Added

- **Resizable table columns:** drag the bar on a header cell's right edge. Widths are saved in the note as a
  `<!--ck-cols:...-->` comment after the table (other Markdown readers ignore it) and applied in the reader too.
- **Toggle headings and toggle lists**, like AppFlowy and Notion: type `/` and pick **Toggle heading** or **Toggle list**.
  Only those blocks get a large fold arrow; ordinary headings and bullets stay plain. Which blocks are toggles is saved in
  the note as a `<!--ck-toggles:...-->` comment at the end (other Markdown readers ignore it); whether one is folded is not.

## 1.4.0 - 2026-12-11

### Changed

- **The Console redesign** (direction C in `docs/redesign/DIRECTIONS.md`): a 56 px icon rail that opens to labels
  (remembered), a path-style top bar (`~/cipherkeep/Commands`) with a "Jump to or run…" bar, and a monospace voice for
  titles and labels. Screens are grouped in the rail: study, build, data. Every screen was restyled; behavior and data are
  unchanged.
- Tighter radii (2, 3 and 6 px), denser Commands rows, stat tiles with an accent line, a caret that blinks after the screen
  name when you arrive. Motion respects reduced motion.
- Design system: tokens for radii, shell sizes and the monospace voice; the consistency lint now also rejects literal radii and
  odd spacing; `tool/contrast-report.mjs` checks 15 text pairs in both themes (`docs/redesign/CONTRAST.md`).

### Added

- **Labs and CTFs: a tab per platform** (picoCTF, TryHackMe, and any other you log) with a sub-tab per type of challenge
  under it. They replace the Platform and Domain dropdowns and use each lab's existing Platform and Domain fields.
- A parity end-to-end spec (`e2e/parity.spec.ts`) that checks every screen and the main flows after any visual change.

## 1.3.0 - 2026-12-11

### Changed

- A Linear-style look: neutral near-black and near-white surfaces, hairline borders, six pixel controls, and the status
  line as a small pill. See `docs/DESIGN.md`.
- One name per screen across the sidebar, page titles and desktop menu ("Notes and guides", "Import and export", "Graph").
  Sentence case and American spelling throughout. Import warnings read in plain language.
- Deleting asks in a dialog that names the item and says it cannot be undone (it was a second click).
- When nothing is due, Home's main button is "Add a note" and "Start review" is quiet.

### Added

- A "Page not found" screen, an error screen for a crashed screen (with Copy details; nothing is sent anywhere), and an
  empty state for the Home skill map.
- A styled file button on Import and a busy state for buttons.
- Windows and Linux: Help → About. All platforms: View → Zoom in, Zoom out, Actual size, and Help → Report an Issue.
- `tool/consistency-lint.mjs`, blocking in CI, and `docs/POLISH-LEDGER.md`.

### Fixed

- A collection that failed to load looked like an empty library; it now shows the error screen.
- A failed save, create or delete was silent; it now shows an error toast.

### Not built

- Undo for delete. It needs a restore path in the store; see the ledger.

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

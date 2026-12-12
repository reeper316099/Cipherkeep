# Redesign directions

Three directions for the redesign, shown as standalone mockups with invented demo data (Home, Commands, a note, in dark
and light). The mockups and their 18 screenshots live in `scratch/redesign/` (gitignored, so they are not in the repo);
`scratch/redesign/build.py` regenerates them and the contrast table. Every colour pair below was computed, not eyeballed.

Fonts in the mockups fall back to system fonts; the real app bundles its own (see the licences note per direction).

## A. Graphite (grouped sidebar, command bar, inspector)

- **Idea:** the app you have, made calmer and better organised. Near-black and near-white neutrals, hairline borders, a 6 px
  control radius, amber used only for the one primary action, the current item and progress.
- **Structure:** the sidebar is grouped by task (Learn, Library, Build, Data) instead of one flat list of 13. A slim top bar
  shows a breadcrumb, the status pill and the three actions. Lists open a right-hand panel (details on Commands, an
  outline and backlinks on notes).
- **Palette:** amber `#fbbf24` on near-black `#0d0e10`; light is `#f6f6f7` with white cards. Lowest text contrast: 5.9:1 dark,
  5.7:1 light (faint text on a card). Body text 15.8:1 and 17.9:1.
- **Type:** Inter for everything, JetBrains Mono for code and numbers (both already bundled). No new fonts.
- **Signature touch:** a 2 px amber edge on the selected row, and the ⌘K search at the top of the sidebar.
- **Risk:** lowest. Closest to today, so the least rework and the least chance of breaking a screen. Least distinctive.

## B. Paper (top navigation, editorial)

- **Idea:** a calm reading and study notebook. Warm paper tones, a serif display face, soft shadows instead of borders,
  and a centred column.
- **Structure:** no sidebar. Five tabs along the top (Home, Learn, Library, Build, Data) with a sub-navigation row for the
  section you are in. Notes become wide, comfortable reading pages.
- **Palette:** warm `#15130f` dark and `#f7f3ea` light, copper-amber `#e9a23b`. Lowest text contrast 5.9:1 in both themes.
- **Type:** Source Serif 4 (headings) with Inter (body) and JetBrains Mono (code). A third family would need a licence entry
  (Source Serif is OFL) and about 100 KB.
- **Signature touch:** the large serif greeting on Home and the soft card shadows.
- **Risk:** highest. Hiding 13 destinations behind 5 tabs costs a click for everything, and the dense screens (command
  tables, Settings) fit a wide centred column poorly.

## C. Console (icon rail, dense, monospace voice)

- **Idea:** a precise tool for someone who lives in a terminal. A 56 px icon rail, a path-style top bar (`~/cipherkeep/…`),
  small uppercase mono section labels, square-ish corners and tighter rows.
- **Structure:** the rail holds the 11 content screens with Import and Settings pinned at the bottom. A command line at the top
  ("Jump to or run…") is the main way to move around. KPI tiles carry a top accent line and sparklines.
- **Palette:** mint `#34d399` on `#090b0d`; the light theme uses a deeper green `#047857` so white button text reaches 5.5:1
  (the first pass failed at 3.8:1 and was fixed). Lowest text contrast 5.9:1 dark and 5.0:1 light (accent text on the page).
- **Type:** JetBrains Mono for headings, labels, numbers and code, Inter for reading. No new fonts.
- **Signature touch:** the path bar and the accent line on every stat.
- **Risk:** medium. Icon-only navigation is harder to learn and needs a label on every control. It also drops the amber default
  (accent choice stays a setting).

## Comparison

| | A. Graphite | B. Paper | C. Console |
| --- | --- | --- | --- |
| Feels like | a modern work tool | a study notebook | a terminal-native tool |
| Navigation | grouped sidebar | top tabs and sub-tabs | icon rail and a jump bar |
| Best at | everything, evenly | reading and writing notes | dense lists, fast keyboard use |
| Weakest at | being distinctive | dense data, many screens | discoverability for newcomers |
| New fonts | none | one (serif) | none |
| Keeps amber default | yes | yes (copper) | no |
| Rework and risk | lowest | highest | medium |

## Recommendation

**A, with two borrowings.** It fixes the biggest structural problem (a flat 13-item list) with the least risk to the data
screens you use daily, and it keeps your amber and the existing fonts. From C, take the dense row style as the "compact"
density option and the mono section labels. From B, take the wide, calm reading layout for the note view only.

You can also mix differently (for example C's rail on A's palette); say which and I'll do that.

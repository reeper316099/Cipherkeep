# Feature roadmap (after 1.9.0)

Written 2027-01-01 from the code at commit `52c3d2e` (1.9.0). Nothing here is built yet.

## 1. App snapshot

```
APP SNAPSHOT
──────────────────────────────────────────
Purpose:              An offline, local-first desktop app where one person keeps cybersecurity notes and
                      actually remembers them: command library, concepts, labs, review, skill map.
Target user:          A solo learner (student, career changer, CTF player) working through labs and
                      certs who wants their notes private, on disk, and searchable. Not a team tool.
Stack:                Go + Wails v2 backend (jsonstore JSON files, Markdown notes, BM25 search, AES-256-GCM
                      optional), React 18 / Vite / Zustand / TanStack Query UI, shared TS in packages/shared.
                      Data is plain files in the OS app-data folder.
Existing features:    Commands (placeholders, copy, sensitive values never stored), Concepts (+questions),
                      Labs (status, flags off by default, timer, timeline + retro since 1.9.0), Projects,
                      Learning log, Notes (block editor + Markdown source), Snippets, wiki links, backlinks,
                      graph, Ctrl/Cmd+K palette, SM-2 review (name/task/flag/fill/teach cards), Command drill
                      (1.9.0), skill map, recommendations, streak/heatmap, mood-driven Home, Notion/CSV/
                      Markdown/JSON import with undo, Obsidian/CSV/JSON export, backups (auto + manual),
                      encryption, blur mode, themes, axe + contrast tests.
Half-built or broken: Polish ledger still has 4 open rows (P-08 import warnings read like internals, P-10
                      Settings casing, P-13 wails.json says 0.1.0, P-15 long titles / tiny window / 200%
                      text untested). Windows and Linux visuals never looked at by a person. Home timeline
                      counts actions, not cards. Repo had stray Finder copies ("X 2.ext", and broken git refs
                      "main 2") that made `git pull` fail (cleaned today). CI has no job timeouts: one macOS
                      job sat 2 hours before failing.
Technical strengths:  Go is the single source of truth with one schema (domain/collections.go) that drives
                      validation, CSV and templates; new optional fields are free. Import "plan then commit"
                      with backup and undo. A sanitize package already exists. Tests are deep: Go parity
                      fixtures, Vitest, Playwright in two engines, contrast on every screen and mood.
Technical limits:     Only commands and concepts can be review cards (srs-state.json) - notes, labs and
                      writeups can't feed Review. The study engine lives in TS and Go (parity work for any
                      scheduler change). Schema changes touch fixtures/compat and CSV columns. Wails has no
                      mobile and weak tray/global-hotkey support. Builds are unsigned.
```

## 2. Research

Thin but useful. Most search results were blog posts, forums and vendor pages, so read these as practitioner
opinion, not data. I found no hard "most requested features" list for any of these tools.

| Finding | What it means here | Source |
| --- | --- | --- |
| Obsidian is the usual pick for CTF notes (linking, Markdown); Notion for structure but poor offline; CherryTree for a simple offline tree. Setup effort is the main Obsidian complaint. | Cipherkeep already wins on "offline, structured, no setup". Its gap is that notes don't turn into review. | [TCM Security](https://tcm-sec.com/the-best-apps-for-keeping-notes-pros-cons/), [How to document CTF notes](https://roihacks.com/how-to-document-capture-the-flag-hacking-notes/) |
| Advice for CTF work: keep commands, raw output and reasoning, write the polished writeup afterwards. Log everything, keep raw tool output. | Supports the lab timeline (1.9.0) and a paste-and-scrub evidence feature. | [How to document CTF notes](https://roihacks.com/how-to-document-capture-the-flag-hacking-notes/), [InfoSec Institute](https://infosecinstitute.com/resources/penetration-testing/kali-linux-top-5-tools-for-penetration-testing-reporting/) |
| People share CherryTree/Obsidian **templates per HTB machine**. | Lab templates are a real habit, not an invention. | [HTB forum](https://forum.hackthebox.com/t/note-keeping-tool/1208?page=2) |
| Obsidian's most-named plugins are Dataview (queries) and Templater (templates); Periodic Notes is also common. | Templates and "views over my data" are what power users add themselves. | [dsebastien](https://www.dsebastien.net/the-must-have-obsidian-plugins-for-2026/) |
| Pentest reporting tools (Dradis, SysReptor, Ghostwriter) stress evidence upload, screenshots and output capture, and scanner/CSV import. | Screenshots and pasted output attached to a step; CSV import already exists. | [SysReptor docs](https://docs.sysreptor.com/s/pentest-reporting-tools), [Dradis](https://dradis.com/compare/pentest-report-generator-roundup.html) |
| TryHackMe maps learning paths to exam objectives and shows path progress %. HTB Academy shows module progress. | Learners already think in "objectives and % done". Cipherkeep has the skill map but no objective list. | [TryHackMe certifications](https://tryhackme.com/certifications) |
| Anki ships FSRS next to SM-2. The main setting is "desired retention" (0.90 is a typical start). Users report actual retention drifting from the target and the algorithm being harder to understand. | FSRS is table stakes in big SRS apps but risky and low-value at this app's card counts. Park it. | [Anki FAQ](https://faqs.ankiweb.net/what-spaced-repetition-algorithm), [Anki forum](https://forums.ankiweb.net/t/true-retention-is-a-lot-lower-than-desired-retention/64178.md) |
| Anki image occlusion is built in and has bugs; people ask for it on PDFs. | Not a fit (no PDFs in this app). | [Anki forum](https://forums.ankiweb.net/t/image-occlusion-misbehaving/59343) |

Gaps in the research: nothing on real user complaints about Ghostwriter/Dradis, nothing on OSCP/Security+ mapping,
nothing on Obsidian spaced-repetition plugins. Ideas that lean on those are marked as judgment calls below.

## 3. Scored ideas

Scores are 1-5. **Effort and Risk: 5 = worst.** Total = Impact + Fit + Uniqueness + (6 - Effort) + (6 - Risk), out of 25.
"Shipped" items from the last session (lab timeline, command drill) are not listed.

| # | Idea | Bucket | Impact | Effort | Fit | Risk | Unique | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **Lab templates** (platform recon checklist that pre-fills timeline steps) | Core | 4 | 2 | 5 | 1 | 4 | **22** |
| 2 | **Exam objectives tracker** (import a cert's objective list, map items, readiness %) | New | 5 | 3 | 5 | 1 | 4 | **22** |
| 3 | Timer -> timeline step ("Add step from timer") | Quick win | 3 | 1 | 5 | 1 | 3 | **21** |
| 4 | **Make a card from selected text** (notes/writeups feed Review) | Core | 5 | 4 | 5 | 2 | 4 | **20** |
| 5 | **Paste-and-scrub evidence** (paste terminal output, redact IPs/tokens with `sanitize`) | New | 4 | 3 | 5 | 2 | 4 | **20** |
| 6 | **ATT&CK tags + coverage map** on commands and labs | Big swing | 4 | 3 | 4 | 2 | 5 | **20** |
| 7 | Playbooks (ordered checklists linking commands, ticked per lab) | New | 4 | 3 | 5 | 2 | 4 | **20** |
| 8 | Screenshots on timeline steps (reuse `ck://attachments`) | Core | 4 | 3 | 5 | 2 | 3 | 19 |
| 9 | Gaps view (concepts with no commands, cards or labs) | Core | 3 | 3 | 5 | 1 | 3 | 19 |
| 10 | Import commands from shell history (pick a file, preview, scrub, add) | New | 4 | 3 | 4 | 3 | 5 | 19 |
| 11 | Shareable study packs (export/import commands + concepts as one file) | Big swing | 4 | 3 | 4 | 2 | 4 | 19 |
| 12 | Undo last rating in Review | Quick win | 3 | 1 | 5 | 1 | 1 | 19 |
| 13 | Weekly review card on Home (what you did, what's rusty) | Quick win | 3 | 2 | 4 | 1 | 2 | 18 |
| 14 | Goals and exam-date countdown | New | 3 | 2 | 4 | 1 | 2 | 18 |
| 15 | Backup restore drill: list, verify, restore from Settings | Reliability | 4 | 2 | 5 | 2 | 1 | 18 |
| 16 | Finish open polish rows P-08, P-10, P-13, P-15 | Polish | 3 | 2 | 5 | 1 | 1 | 18 |
| 17 | Person checks Windows and Linux visuals (README limitation) | Reliability | 3 | 2 | 5 | 1 | 1 | 18 |
| 18 | First-run sample library and short tour | Polish | 3 | 2 | 4 | 1 | 1 | 17 |
| 19 | Repo guard for Finder copies + CI `timeout-minutes` | Reliability | 3 | 1 | 3 | 1 | 1 | 17 |
| 20 | Suspend/bury a card | Quick win | 3 | 2 | 5 | 2 | 1 | 17 |
| 21 | FSRS scheduler with desired retention | Core | 4 | 4 | 4 | 3 | 3 | 16 |
| 22 | Printable/HTML writeup export (sanitized) | Core | 3 | 3 | 4 | 2 | 2 | 16 |
| 23 | Profile effect frame rate (README limitation) | Reliability | 2 | 2 | 4 | 1 | 1 | 16 |
| 24 | Signed and notarized builds | Reliability | 4 | 4 | 4 | 2 | 2 | 16 |
| 25 | Saved searches and filters in the palette | Core | 3 | 3 | 4 | 2 | 1 | 15 |
| 26 | Quick-capture global hotkey window | Polish | 3 | 4 | 4 | 3 | 2 | 14 |
| 27 | Multi-device sync guard (conflict detection for Syncthing/iCloud folders) | Big swing | 3 | 4 | 3 | 4 | 2 | 12 |
| 28 | Local AI helper (Ollama) | Big swing | 4 | 5 | 2 | 4 | 4 | 13 |
| 29 | Update-check ping | Polish | 3 | 2 | 2 | 3 | 1 | 13 |

## 4. Roadmap

### Foundation first (hours, do before features)

- **Repo and CI hygiene (#19).** Add `timeout-minutes` to `.github/workflows/ci.yml` and `release.yml`; add `* 2.*` to
  `.gitignore` and a check in `tool/` so Finder copies fail the guard. Today's stray `.git` refs are already moved out.
- **Polish rows (#16).** `go/app/wails.json` productVersion, import report wording (`ImportPage.tsx`, importer
  warnings), Settings option casing, long-title / small-window tests in `e2e/`.

### Best first pick: #1 Lab templates

Build it first. It is about a day, needs no schema change (the 1.9.0 `steps` and `retro` fields already exist),
uses a habit people already have (HTB-machine templates), and makes 1.9.0's timeline useful on day one instead of
a blank list. It also becomes the base for playbooks (#7).

### NEXT UP (top 5)

1. **Lab templates (+ #3 timer -> step)**
   - What: pick a template when creating a lab ("Web app", "Linux box", "Active Directory", "CTF crypto", your own). It
     pre-fills timeline steps with stage and a prompt; the running timer gets an "Add step from timer" button.
   - Why: the timeline shipped empty; a blank page is the main reason a log goes unused. Supported by the HTB template habit.
   - Build: `apps/web/src/lib/labTimeline.ts` (template list), `features/labs/LabTimeline.tsx` and `LabsPage.tsx`
     (picker, timer button). Custom templates stored via existing templates mechanism (check `go/internal` templates
     used by CSV export) or as a small JSON in settings.
   - Effort: 1-1.5 days.
   - Done when: new lab offers templates; choosing one adds its steps; a custom template can be saved from a lab;
     timer button adds a step with the elapsed minutes; e2e covers both; existing labs unchanged.

2. **Exam objectives tracker**
   - What: a new "Objectives" screen. Paste or import an objective list (Markdown/CSV, user supplied), link each
     objective to concepts, commands and labs; see readiness % from mastery and completed labs.
   - Why: learners think in exam objectives (TryHackMe maps paths to them). The skill map has 13 fixed domains and
     no way to say "Security+ 3.2".
   - Build: new `objectives` collection in `go/internal/domain/collections.go` + `schemas.ts`, route in
     `go/internal/api/routes.go`, reuse the `skills.ts` mastery math in `packages/shared/src/study`, new
     `features/objectives/`, a Home callout. Do **not** bundle vendor objective lists (copyright); ship an example
     template and an importer.
   - Effort: 3-4 days.
   - Done when: import a list, link items, see per-objective and overall readiness, survive restart, export in
     CSV/JSON/Markdown, CSV export columns and parity fixtures updated.

3. **Make a card from selected text**
   - What: select text in a note, writeup or lab and press "Make card" (front/back or cloze). It joins Review and
     the drill like any other card.
   - Why: the biggest real gap: only commands and concepts are reviewable, so what you learn in a writeup never
     comes back. This is the "remember what you learn" promise applied to the rest of the app.
   - Build: new `cards` collection (id, front, back, source link) in the domain schema; `study.go` queue includes it;
     `packages/shared/src/study/cards.ts` and `srs.ts`; the selection toolbar in `components/editor`; Review UI.
   - Effort: 4-5 days. Decide the card store first (see "wait" below).
   - Done when: a selection becomes a card, appears in the queue, is scheduled like others, links back to the source
     note, deleting the note keeps or removes the card by a clear rule, Go parity tests pass.

4. **Paste-and-scrub evidence**
   - What: paste terminal output into a timeline step; Cipherkeep offers to redact IPs, hostnames, tokens, hashes
     (using `go/internal/sanitize`) before saving, and stores the output in a collapsible code block.
   - Why: CTF advice is "keep raw output", and the app's own promise is that sensitive values aren't stored.
   - Build: `go/internal/sanitize` exposed at a new `POST /sanitize/preview`; a paste handler in `LabTimeline.tsx`;
     optional `output` on steps (optional field, no migration).
   - Effort: 2-3 days.
   - Done when: preview shows what will be redacted, user can toggle rules, saved text contains no scrubbed values,
     tests cover IPv4/6, emails, JWT-like and hash strings.

5. **ATT&CK tags and coverage map**
   - What: tag commands and labs with technique IDs (T1046...), and see which tactics you have practiced.
   - Why: the one thing no generic notes app has for this audience; fits the skill-map idea.
   - Build: optional `attack` list on commands and labs (schema + CSV), a picker, a coverage view in
     `features/dashboard`. Needs the technique list bundled (MITRE data has its own terms - check the licence text
     before bundling, or make the user import it).
   - Effort: 3-4 days.
   - Done when: tag from the editor, filter by tactic, coverage view counts only real practice, licence notice in
     About if data is bundled.

### LATER (next 5-10)

- **#7 Playbooks** - checklists linking commands, ticked per lab. After #1. (`notes` blocks or a new collection; 3 days.)
- **#8 Screenshots on steps** - reuse attachments; after #4. (2-3 days.)
- **#9 Gaps view** - extend `recommend.ts`; a "nothing practices this concept" page. (2 days.)
- **#12 Undo last rating** - in `StudyPage.tsx`; a few hours (verify it does not exist first).
- **#13 Weekly review card** - Home side column, from data already computed for the timeline. (1 day.)
- **#14 Goals and exam-date countdown** - pairs with #2. (1-2 days.)
- **#15 Backup restore drill** - Settings already lists backups and can make one; verify restore works from the UI and add a "test restore". (1-2 days.)
- **#10 Import from shell history** and **#11 Study packs** - both good, both need careful privacy design (history holds secrets).
- **#18 First-run sample library** and **#20 Suspend a card**.

### IDEAS TO PARK

| Idea | Why not now |
| --- | --- |
| #21 FSRS | Anki users report it drifting from target retention and being hard to understand; needs the Go and TS schedulers kept in parity. Worth it only once the library is large. |
| #24 Signed builds | Costs money (Apple developer account, Windows certificate). Do it when you want strangers to install it. |
| #26 Quick-capture hotkey | Wails has weak global-hotkey and tray support; high effort for a modest gain. |
| #22 Printable export | Nice, but the existing Markdown export covers most uses. |
| #25 Saved searches | The palette is fast already; wait for a real complaint. |
| #17 Windows/Linux look-over | Needs you on those systems; do it before the next release, not as a feature. |
| #23 Frame-rate profile | Only if someone reports jank. |
| #27 Multi-device sync guard | Real risk of data loss bugs; the "copy the folder" story works today. |

### SKIP ENTIRELY

| Idea | Why |
| --- | --- |
| #28 Local AI helper | The README's main promise is "no accounts, no telemetry, no AI". A local model is a big build and changes the product's identity. |
| #29 Update-check ping | Breaks "no update pings" in `docs/SECURITY.md`. Releases page is enough. |
| Built-in terminal / command runner | The app "never runs commands or scripts you store". Keep that line. |
| Cloud accounts, leaderboards, social | Opposite of local-first. |
| Another "dark mode" or theme work | Themes, accents and reduce-effects already exist. |

### Dependencies and waits

- **#1 -> #7 (playbooks) -> #8 (screenshots).** Templates define step shapes that playbooks reuse.
- **#4 (make-a-card) -> #11 (study packs), #9 (gaps).** Decide once whether cards live in a new `cards` collection or in
  `extras` on notes. Pick a new collection; it is cleaner for the queue and export.
- **#2 and #6 both link items to an outside list.** Build one small "reference link" shape (id, label, item ids) and
  use it for both, so there is one picker and one coverage calculation.
- **Wait until foundation is fixed:** #2 and #6 both change CSV columns and parity fixtures, so the CI timeout and
  the stray-file guard should land first (they cost minutes when a fixture run hangs).
- **#21 FSRS waits** until Go and TS schedulers are confirmed in lockstep by a shared test vector.

## 5. Questions before building

1. Which of the five "Next up" items do you want, in what order?
2. Branching: your saved preference is to commit straight to `main`. This request says one branch per feature. Which
   do you want for these?

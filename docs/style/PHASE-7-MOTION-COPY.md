# Phase 7: motion, microcopy, README

## Motion

All of it is opacity or transform only, short, and off under the system's reduced-motion setting and under "Reduce effects".

| Moment | What happens | Length |
| --- | --- | --- |
| State changes (the real threat level moves) | The old glow layer fades out while the new one fades in. Each layer has its own `data-state`, so no colour is ever animated. The old layer is removed after 600 ms. | 500 ms |
| State word on Home | The new word fades in and slides up 6 px. | 220 ms |
| Last 7 days timeline | Nodes light up one after another, once per session (a module flag, so revisiting Home does not replay it). | 420 ms each, 90 ms apart |
| Constellation (Phase 5) | Very slow orbit; off under reduced motion and Reduce effects. | slow |

Not done, on purpose: the "held for 0:53" timer chip. The app has no real duration to show, and the UI must not invent one. There is no one-time alert edge pulse either; the single crossfade is the alert moment.

Test: `e2e/motion.spec.ts` changes the (mocked) threat level through a real library change and checks the crossfade layer appears and then goes away, and that under reduced motion the second layer is hidden and nothing animates.

## Microcopy: 20 strings, before and after

Voice (section 4.7): plain, warm, specific, no hype, meaning kept. Spelling is American, as `lib/copy.ts` already says.

| # | Where | Before | After |
| - | --- | --- | --- |
| 1 | Unknown page, title | There is nothing at this address | This page is not here |
| 2 | Unknown page, hint | The link may be old, or the item may have been deleted. | The link may be old, or the item was deleted. Home still has everything that is left. |
| 3 | Labs empty, title | No labs logged yet | No labs yet |
| 4 | Labs empty, hint | Track picoCTF, TryHackMe, Bandit and more. Add your first one. | Log the boxes and CTFs you try, from first look to writeup. Start with one. |
| 5 | Skill chart empty, title | No skills scored yet | Nothing to chart yet |
| 6 | Skill chart empty, hint | Study concepts, practice commands and finish labs, and each domain fills in here. | Review a few cards or finish a lab, and your domains fill in here. |
| 7 | Projects empty | Websites, tools and scripts you’re building. | Websites, tools and scripts you are building. Add one to see where it stands. |
| 8 | Notes empty | Cheat sheets, guides and writeup notes live here as Markdown files. | Cheat sheets, guides and writeups live here as plain Markdown files that you own. |
| 9 | Concepts empty | Create one from your template, or import your Notion export. | Write one from your template, or bring in a Notion export. |
| 10 | Graph empty | Relate commands to concepts or labs, or write [[wiki links]]. Turn on “Show unlinked” to see every item. | Connect a command to a concept or a lab, or write [[wiki links]]. “Show unlinked” lists every item. |
| 11 | Home callout (drifting) | It has been 4 days since you practised. | 4 days since your last session. |
| 12 | Home callout (alert) | The longer cards wait, the more you forget. | Cards left waiting fade from memory. |
| 13 | Home helper, nothing due | Nothing is due, so adding a note is the best next step. | Nothing is due, so a new note is the best next step. |
| 14 | Home helper, cards due | Start review opens the cards that are due today. | Start review opens today's due cards. A few minutes is enough. |
| 15 | Home sentence | Nothing practised yet. | Nothing practiced yet. |
| 16 | Home sentence | Last practised today. | Last practiced today. |
| 17 | Home sentence | Last practised yesterday. | Last practiced yesterday. |
| 18 | Home sentence | Last practised 3 days ago. | Last practiced 3 days ago. |
| 19 | Snippets empty (had no helper) | No snippets yet | No snippets yet, plus: Short bits of code you reuse, kept where you can find them. |
| 20 | Settings, Reduce effects (had no helper) | Reduce effects (no glow, no background art, no blur) | Same label, plus: Everything still works the same. Turn this on if the window feels slow. |

Left alone: the "Next up" cards still say "Practise" and "practised". Those sentences are written by the Go server and by the shared TypeScript engine, and the parity fixtures record them, so changing them means re-recording the fixtures (already on `docs/redesign/NEXT.md`). Behaviour and data stay frozen in this restyle, so I did not touch them.

## README and About

- README: new "The look" and "Limitations" sections, refreshed screenshots (Home dark and light, note editor dark, command detail light; 1400 px, demo data only, toasts hidden).
- About dialog: one added line saying the state word, glow and constellation come only from your own practice, and where the off switch is.

## Checks

typecheck 0 errors, Vitest 185 pass, lint 0 errors, consistency lint 0 warnings (strict), contrast report passes, Playwright (WebKit and Chromium) 32 passed, 2 skipped. Screens contrast test still 1,955 texts, 0 below the ratio. CSS 80.79 kB (15.93 gzip); main JS 1,261.67 kB (370.53 gzip), +0.9 kB.

## Not verified

Frame rate of the crossfade; the motion in Chromium by eye; no GIF was made, only stills.

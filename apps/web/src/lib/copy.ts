/**
 * Words the app shows, in one place, so wording stays consistent and is easy to change.
 *
 * Style: sentence case ("Import and export"), American spelling, "…" for an ellipsis, buttons are verbs, and one word
 * per concept: Delete means gone for good, Archive means recoverable. See docs/DESIGN.md.
 */

/** Screens, as named in the sidebar, the page title and the desktop menu (go/app/app.go keeps the same names). */
export const SCREEN = {
  home: 'Home',
  review: 'Review',
  commands: 'Commands',
  concepts: 'Concepts',
  labs: 'Labs',
  projects: 'Projects',
  log: 'Learning log',
  notes: 'Notes and guides',
  snippets: 'Snippets',
  questions: 'Questions',
  graph: 'Graph',
  importExport: 'Import and export',
  settings: 'Settings',
} as const;

/** Short confirmations shown in toasts. */
export const copy = {
  saved: 'Saved',
  copied: 'Copied',
  created: (title: string) => `Created ${title}`,
  deleted: (title: string) => `Deleted ${title}`,
  archived: (title: string) => `Archived ${title}`,
} as const;

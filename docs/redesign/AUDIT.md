# Audit of the 1.3.0 look (before the redesign)

What was wrong or weak, in the order it was found. The fixes are in `CHANGELOG.md` (Unreleased); before and after screenshots
are in `docs/redesign/before/` and `docs/images/`.

- **Navigation:** a flat list of 13 destinations with no grouping and a wide sidebar that took 220 px from every screen.
- **Top bar:** empty apart from the status pill and three unlabeled icon buttons. Nothing told you where you were.
- **Commands:** a crowded toolbar (search, four filters, star, two view buttons, New) and 44 px rows.
- **Search palette:** raw markdown shown in results, emoji and text symbols used as icons.
- **Home:** a wall of data with no hierarchy; the hero, stat tiles and panels all looked the same.
- **Graph:** a mostly empty canvas with demo data; the page title was still "Knowledge graph".
- **Settings:** a narrow column with the rest of the window empty.
- **Code:** 228 inline styles, radii and spacing written as numbers in many places, no page-header or breadcrumb pattern.
- **Left alone on purpose:** behavior, data, file formats, keyboard shortcuts and the amber accent (still the default).

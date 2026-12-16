# Third-party licenses

Cipherkeep itself is under the license in `LICENSE`. This file records what is bundled into the app's UI that is not
code from npm or Go modules (those are listed with their licenses in `package-lock.json` and `go/go.sum`).

## Fonts

Both fonts are bundled locally through the Fontsource npm packages and served from the app itself. Nothing is loaded
from a network. Both are under the SIL Open Font License, Version 1.1 (https://openfontlicense.org). The license text
ships in each package (`LICENSE` in the package folder).

| Font                    | Package                                | Copyright                                                              | License  |
| ----------------------- | -------------------------------------- | ---------------------------------------------------------------------- | -------- |
| Inter (variable)        | `@fontsource-variable/inter`           | Copyright (c) 2016 The Inter Project Authors (https://github.com/rsms/inter) | OFL 1.1 |
| JetBrains Mono (variable) | `@fontsource-variable/jetbrains-mono` | Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono) | OFL 1.1 |

## Modern Cyber restyle (2026-12-15)

The restyle added no fonts, icons, images, libraries or other third-party files. The constellation, the glow, the logo tile
and every effect are drawn in this repository's own SVG and CSS. The look was inspired by a public product, but nothing of
that product's art, logo, icons, text or code was copied (see `docs/style/PHASE-8-VERIFICATION.md`, section 7). The
screenshots in `docs/images/` show invented demo data only.

## Icons

The icons are drawn for this project (`apps/web/src/components/Icons.tsx`) and are covered by the project license.

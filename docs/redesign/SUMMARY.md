# The redesign in eight bullets

- **Goal:** a new visual language and layout for a local-first cybersecurity study app, with behavior and data frozen.
- **Process:** audit, a parity safety net, three mockups, you picked "Console" (a terminal-native look), then shell, tokens, kit, screens, motion and verification, with a stop at each gate.
- **Look:** monospace headings and labels, 2/3/6 px radii, an icon rail with a path-style top bar and a jump bar, amber kept as the accent.
- **Safety:** a parity spec (every screen and main flow) stayed green through every push; every text pair passes 4.5:1 in both themes.
- **Design system:** tokens for radii, shell sizes and type voice; a blocking lint for off-scale values; a contrast report; 93 inline styles became named classes.
- **Beyond the brief:** Labs now has a tab per platform and a sub-tab per type, from your idea.
- **Cost:** the app is still 33 MB and started in about 1.2 s (before: 1.6 s); no new dependencies or fonts.
- **Honest gaps:** zoom, keyboard-only and the desktop menu were not checked by hand; some screens (Graph, Settings, empty Home) need a second pass.

import { Dialog } from './Dialog';

/** Every keyboard shortcut, grouped by where it works. Single keys never fire while you are typing in a field. */
const GROUPS: { title: string; keys: [string, string][] }[] = [
  {
    title: 'Everywhere',
    keys: [
      ['Ctrl/⌘ + K', 'Command palette: search everything, jump anywhere, copy a command'],
      ['[', 'Collapse or expand the sidebar'],
      ['Ctrl/⌘ + Shift + B', 'Blur sensitive content (for screen sharing)'],
      ['?', 'This list'],
      ['Esc', 'Close a dialog, the palette or the menu'],
    ],
  },
  {
    title: 'Command library',
    keys: [
      ['/', 'Focus search'],
      ['N', 'New command'],
      ['E', 'Edit the selected command'],
      ['C', 'Copy the selected command’s primary example (placeholders filled)'],
      ['↑ / ↓', 'Move through the list'],
      ['1 – 4', 'Set mastery 0–3 on the selected command'],
    ],
  },
];

export function HelpDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="Keyboard shortcuts" onClose={onClose}>
      <div className="dialog-body">
        {GROUPS.map((g) => (
          <section key={g.title} className="shortcut-group">
            <h2>{g.title}</h2>
            <dl className="shortcuts">
              {g.keys.map(([k, d]) => (
                <div key={k} className="shortcut">
                  <dt>
                    {k.split(' + ').map((p) => (
                      <kbd key={p}>{p}</kbd>
                    ))}
                  </dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </Dialog>
  );
}

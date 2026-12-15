import { useState, type ReactNode } from 'react';
import * as I from '../../components/Icons';
import { Dialog } from '../../components/Dialog';
import { Tabs } from '../../components/Tabs';
import { EmptyState, ErrorState, FileButton, Loading, Skeleton } from '../../components/ui';
import { useUI } from '../../lib/store';

// Development-only page (#/gallery): the living component library. Every shared building block, in each variant and
// state, so a change can be checked against all of them in both themes. Not part of release builds (see App.tsx).
// The written catalogue is docs/ui-overhaul/phase-4-component-library.md.
const ICONS = Object.entries(I).filter(
  ([name]) => name.startsWith('Icon') && name !== 'IconStar' && name !== 'IconKey',
);
const TYPES = ['commands', 'concepts', 'notes', 'snippets', 'labs', 'projects', 'log'];
const ROWS = [
  { title: 'Lame', platform: 'HTB', difficulty: 'Easy' },
  { title: 'Blue', platform: 'HTB', difficulty: 'Easy' },
  { title: 'Kenobi', platform: 'THM', difficulty: 'Medium' },
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="gallery-section" aria-labelledby={`g-${id}`}>
      <h2 id={`g-${id}`} className="section-label">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function Gallery() {
  const [seg, setSeg] = useState('a');
  const [tab, setTab] = useState('all');
  const [range, setRange] = useState(40);
  const [on, setOn] = useState(true);
  const [dialog, setDialog] = useState(false);
  const [sort, setSort] = useState<{ key: 'title' | 'platform'; dir: 1 | -1 }>({ key: 'title', dir: 1 });
  const toast = useUI((s) => s.toast);
  const rows = [...ROWS].sort((a, b) => a[sort.key].localeCompare(b[sort.key]) * sort.dir);
  const ariaSort = (k: 'title' | 'platform') =>
    sort.key === k ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none';

  return (
    <div className="pad gallery" data-testid="gallery">
      <header className="page-head">
        <div>
          <h1 className="page-title">Component library</h1>
          <p className="page-sub">Every shared building block, in each variant and state.</p>
        </div>
      </header>

      <Section id="buttons" title="Buttons">
        <div className="rowflex">
          <button className="btn primary lg">Primary large</button>
          <button className="btn primary">Primary</button>
          <button className="btn secondary">Secondary</button>
          <button className="btn">Default</button>
          <button className="btn ghost">Ghost</button>
          <button className="btn danger">Danger</button>
          <button className="btn sm">Small</button>
          <button className="btn" disabled>
            Disabled
          </button>
          <button className="btn primary" aria-busy="true">
            Saving
          </button>
          <button className="btn icon" aria-label="Add" data-tip="Add">
            <I.IconPlus />
          </button>
          <button className="btn ghost icon" aria-label="Copy" data-tip="Copy">
            <I.IconCopy />
          </button>
          <FileButton label="Choose file…" onPick={() => undefined} />
        </div>
      </Section>

      <Section id="fields" title="Inputs and controls">
        <div className="grid2">
          <div className="stack">
            <label className="field">
              <span>Text input</span>
              <input className="input" placeholder="Type something" />
            </label>
            <label className="field">
              <span>With an error</span>
              <input className="input" aria-invalid="true" defaultValue="htp://example" />
              <span className="field-error">
                <I.IconAlert /> Must start with http:// or https://
              </span>
            </label>
            <div className="search">
              <I.IconSearch />
              <input className="input" aria-label="Search" placeholder="Search bar" />
            </div>
            <label className="field">
              <span>Select</span>
              <select className="select">
                <option>Easy</option>
                <option>Medium</option>
              </select>
            </label>
            <textarea className="textarea" aria-label="Text area" placeholder="Text area (monospace)" />
          </div>
          <div className="stack">
            <label className="rowflex">
              <input type="checkbox" defaultChecked /> Checkbox
            </label>
            <label className="rowflex">
              <input type="radio" name="g-radio" defaultChecked /> Radio one
            </label>
            <label className="rowflex">
              <input type="radio" name="g-radio" /> Radio two
            </label>
            <label className="rowflex">
              <input type="checkbox" className="switch" checked={on} onChange={(e) => setOn(e.target.checked)} />
              Switch ({on ? 'on' : 'off'})
            </label>
            <label className="field">
              <span>Slider: {range}%</span>
              <input
                type="range"
                min={0}
                max={100}
                value={range}
                style={{ ['--fill' as string]: `${range}%` }}
                onChange={(e) => setRange(Number(e.target.value))}
              />
            </label>
            <div className="seg" role="group" aria-label="Segmented control">
              {['a', 'b', 'c'].map((k) => (
                <button key={k} aria-pressed={seg === k} onClick={() => setSeg(k)}>
                  Option {k.toUpperCase()}
                </button>
              ))}
            </div>
            <span>
              Press <kbd>⌘</kbd> <kbd>K</kbd> to search
            </span>
          </div>
        </div>
      </Section>

      <Section id="tabs" title="Tabs">
        <Tabs
          label="Example tabs"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'all', label: 'All', count: 24 },
            { value: 'htb', label: 'Hack The Box', count: 12 },
            { value: 'thm', label: 'TryHackMe', count: 9 },
          ]}
        />
        <Tabs
          label="Example sub tabs"
          sub
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'all', label: 'All' },
            { value: 'htb', label: 'Easy' },
            { value: 'thm', label: 'Medium' },
          ]}
        />
      </Section>

      <Section id="badges" title="Badges, chips and item icons">
        <div className="rowflex">
          <span className="badge">Neutral</span>
          <span className="badge accent">New</span>
          <span className="badge success">Done</span>
          <span className="badge warning">Due</span>
          <span className="badge danger">Failed</span>
          <span className="badge info">Info</span>
        </div>
        <div className="rowflex">
          <span className="chip">default</span>
          <span className="chip risk-safe">safe</span>
          <span className="chip risk-caution">caution</span>
          <span className="chip risk-destructive">destructive</span>
          <span className="chip mono">-sV</span>
          {TYPES.map((t) => (
            <span key={t} className="chip">
              <I.TypeIcon type={t} /> {t}
            </span>
          ))}
        </div>
      </Section>

      <Section id="cards" title="Cards">
        <div className="kpis">
          <a className="card kpi" href="#/gallery">
            <span className="n">12</span>
            <span>Stat card</span>
            <span className="l">of 40</span>
            <span className="meter" aria-hidden="true">
              <i style={{ width: '30%' }} />
            </span>
          </a>
          <div className="card panel">
            <h2>Content card</h2>
            <p className="u-m0-md muted">A panel groups one idea under a short heading.</p>
          </div>
          <button className="card interactive panel u-left" onClick={() => toast('Card clicked', { kind: 'info' })}>
            <h2>Interactive card</h2>
            <span className="muted">Lifts on hover, presses on click.</span>
          </button>
        </div>
      </Section>

      <Section id="progress" title="Progress">
        <div className="stack" style={{ maxWidth: 420 }}>
          <div className="progress" role="progressbar" aria-label="Progress" aria-valuenow={64}>
            <i style={{ width: '64%' }} />
          </div>
          <div className="bars">
            <div className="bar-row">
              <span>Web</span>
              <span className="bar">
                <i style={{ width: '72%' }} />
              </span>
              <span>72%</span>
            </div>
          </div>
        </div>
      </Section>

      <Section id="table" title="Table (sortable)">
        <table className="flags lab-table">
          <thead>
            <tr>
              {(['title', 'platform'] as const).map((k) => (
                <th
                  key={k}
                  aria-sort={ariaSort(k)}
                  tabIndex={0}
                  onClick={() => setSort({ key: k, dir: sort.key === k && sort.dir === 1 ? -1 : 1 })}
                  onKeyDown={(e) =>
                    e.key === 'Enter' && setSort({ key: k, dir: sort.key === k && sort.dir === 1 ? -1 : 1 })
                  }
                >
                  {k === 'title' ? 'Title' : 'Platform'}
                </th>
              ))}
              <th>Difficulty</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.title}>
                <td>{r.title}</td>
                <td>{r.platform}</td>
                <td>{r.difficulty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="overlays" title="Overlays and feedback">
        <div className="rowflex">
          <button className="btn" onClick={() => setDialog(true)}>
            Open dialog
          </button>
          <button className="btn" onClick={() => toast('Saved')}>
            Success toast
          </button>
          <button className="btn" onClick={() => toast('Copied to clipboard', { kind: 'info' })}>
            Info toast
          </button>
          <button className="btn" onClick={() => toast('That did not work.', { kind: 'error' })}>
            Error toast
          </button>
          <button
            className="btn"
            onClick={() => toast('Note archived', { action: { label: 'Undo', run: () => undefined } })}
          >
            Toast with undo
          </button>
          <span className="btn ghost" tabIndex={0} data-tip="A styled tooltip">
            Hover or focus me
          </span>
        </div>
        {dialog && (
          <Dialog
            title="Dialog"
            onClose={() => setDialog(false)}
            footer={
              <>
                <button className="btn ghost" onClick={() => setDialog(false)}>
                  Cancel
                </button>
                <button className="btn primary" onClick={() => setDialog(false)}>
                  Confirm
                </button>
              </>
            }
          >
            <p className="u-m0">Focus is trapped inside; Esc closes it and focus returns to the button.</p>
          </Dialog>
        )}
      </Section>

      <Section id="states" title="Empty, error and loading states">
        <div className="gallery-grid">
          <div className="card">
            <EmptyState
              title="Nothing here yet"
              hint="Import your notes or start from a blank page."
              action={<button className="btn primary">New note</button>}
            />
          </div>
          <div className="card">
            <ErrorState
              title="Could not load this"
              hint="Your data is safe. Try again, or restart the app if it keeps happening."
              action={<button className="btn">Try again</button>}
            />
          </div>
          <div className="card">
            <Loading />
          </div>
          <div className="card panel">
            <Skeleton className="title" />
            <Skeleton />
            <Skeleton className="short" />
          </div>
        </div>
      </Section>

      <Section id="icons" title="Icons">
        <div className="gallery-icons">
          {ICONS.map(([name, C]) => {
            const Icon = C as () => JSX.Element;
            return (
              <div key={name} className="card gallery-icon">
                <Icon />
                <span className="mono u-text-xs">{name.replace('Icon', '')}</span>
              </div>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

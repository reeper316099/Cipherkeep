import { useState, type ReactNode } from 'react';
import * as I from '../../components/Icons';
import { Dialog } from '../../components/Dialog';
import { Tabs } from '../../components/Tabs';
import { EmptyState, ErrorState, FileButton, Loading, Skeleton } from '../../components/ui';
import { useUI } from '../../lib/store';
import { ACCENT_PRESETS, hexToRgb, onAccent } from '../../lib/theme';
import { MOOD_WORD, type Mood } from '../../lib/mood';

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

const MOODS: { mood: Mood; badge: string; lead: string; rest: string; days: [string, string, string, boolean][] }[] = [
  { mood: 'calm', badge: 'ok', lead: '8 cards due.', rest: 'A 6-day streak, last practised today.', days: [['-2 d', 'Review', '14 cards', false], ['-1 d', 'Lab', 'Bandit 2', false], ['', 'Quiet', '', true]] },
  { mood: 'attention', badge: 'attention', lead: '5 cards have waited more than 3 days.', rest: 'Short, regular sessions beat long gaps.', days: [['-4 d', 'Review', '6 cards', false], ['', 'Quiet', '', true], ['', 'Quiet', '', true]] },
  { mood: 'alert', badge: 'alert', lead: 'The longer cards wait, the more you forget.', rest: 'One short session today starts to turn it around.', days: [['-9 d', 'Review', '5 cards', false], ['', 'Quiet', '', true], ['', 'Quiet', '', true]] },
  { mood: 'contained', badge: 'alert', lead: 'Your library is locked.', rest: 'Unlock it to see what is due.', days: [['', 'Quiet', '', true]] },
];

function ModernCyber() {
  return (
    <>
      <Section id="moods" title="States (Modern Cyber)">
        <div className="stack">
          {MOODS.map((m) => (
            <div key={m.mood} className="stack" data-state={m.mood} data-testid={`mood-${m.mood}`}>
              <div className="rowflex">
                <span className="t-state" style={{ fontSize: 56 }}>
                  {MOOD_WORD[m.mood]}
                </span>
                <span className={`badge ${m.badge}`}>
                  <i className="mood-dot" aria-hidden="true" />
                  {m.mood}
                </span>
                <span className="dpill">
                  <i />
                  Linux <b>42</b>
                </span>
                <span className="dpill attention">
                  <i />
                  Networking <b>8</b>
                </span>
                <span className="dpill alert">
                  <i />
                  Cryptography <b>5</b>
                </span>
              </div>
              <div className="callout-state" role="note">
                <I.IconInfo />
                <span>
                  <b>{m.lead}</b> {m.rest}
                </span>
              </div>
              <div className="timeline">
                <div className="timeline-head">
                  <span>Your last 7 days</span>
                  <span>Today</span>
                </div>
                <ol className="timeline-track">
                  {m.days.map(([when, what, detail, quiet], i) => (
                    <li key={i} className={`tl-ev${quiet ? ' quiet' : ''}`}>
                      {when && <span className="tl-when">{when}</span>}
                      <b>{what}</b>
                      {detail && <span>{detail}</span>}
                    </li>
                  ))}
                  <li className="tl-ev now">
                    <span className="tl-when">Today</span>
                    <b>Nothing yet</b>
                  </li>
                </ol>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="accents" title="Accent on every control (Modern Cyber)">
        <div className="stack">
          {ACCENT_PRESETS.map((a) => {
            const rgb = hexToRgb(a.value)!;
            return (
              <div
                key={a.name}
                className="rowflex"
                data-testid={`accent-${a.name}`}
                style={
                  {
                    '--accent': a.value,
                    '--accent-rgb': rgb.join(' '),
                    '--on-accent': onAccent(a.value),
                    // Derived tokens are resolved where they are declared (the root), so a per-row accent restates the gradient.
                    '--gradient-primary': `linear-gradient(180deg, color-mix(in oklab, ${a.value} 86%, #ffffff), ${a.value})`,
                  } as React.CSSProperties
                }
              >
                <span className="t-small" style={{ width: 56 }}>
                  {a.name}
                </span>
                <button className="btn primary stack-label">
                  Start review
                  <span className="btn-sub">Recommended</span>
                </button>
                <div className="seg" role="group" aria-label={`${a.name} session size`}>
                  {[10, 20, 30].map((n) => (
                    <button key={n} aria-pressed={n === 20}>
                      {n}
                    </button>
                  ))}
                </div>
                <div className="tiles" style={{ width: 300 }}>
                  <button className="tile" aria-pressed="true">
                    <span className="tile-n">56</span>
                    <span className="tile-l">Both</span>
                  </button>
                  <button className="tile" aria-pressed="false">
                    <span className="tile-n">45</span>
                    <span className="tile-l">Commands</span>
                  </button>
                </div>
              </div>
            );
          })}
          <div className="stat-tile" style={{ maxWidth: 260 }}>
            <span className="stat-l">Retention, last 30 days</span>
            <span className="stat-n">75%</span>
            <span className="stat-meter" aria-hidden="true">
              <i style={{ width: '75%' }} />
            </span>
          </div>
          <div className="card glass-card panel" style={{ maxWidth: 360 }}>
            <h2>Glass card</h2>
            <p className="u-m0-md muted">Blurs what is behind it; solid when effects are off.</p>
          </div>
        </div>
      </Section>
    </>
  );
}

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

      <ModernCyber />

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

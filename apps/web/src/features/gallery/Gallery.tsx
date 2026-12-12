import { useState } from 'react';
import * as I from '../../components/Icons';
import { EmptyState, ErrorState, FileButton, Loading } from '../../components/ui';

// Development-only page (#/gallery): every shared control in one place, to check a change against all of them in both
// themes. It is not part of release builds (see App.tsx).
const ICONS = Object.entries(I).filter(([name]) => name !== 'IconStar' && name !== 'IconKey');

export default function Gallery() {
  const [seg, setSeg] = useState('a');
  return (
    <div className="page" data-testid="gallery">
      <h1 className="page-title">Component gallery</h1>
      <section className="u-mb-5" aria-labelledby="g-buttons">
        <h2 id="g-buttons">Buttons</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="btn primary lg">Primary large</button>
          <button className="btn primary">Primary</button>
          <button className="btn">Default</button>
          <button className="btn sm">Small</button>
          <button className="btn ghost">Ghost</button>
          <button className="btn danger">Danger</button>
          <button className="btn" disabled>
            Disabled
          </button>
          <button className="btn" aria-busy="true">
            Busy
          </button>
          <FileButton label="Choose file…" onPick={() => undefined} />
          <FileButton label="Choose file…" disabled onPick={() => undefined} />
          <button className="btn icon" aria-label="Add">
            <I.IconPlus />
          </button>
        </div>
      </section>
      <section className="u-mb-5" aria-labelledby="g-fields">
        <h2 id="g-fields">Fields</h2>
        <div style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
          <input className="input" aria-label="Text" placeholder="Text input" />
          <select className="select" aria-label="Select">
            <option>Select</option>
          </select>
          <textarea className="textarea" aria-label="Text area" placeholder="Text area" />
          <div className="seg" role="group" aria-label="Segmented">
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
      </section>
      <section className="u-mb-5" aria-labelledby="g-chips">
        <h2 id="g-chips">Chips</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="chip">default</span>
          <span className="chip risk-safe">safe</span>
          <span className="chip risk-caution">caution</span>
          <span className="chip risk-destructive">destructive</span>
        </div>
      </section>
      <section className="u-mb-5" aria-labelledby="g-cards">
        <h2 id="g-cards">Card, empty and loading states</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <div className="card" style={{ padding: 16 }}>
            A plain card.
          </div>
          <div className="card">
            <EmptyState
              title="Nothing here yet"
              hint="Import your notes or start from a blank page."
              action={<button className="btn primary">New note</button>}
            />
          </div>
          <div className="card">
            <Loading />
          </div>
          <div className="card">
            <ErrorState
              title="Could not load this"
              hint="Your data is safe. Try again, or restart the app if it keeps happening."
              action={<button className="btn">Try again</button>}
            />
          </div>
        </div>
      </section>
      <section aria-labelledby="g-panels" className="u-mb-5">
        <h2 id="g-panels">Panel, stat tiles and the page path</h2>
        <div className="kpis">
          <div className="card kpi">
            <span className="n">12</span>
            <span>Commands mastered</span>
            <span className="l">of 40</span>
          </div>
          <div className="card kpi">
            <span className="n">3</span>
            <span>Labs completed</span>
            <span className="l">of 5</span>
          </div>
        </div>
        <div className="card panel">
          <h2>Section label</h2>
          <p className="u-m0-md muted">A panel groups one idea. Its label is small, uppercase and monospace.</p>
        </div>
        <p className="path">
          ~/cipherkeep/<b>Gallery</b>
        </p>
      </section>
      <section aria-labelledby="g-icons">
        <h2 id="g-icons">Icons</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
          {ICONS.map(([name, C]) => {
            const Icon = C as () => JSX.Element;
            return (
              <div key={name} className="card" style={{ padding: 8, display: 'flex', gap: 8, alignItems: 'center' }}>
                <Icon />
                <span className="mono" style={{ fontSize: 'var(--text-xs)' }}>
                  {name.replace('Icon', '')}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

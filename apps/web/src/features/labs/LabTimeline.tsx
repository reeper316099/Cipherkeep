import { useState } from 'react';
import { IconPlus, IconX } from '../../components/Icons';
import { LAB_STAGES, stepsMinutes, type LabStep } from '../../lib/labTimeline';
import { formatMinutes } from '../../lib/labs';

/**
 * The step-by-step story of a lab: what you did at each stage, how long it took, and what you would change next time.
 * It only edits the draft; the lab's Save button keeps it.
 */
export function LabTimeline({
  steps,
  retro,
  timeSpentMin,
  onSteps,
  onRetro,
  onUseTotal,
  onInsert,
}: {
  steps: LabStep[];
  retro: string;
  timeSpentMin?: number;
  onSteps(next: LabStep[]): void;
  onRetro(v: string): void;
  onUseTotal(min: number): void;
  onInsert(): void;
}) {
  const [stage, setStage] = useState<string>(LAB_STAGES[0]);
  const [text, setText] = useState('');
  const [minutes, setMinutes] = useState('');
  const total = stepsMinutes(steps);

  const add = () => {
    if (!text.trim()) return;
    onSteps([
      ...steps,
      { stage, text: text.trim(), minutes: minutes === '' ? undefined : Math.max(0, Number(minutes)), at: new Date().toISOString() },
    ]);
    setText('');
    setMinutes('');
  };
  const move = (i: number, d: -1 | 1) => {
    const next = [...steps];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j]!, next[i]!];
    onSteps(next);
  };

  return (
    <section className="stack u-gap-sm card" aria-label="Lab timeline" data-sensitive>
      <div className="rowflex u-between">
        <h3 className="u-m0-md">Timeline</h3>
        <span className="faint u-text-sm">
          {steps.length === 0 ? 'No steps yet' : `${steps.length} ${steps.length === 1 ? 'step' : 'steps'}${total ? ` · ${formatMinutes(total)}` : ''}`}
        </span>
      </div>
      <span className="faint u-text-sm">
        Note each stage as you go: what you tried, what worked. Flags and passwords do not belong here.
      </span>
      {steps.length > 0 && (
        <ol className="lab-steps">
          {steps.map((s, i) => (
            <li key={`${s.at ?? i}-${i}`} className="lab-step">
              <span className="badge">{s.stage}</span>
              <span className="lab-step-text">{s.text}</span>
              <span className="faint u-text-sm">{s.minutes ? formatMinutes(s.minutes) : ''}</span>
              <span className="rowflex u-gap-sm">
                <button className="btn ghost icon sm" aria-label={`Move step ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                  ↑
                </button>
                <button className="btn ghost icon sm" aria-label={`Move step ${i + 1} down`} disabled={i === steps.length - 1} onClick={() => move(i, 1)}>
                  ↓
                </button>
                <button className="btn ghost icon sm" aria-label={`Remove step ${i + 1}`} onClick={() => onSteps(steps.filter((_, k) => k !== i))}>
                  <IconX />
                </button>
              </span>
            </li>
          ))}
        </ol>
      )}
      <div className="rowflex lab-step-add">
        <label className="field">
          <span>Stage</span>
          <select className="select" value={stage} onChange={(e) => setStage(e.target.value)}>
            {LAB_STAGES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="field lab-step-note">
          <span>What happened</span>
          <input
            className="input"
            value={text}
            placeholder="Scanned the host and found an open web port"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                add();
              }
            }}
          />
        </label>
        <label className="field">
          <span>Minutes</span>
          <input className="input" style={{ width: 90 }} type="number" min={0} value={minutes} onChange={(e) => setMinutes(e.target.value)} />
        </label>
        <button className="btn" onClick={add} disabled={!text.trim()}>
          <IconPlus /> Add step
        </button>
      </div>
      {total > 0 && total !== (timeSpentMin ?? 0) && (
        <div className="rowflex u-gap-sm">
          <span className="muted u-text-sm">The steps add up to {formatMinutes(total)}; time spent says {formatMinutes(timeSpentMin ?? 0)}.</span>
          <button className="btn sm" onClick={() => onUseTotal(total)}>
            Use {formatMinutes(total)}
          </button>
        </div>
      )}
      <label className="field">
        <span>What I would do differently</span>
        <textarea
          className="textarea"
          rows={3}
          value={retro}
          onChange={(e) => onRetro(e.target.value)}
          placeholder="Scan all ports first. Read the source before guessing."
        />
      </label>
      <div className="rowflex">
        <button className="btn" onClick={onInsert} disabled={steps.length === 0 && !retro.trim()}>
          Add timeline to writeup
        </button>
        <span className="faint u-text-sm">Appends it as Markdown at the end. Save to keep it.</span>
      </div>
    </section>
  );
}

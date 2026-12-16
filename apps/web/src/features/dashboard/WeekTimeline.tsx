import { useEffect } from 'react';
import type { Overview } from '../../lib/overview';

const key = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const verb: Record<string, string> = { create: 'Created', update: 'Edited', study: 'Reviewed', lab: 'Lab work', import: 'Imported', delete: 'Deleted' };

/**
 * "Your last 7 days": the six days before today and a frosted "Today" segment. Each day shows the real number of actions
 * from the activity heatmap (cards per day are not recorded, so the timeline never claims them); a day with none is drawn
 * as a dashed "Quiet" marker.
 */
// The nodes light up one after another the first time Home is shown in a session, and never again until the app restarts.
let introPlayed = false;

export function WeekTimeline({ o, now = new Date() }: { o: Overview; now?: Date }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    const count = o.heatmap.days[key(d)] ?? 0;
    const first = o.recent.find((r) => r.ts.slice(0, 10) === key(d));
    return { ago: 6 - i, count, what: first ? (verb[first.type] ?? first.type) : '' };
  });
  const today = days[6]!;
  const intro = !introPlayed;
  useEffect(() => {
    introPlayed = true;
  }, []);
  return (
    <section className={`timeline span-8${intro ? ' intro' : ''}`} aria-label="Your last 7 days">
      <div className="timeline-head">
        <span>Your last 7 days</span>
        <span>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      <ol className="timeline-track">
        {days.slice(0, 6).map((d) => (
          <li key={d.ago} className={`tl-ev${d.count === 0 ? ' quiet' : ''}`}>
            {d.count > 0 && <span className="tl-when">{`-${d.ago} d`}</span>}
            <b>{d.count === 0 ? 'Quiet' : d.what || 'Activity'}</b>
            {d.count > 0 && <span>{`${d.count} ${d.count === 1 ? 'action' : 'actions'}`}</span>}
          </li>
        ))}
        <li className="tl-ev now">
          <span className="tl-when">Today</span>
          <b>{today.count === 0 ? 'Nothing yet' : today.what || 'Activity'}</b>
          {today.count > 0 && <span>{`${today.count} ${today.count === 1 ? 'action' : 'actions'} so far`}</span>}
        </li>
      </ol>
    </section>
  );
}

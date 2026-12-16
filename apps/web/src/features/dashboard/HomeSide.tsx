import { Link } from 'react-router-dom';
import type { Overview } from '../../lib/overview';

/** Right-hand column of Home: due count, new cards today, what to do next, retention. All from the overview. */
export function HomeSide({ o }: { o: Overview }) {
  const { study } = o;
  const newPct = study.newPerDay > 0 ? Math.min(100, Math.round((study.newToday / study.newPerDay) * 100)) : 0;
  return (
    <div className="home-aside span-4">
      <div className="stat-tile" aria-label="Cards due">
        <div className="stat-n num">{study.due}</div>
        <div className="stat-l">
          cards due{study.newAvailable > 0 ? ` · ${study.newAvailable} new` : ''}
        </div>
      </div>
      <Link className="stat-tile interactive-tile" to="/settings" aria-label="New cards today, change in Settings">
        <span className="stat-l">New cards today</span>
        <span className="stat-n num">
          {study.newToday} <small>of {study.newPerDay}</small>
        </span>
        <span className="stat-meter" aria-hidden="true">
          <i style={{ width: `${newPct}%` }} />
        </span>
      </Link>
      <section className="card panel" aria-label="Next up">
        <h2>Next up</h2>
        {o.recommendations.length === 0 && (
          <span className="muted">
            Nothing to suggest right now. Add commands, concepts or labs and recommendations appear here, each with its reason.
          </span>
        )}
        {o.recommendations.map((r) => (
          <Link key={r.id} className="reco" to={r.route}>
            <b>{r.title}</b>
            <span>{r.why}</span>
          </Link>
        ))}
      </section>
      {study.retention30d !== null && (
        <Link className="stat-tile interactive-tile" to="/study" aria-label="Retention over the last 30 days">
          <span className="stat-l">Retention, last 30 days</span>
          <span className="stat-n num">{study.retention30d}%</span>
          <span className="stat-meter" aria-hidden="true">
            <i style={{ width: `${study.retention30d}%` }} />
          </span>
        </Link>
      )}
    </div>
  );
}

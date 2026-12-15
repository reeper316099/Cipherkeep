import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { APP_NAME } from '@cipherkeep/shared';
import { IconFlame, TypeIcon } from '../../components/Icons';
import { EmptyState, Loading } from '../../components/ui';
import { buildHeatGrid } from '../../lib/heatmap';
import { useOverview, useTokens, type Overview } from '../../lib/overview';

const fmtDay = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const verb: Record<string, string> = {
  create: 'Created',
  update: 'Edited',
  delete: 'Deleted',
  study: 'Reviewed',
  lab: 'Lab work on',
  import: 'Imported',
};
const ROUTE = (c?: string, id?: string) => (c && id ? `/${c}/${id}` : undefined);

/** "Good morning" and today's date for the top of Home. */
function greeting(now = new Date()): { hello: string; date: string } {
  const h = now.getHours();
  return {
    hello: h < 5 ? 'Working late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening',
    date: now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
  };
}

export function Heatmap({ heat }: { heat: Overview['heatmap'] }) {
  const cols = buildHeatGrid(heat.days, heat.from, heat.to);
  const total = Object.values(heat.days).reduce((a, b) => a + b, 0);
  return (
    <div>
      <div
        className="heat"
        role="img"
        aria-label={`Activity over the past year: ${total} actions on ${Object.keys(heat.days).length} days`}
      >
        {cols.map((col, i) => (
          <div className="heat-col" key={i}>
            {col.map((c) => (
              <i
                key={c.date}
                className={`heat-cell l${c.level} ${c.inRange ? '' : 'out'}`}
                title={`${fmtDay(c.date)}: ${c.count} action${c.count === 1 ? '' : 's'}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="heat-legend faint">
        less{' '}
        {[0, 1, 2, 3, 4].map((l) => (
          <i key={l} className={`heat-cell l${l}`} />
        ))}{' '}
        more
      </div>
    </div>
  );
}

export function Dashboard() {
  const { data: o, isLoading, error } = useOverview();
  const tk = useTokens();
  if (isLoading || !o)
    return error ? (
      <div className="pad">Could not load the dashboard.</div>
    ) : (
      <div className="pad">
        <Loading rows={6} label="Loading the dashboard" />
      </div>
    );
  const empty = Object.values(o.counts).every((n) => n === 0);
  const radar = o.skillMap.map((s) => ({ domain: s.name, score: s.score }));
  const platforms = Object.entries(o.labs.byPlatform).map(([name, v]) => ({
    name,
    completed: v.completed,
    other: v.total - v.completed,
  }));
  const diffs = ['Easy', 'Medium', 'Hard'].map((d) => ({
    name: d,
    count: o.labs.byDifficulty[d] ?? 0,
  }));
  const weeks = o.timePerWeek.map((w) => ({
    week: fmtDay(w.week),
    hours: Math.round((w.minutes / 60) * 10) / 10,
  }));
  // With nothing due and nothing new, the main action is to add something to study, not an empty review.
  const nothingToReview = o.study.due === 0 && o.study.newAvailable === 0;
  const ranked = [...o.skillMap].sort((a, b) => b.score - a.score);
  const tooltipStyle = {
    background: tk.surface,
    border: `1px solid ${tk.border}`,
    borderRadius: 'var(--radius-lg)',
    color: tk.text,
    fontSize: 12,
    boxShadow: 'var(--shadow-raised)',
  };
  const hi = greeting();

  return (
    <div className="pad">
      <div className="dash">
        <section className="card span-12 hero" aria-label="Overview">
          <div className="hero-main">
            <div className="hero-kicker">
              {hi.hello} · {hi.date}
            </div>
            <div className="hero-eyebrow">
              <span className="status-pill" aria-label="Status banner" title={o.banner.threat.explanation}>
                <span className="dot" aria-hidden="true" />
                <span>
                  Status: <b>{o.banner.status}</b> · Mode: <b>{o.banner.mode}</b> · Threat level:{' '}
                  <b className={`threat threat-${o.banner.threat.level}`}>{o.banner.threat.level}</b>
                </span>
              </span>
            </div>
            <h1 className="hero-title">{empty ? `Welcome to ${APP_NAME}` : 'Pick up where you left off'}</h1>
            <div className="hero-sub">
              {o.streak.current > 0 ? (
                <span className="streak">
                  <IconFlame />
                  {o.streak.current}-day streak
                </span>
              ) : (
                'No streak yet. One action today starts it'
              )}{' '}
              · longest {o.streak.longest} · {o.study.reviewedToday} cards reviewed today
            </div>
          </div>
          <div className="hero-side">
            <div className="hero-stat">
              <div className="big num">{o.study.due}</div>
              <div className="faint u-text-sm">
                cards due{o.study.newAvailable > 0 ? ` · ${o.study.newAvailable} new` : ''}
              </div>
            </div>
            {nothingToReview ? (
              <>
                <Link className="btn" to="/study">
                  Start review
                </Link>
                <Link className="btn primary lg" to="/notes">
                  Add a note
                </Link>
              </>
            ) : (
              <Link className="btn primary lg" to="/study">
                Start review
              </Link>
            )}
          </div>
        </section>

        {empty && (
          <section
            className="card empty span-12"
            style={{ gridColumn: 'span 12' }}
            aria-label="Get started"
          >
            <h3>Start your library</h3>
            <span>
              Import your notes or start from a blank page. Everything stays on this computer.
            </span>
            <div className="rowflex" style={{ justifyContent: 'center' }}>
              <Link className="btn primary" to="/import">
                Import my Notion export
              </Link>
              <Link className="btn" to="/commands">
                Start empty
              </Link>
            </div>
          </section>
        )}

        <div className="span-12 kpis u-m0">
          {(
            [
              ['Commands mastered', o.kpis.commandsMastered, `of ${o.kpis.commandsTotal}`, '/commands', o.kpis.commandsTotal],
              ['Concepts studied', o.kpis.conceptsStudied, `${o.kpis.conceptsConfident} confident`, '/concepts', 0],
              ['Labs completed', o.kpis.labsCompleted, `of ${o.kpis.labsTotal}`, '/labs', o.kpis.labsTotal],
              ['Active projects', o.kpis.activeProjects, 'in progress', '/projects', 0],
            ] as [string, number, string, string, number][]
          ).map(([l, n, sub, to, of]) => (
            <Link key={l} to={to} className="card kpi">
              <div className="n num">{n}</div>
              <div className="kpi-label">
                {l}
                <TypeIcon type={to.slice(1)} />
              </div>
              <div className="l">{sub}</div>
              {of > 0 && (
                <div className="meter" aria-hidden="true">
                  <i style={{ width: `${Math.round((n / of) * 100)}%` }} />
                </div>
              )}
            </Link>
          ))}
        </div>

        <section className="card panel span-7" aria-label="Skill map">
          <h2>Skill map</h2>
          {ranked.every((s) => s.score === 0) ? (
            <EmptyState
              title="No skills scored yet"
              hint="Study concepts, practice commands and finish labs, and each domain fills in here."
            />
          ) : (
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <RadarChart data={radar} outerRadius="72%">
                <defs>
                  <linearGradient id="ck-radar" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={tk.accent} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={tk.secondary} stopOpacity={0.25} />
                  </linearGradient>
                </defs>
                <PolarGrid stroke={tk.border} />
                <PolarAngleAxis dataKey="domain" tick={{ fill: tk.muted, fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  dataKey="score"
                  stroke={tk.accent}
                  fill="url(#ck-radar)"
                  fillOpacity={1}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: tk.text }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          )}
        </section>

        <section className="card panel span-5 bars" aria-label="Domain scores">
          <h2>
            Domains <span className="faint">score out of 100 · trend vs. last week</span>
          </h2>
          {ranked.map((s) => (
            <div
              key={s.name}
              className="bar-row"
              title={`concepts ${s.parts.concepts}/35 · commands ${s.parts.commands}/25 · labs ${s.parts.labs}/30 · recency ${s.parts.recency}/10`}
            >
              <span>{s.name}</span>
              <div
                className="bar"
                role="meter"
                aria-valuenow={s.score}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${s.name} score`}
              >
                <i style={{ width: `${s.score}%` }} />
              </div>
              <span className="mono">
                {s.score}
                {s.trend ? (
                  <span style={{ color: s.trend > 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {' '}
                    {s.trend > 0 ? '▲' : '▼'}
                    {Math.abs(s.trend)}
                  </span>
                ) : null}
              </span>
            </div>
          ))}
        </section>

        <section className="card panel span-5" aria-label="Next up">
          <h2>Next up</h2>
          {o.recommendations.length === 0 && (
            <span className="muted">
              Nothing to suggest right now. Add commands, concepts or labs and recommendations
              appear here, each with its reason.
            </span>
          )}
          {o.recommendations.map((r) => (
            <Link key={r.id} className="reco" to={r.route}>
              <b>{r.title}</b>
              <span>{r.why}</span>
            </Link>
          ))}
        </section>

        <section className="card panel span-7" aria-label="Activity">
          <h2>Activity</h2>
          <Heatmap heat={o.heatmap} />
          <h2 style={{ marginTop: 'var(--space-3)' }}>Recent activity</h2>
          <ul className="activity">
            {o.recent.length === 0 && <li className="muted">No activity yet.</li>}
            {o.recent.map((r, i) => {
              const to = ROUTE(r.collection, r.id);
              return (
                <li key={i}>
                  <span className="faint">
                    {fmtDay(r.ts.slice(0, 10))}{' '}
                    {new Date(r.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="activity-what">
                    {r.collection ? <TypeIcon type={r.collection} /> : null}
                    {verb[r.type] ?? r.type}
                  </span>
                  {r.title ? (
                    to ? (
                      <Link to={to}>{r.title}</Link>
                    ) : (
                      <span>{r.title}</span>
                    )
                  ) : (
                    <span className="faint">{r.collection ?? 'item'}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card panel span-6" aria-label="Time per week">
          <h2>
            Time spent <span className="faint">hours per week</span>
          </h2>
          <div style={{ width: '100%', height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={weeks}>
                <defs>
                  <linearGradient id="ck-bar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={tk.accent} />
                    <stop offset="100%" stopColor={tk.secondary} stopOpacity={0.75} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={tk.border} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="week" tick={{ fill: tk.muted, fontSize: 10 }} interval={1} />
                <YAxis tick={{ fill: tk.muted, fontSize: 10 }} width={28} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: tk.text }} cursor={{ fill: 'transparent' }} />
                <Bar
                  dataKey="hours"
                  fill="url(#ck-bar)"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card panel span-6" aria-label="Labs">
          <h2>
            Labs <span className="faint">by platform and difficulty</span>
          </h2>
          {platforms.length === 0 ? (
            <span className="muted">No labs logged yet.</span>
          ) : (
            <div style={{ width: '100%', height: 200 }}>
              <ResponsiveContainer>
                <BarChart data={platforms} layout="vertical">
                  <CartesianGrid stroke={tk.border} strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: tk.muted, fontSize: 10 }}
                    allowDecimals={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: tk.muted, fontSize: 11 }}
                    width={80}
                  />
                  <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: tk.text }} cursor={{ fill: 'transparent' }} />
                  <Bar
                    dataKey="completed"
                    stackId="a"
                    name="Completed"
                    fill={tk.accent}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="other"
                    stackId="a"
                    name="Not completed"
                    fill={tk.border}
                    radius={[0, 4, 4, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="rowflex">
            {diffs.map((d) => (
              <span key={d.name} className="chip">
                <b>{d.count}</b> {d.name}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

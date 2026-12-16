import { Link } from 'react-router-dom';
import { APP_NAME } from '@cipherkeep/shared';
import { IconFlame, IconInfo } from '../../components/Icons';
import { MOOD_WORD, type Mood } from '../../lib/mood';
import type { DomainRow, Overview } from '../../lib/overview';
import { Constellation } from './Constellation';

/** "today", "yesterday" or "4 days ago", from the real days-since-activity (null when nothing was ever done). */
export function lastPractised(days: number | null | undefined): string {
  if (days === null || days === undefined) return 'Nothing practiced yet.';
  if (days <= 0) return 'Last practiced today.';
  if (days === 1) return 'Last practiced yesterday.';
  return `Last practiced ${days} days ago.`;
}

/** The one sentence under the state word. Every number in it comes from the overview. */
export function stateSentence(o: Overview): { due: string; overdue: string | null; last: string } {
  const { due, overdue } = o.study;
  return {
    due: due === 0 ? 'Nothing due.' : `${due} ${due === 1 ? 'card' : 'cards'} due${overdue > 0 ? ',' : '.'}`,
    overdue: overdue > 0 && due > 0 ? `${overdue} of them overdue.` : null,
    last: lastPractised(o.banner.threat.daysSinceActivity),
  };
}

/** What the callout says, or null when everything is fine (calm shows none). Encouraging, never a verdict. */
export function stateCallout(mood: Mood, o: Overview): { lead: string; rest: string } | null {
  const { overdue } = o.study;
  const days = o.banner.threat.daysSinceActivity;
  if (mood === 'attention') {
    return {
      lead:
        overdue > 0
          ? `${overdue} ${overdue === 1 ? 'card is' : 'cards are'} overdue.`
          : days
            ? `${days} days since your last session.`
            : 'A little time has passed.',
      rest: 'Short, regular sessions beat long gaps.',
    };
  }
  if (mood === 'alert') {
    return { lead: 'Cards left waiting fade from memory.', rest: 'One short session today starts to turn it around.' };
  }
  return null;
}

/** A domain's dot: its score band. The number is always shown next to it, so colour is never the only signal. */
export const domainBand = (score: number): 'ok' | 'attention' | 'alert' => (score >= 60 ? 'ok' : score >= 25 ? 'attention' : 'alert');

export function HomeHero({
  o,
  mood,
  empty,
  nothingToReview,
  hello,
}: {
  o: Overview;
  mood: Mood;
  empty: boolean;
  nothingToReview: boolean;
  hello: { hello: string; date: string };
}) {
  const sentence = stateSentence(o);
  const callout = empty ? null : stateCallout(mood, o);
  const pills: DomainRow[] = [...o.skillMap].sort((a, b) => b.score - a.score).slice(0, 5);
  return (
    <section className="card span-8 hero home-hero" aria-label="Overview">
      <Constellation domains={empty ? [] : o.skillMap} />
      <div className="home-hero-body">
        <div className="hero-kicker">
          {hello.hello} · {hello.date}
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
        {empty ? (
          <h1 className="hero-title">{`Welcome to ${APP_NAME}`}</h1>
        ) : (
          <h1 key={mood} className="t-state home-state">{MOOD_WORD[mood]}</h1>
        )}
        {!empty && (
          <p className="home-sentence">
            <span>{sentence.due}</span>
            {sentence.overdue && <> <em>{sentence.overdue}</em></>} <span>{sentence.last}</span>
          </p>
        )}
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
        {callout && (
          <div className="callout-state" role="note">
            <IconInfo />
            <span>
              <b>{callout.lead}</b> {callout.rest}
            </span>
          </div>
        )}
        <div className="home-actions">
          {nothingToReview ? (
            <>
              <Link className="btn primary lg" to="/notes">
                Add a note
              </Link>
              <Link className="btn lg" to="/study">
                Start review
              </Link>
            </>
          ) : (
            <>
              <Link className="btn primary lg" to="/study">
                Start review
              </Link>
              <Link className="btn lg" to="/notes">
                Add a note
              </Link>
            </>
          )}
          <Link className="btn lg" to="/questions">
            Open questions
          </Link>
        </div>
        <p className="home-helper">
          {nothingToReview ? 'Nothing is due, so a new note is the best next step.' : 'Start review opens today\'s due cards. A few minutes is enough.'}{' '}
          The other two are shortcuts.
        </p>
        {!empty && pills.length > 0 && (
          <ul className="home-pills" aria-label="Strongest domains">
            {pills.map((d) => (
              <li key={d.name} className={`dpill ${domainBand(d.score)}`}>
                <i aria-hidden="true" />
                {d.name} <b>{d.score}</b>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

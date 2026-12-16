// Safety net for the Modern Cyber redesign: Home must keep telling the truth about the app's state (threat level, cards
// due, empty library) whatever it looks like. These check what Home says today, with invented data. If a redesign
// changes a word on purpose, update the expectation in the same commit.
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Dashboard } from '../src/features/dashboard/Dashboard';
import { mockApi, renderApp } from './helpers';

type Level = 'LOW' | 'MODERATE' | 'ELEVATED' | 'HIGH';

/** A complete overview with only the parts these tests vary. */
function overview(over: { level?: Level; due?: number; newAvailable?: number; counts?: number; streak?: number } = {}) {
  const n = over.counts ?? 3;
  return {
    banner: {
      name: 'HQ',
      status: 'ACTIVE',
      mode: 'LEARNING',
      threat: {
        level: over.level ?? 'LOW',
        score: 0,
        daysSinceActivity: 0,
        streak: over.streak ?? 0,
        overdue: 0,
        explanation: `${over.level ?? 'LOW'} (score 0)`,
      },
    },
    counts: { commands: n, concepts: n, labs: n, projects: n, log: n, notes: n, snippets: n },
    kpis: {
      commandsMastered: 1,
      commandsTotal: n,
      conceptsStudied: 1,
      conceptsConfident: 0,
      labsCompleted: 0,
      labsTotal: n,
      activeProjects: 1,
    },
    mastery: [1, 1, 0, 1],
    labs: { byPlatform: {}, byStatus: {}, byDifficulty: {} },
    timePerWeek: [],
    streak: { current: over.streak ?? 0, longest: 5 },
    heatmap: { from: '2026-05-01', to: '2026-06-03', days: {} },
    study: {
      due: over.due ?? 7,
      overdue: 0,
      newAvailable: over.newAvailable ?? 2,
      newToday: 0,
      reviewedToday: 0,
      reviews30d: 0,
      retention30d: null,
      newPerDay: 10,
    },
    skillMap: [],
    skillTrend: [],
    recommendations: [],
    recent: [],
  };
}

const settings = { theme: 'dark', accent: '#38e8c6', density: 'comfortable' };

describe('Home states', () => {
  it.each<Level>(['LOW', 'MODERATE', 'ELEVATED', 'HIGH'])('shows the %s threat level, with its reason', async (level) => {
    mockApi({ '/stats/overview': overview({ level }), '/settings': settings });
    renderApp(<Dashboard />);
    const banner = await screen.findByLabelText('Status banner');
    expect(banner).toHaveTextContent(`Threat level: ${level}`);
    expect(banner).toHaveAttribute('title', `${level} (score 0)`);
  });

  it('shows how many cards are due and offers Start review as the main action', async () => {
    mockApi({ '/stats/overview': overview({ due: 12, newAvailable: 4 }), '/settings': settings });
    renderApp(<Dashboard />);
    expect(await screen.findByText('12')).toBeInTheDocument();
    expect(screen.getByText(/cards due · 4 new/)).toBeInTheDocument();
    const start = screen.getAllByRole('link', { name: 'Start review' });
    expect(start).toHaveLength(1);
    expect(start[0]).toHaveAttribute('href', '/study');
    // Add a note and Open questions are shortcuts beside the main action (Modern Cyber Home).
    expect(screen.getByRole('link', { name: 'Add a note' })).toHaveAttribute('href', '/notes');
    expect(screen.getByRole('link', { name: 'Open questions' })).toHaveAttribute('href', '/questions');
  });

  it('with nothing due and nothing new, the main action is to add a note', async () => {
    mockApi({ '/stats/overview': overview({ due: 0, newAvailable: 0 }), '/settings': settings });
    renderApp(<Dashboard />);
    expect(await screen.findByRole('link', { name: 'Add a note' })).toHaveAttribute('href', '/notes');
    expect(screen.getByRole('link', { name: 'Start review' })).toHaveAttribute('href', '/study');
    expect(screen.getByText('cards due')).toBeInTheDocument();
  });

  it('shows the streak, or says no streak has started', async () => {
    mockApi({ '/stats/overview': overview({ streak: 4 }), '/settings': settings });
    const first = renderApp(<Dashboard />);
    expect(await screen.findByText(/4-day streak/)).toBeInTheDocument();
    first.unmount();
    mockApi({ '/stats/overview': overview({ streak: 0 }), '/settings': settings });
    renderApp(<Dashboard />);
    expect(await screen.findByText(/No streak yet/)).toBeInTheDocument();
  });

  it('an empty library welcomes you and offers to import or start empty', async () => {
    mockApi({
      '/stats/overview': overview({ counts: 0, due: 0, newAvailable: 0 }),
      '/settings': settings,
    });
    renderApp(<Dashboard />);
    expect(await screen.findByRole('heading', { name: /^Welcome to / })).toBeInTheDocument();
    const start = screen.getByRole('region', { name: 'Get started' });
    expect(start).toHaveTextContent('Everything stays on this computer');
    expect(screen.getByRole('link', { name: 'Import my Notion export' })).toHaveAttribute('href', '/import');
    expect(screen.getByRole('link', { name: 'Start empty' })).toHaveAttribute('href', '/commands');
  });

  it('says so when the dashboard cannot load', async () => {
    mockApi({});
    const fetchFail = async () => new Response('nope', { status: 500 });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).fetch = fetchFail;
    renderApp(<Dashboard />);
    expect(await screen.findByText('Could not load the dashboard.')).toBeInTheDocument();
  });
});

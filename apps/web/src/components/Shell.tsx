import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { APP_NAME } from '@cipherkeep/shared';
import { useHotkeys } from '../lib/hotkeys';
import { useOverview } from '../lib/overview';
import { useLiveEvents, useMeta, useSaveSettings, useSettings } from '../lib/queries';
import { ErrorBoundary } from './ErrorBoundary';
import { SCREEN } from '../lib/copy';
import { useUI } from '../lib/store';
import { CommandEditor } from '../features/commands/CommandEditor';
import { AboutDialog } from './AboutDialog';
import { HelpDialog } from './HelpDialog';
import { zoomBy } from '../lib/zoom';
import {
  IconBook,
  IconCalendar,
  IconChevron,
  IconCode,
  IconEye,
  IconFlask,
  IconFolder,
  IconGear,
  IconGraph,
  IconStudy,
  IconHelp,
  IconHome,
  IconImport,
  IconMoon,
  IconNote,
  IconSearch,
  IconSun,
  IconTerminal,
} from './Icons';
import { Palette } from './Palette';
import { Toasts } from './Toasts';

/** The rail, in three groups: what you study with, what you build, and data. Counts come from /meta. */
const NAV_STUDY = [
  { to: '/', label: SCREEN.home, icon: <IconHome />, end: true },
  { to: '/study', label: SCREEN.review, icon: <IconStudy /> },
  { to: '/commands', label: SCREEN.commands, icon: <IconTerminal />, key: 'commands' },
  { to: '/concepts', label: SCREEN.concepts, icon: <IconBook />, key: 'concepts' },
  { to: '/notes', label: SCREEN.notes, icon: <IconNote />, key: 'notes' },
  { to: '/snippets', label: SCREEN.snippets, icon: <IconCode />, key: 'snippets' },
];
const NAV_BUILD = [
  { to: '/labs', label: SCREEN.labs, icon: <IconFlask />, key: 'labs' },
  { to: '/projects', label: SCREEN.projects, icon: <IconFolder />, key: 'projects' },
  { to: '/log', label: SCREEN.log, icon: <IconCalendar />, key: 'log' },
  { to: '/graph', label: SCREEN.graph, icon: <IconGraph /> },
  { to: '/questions', label: SCREEN.questions, icon: <IconHelp /> },
];
const NAV_DATA = [
  { to: '/import', label: SCREEN.importExport, icon: <IconImport /> },
  { to: '/settings', label: SCREEN.settings, icon: <IconGear /> },
];
type NavItem = { to: string; label: string; icon: JSX.Element; end?: boolean; key?: string };

/** The name of the current screen for the path in the top bar. */
function screenName(pathname: string): string {
  const first = pathname.split('/')[1] ?? '';
  const names: Record<string, string> = {
    '': SCREEN.home, study: SCREEN.review, commands: SCREEN.commands, concepts: SCREEN.concepts,
    labs: SCREEN.labs, projects: SCREEN.projects, log: SCREEN.log, notes: SCREEN.notes,
    snippets: SCREEN.snippets, questions: SCREEN.questions, graph: SCREEN.graph,
    import: SCREEN.importExport, settings: SCREEN.settings,
  };
  return names[first] ?? 'Page not found';
}

const RAIL_KEY = 'ck.rail';

export function Shell() {
  const { paletteOpen, setPalette, helpOpen, setHelp, editor, setEditor } = useUI();
  const meta = useMeta();
  const overview = useOverview();
  const nav = useNavigate();
  const loc = useLocation();
  const [about, setAbout] = useState<string | null>(null);
  // The rail is icons only until you open it; the choice is remembered on this computer (a layout preference, nothing else).
  const [railOpen, setRailOpen] = useState(() => {
    try {
      return localStorage.getItem(RAIL_KEY) === 'open';
    } catch {
      return false;
    }
  });
  const toggleRail = () =>
    setRailOpen((o) => {
      try {
        localStorage.setItem(RAIL_KEY, o ? 'closed' : 'open');
      } catch {
        /* storage unavailable: the rail just forgets */
      }
      return !o;
    });
  const renderNav = (items: NavItem[]) =>
    items.map((n) => (
      <NavLink key={n.to} to={n.to} end={n.end} aria-label={n.label} title={n.label}>
        {n.icon}
        <span>{n.label}</span>
        {n.key && meta.data && <span className="count">{meta.data.counts[n.key] ?? 0}</span>}
      </NavLink>
    ));
  const settings = useSettings();
  const save = useSaveSettings();
  useLiveEvents();
  const settingsRef = useRef(settings.data);
  settingsRef.current = settings.data;
  const saveRef = useRef(save.mutate);
  saveRef.current = save.mutate;

  const hotkeys = useMemo(
    () => ({
      'mod+k': () => setPalette(!useUI.getState().paletteOpen),
      '?': () => setHelp(true),
      'shift+?': () => setHelp(true),
      // Ctrl/Cmd+Shift+B toggles blur for screen sharing.
      'mod+b': (e: KeyboardEvent) => {
        if (!e.shiftKey || !settingsRef.current) return;
        const cur = settingsRef.current;
        saveRef.current({ ...cur, blurSensitive: !cur.blurSensitive });
      },
    }),
    [setPalette, setHelp],
  );
  useHotkeys(hotkeys);

  // Native menu (desktop app): navigate, open the palette, show help, start a new command.
  useEffect(
    () =>
      window.cipherkeep?.onMenu?.((action) => {
        if (action.startsWith('nav:')) nav(action.slice(4));
        else if (action === 'palette') setPalette(true);
        else if (action === 'help') setHelp(true);
        else if (action.startsWith('about:')) setAbout(action.slice(6));
        else if (action.startsWith('zoom-')) zoomBy(action);
        else if (action === 'new-command') {
          nav('/commands');
          setEditor({ mode: 'create' });
        }
      }),
    [nav, setPalette, setHelp, setEditor, setAbout],
  );

  const s = settings.data;
  const dark = document.documentElement.dataset.theme !== 'light';
  return (
    <div className={`app${railOpen ? ' rail-open' : ''}`}>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <aside className={`sidebar${railOpen ? ' open' : ''}`} aria-label="Primary">
        <div className="brand">
          <div className="brand-mark">ck</div>
          <span className="brand-name">{APP_NAME}</span>
        </div>
        <nav className="nav" aria-label="Screens">
          {renderNav(NAV_STUDY)}
          <hr />
          {renderNav(NAV_BUILD)}
        </nav>
        <nav className="nav sidebar-foot" aria-label="Data and settings">
          {renderNav(NAV_DATA)}
          <button
            className="rail-toggle"
            onClick={toggleRail}
            aria-expanded={railOpen}
            aria-label={railOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            title={railOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            <IconChevron />
            <span>Collapse</span>
          </button>
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <span className="path" aria-hidden="true">
            ~/cipherkeep/<b>{screenName(loc.pathname)}</b>
          </span>
          <span style={{ flex: 1 }} />
          <button className="cmdk" onClick={() => setPalette(true)} aria-label="Open command palette">
            <IconSearch />
            <span className="cmdk-label">Jump to or run…</span>
            <kbd>⌘K</kbd>
          </button>
          {overview.data && (
            <div
              className="status-pill"
              aria-label="Status banner"
              title={overview.data.banner.threat.explanation}
            >
              <span className="dot" aria-hidden="true" />
              <span>
                Status: <b>{overview.data.banner.status}</b> · Mode:{' '}
                <b>{overview.data.banner.mode}</b> · Threat level:{' '}
                <b className={`threat threat-${overview.data.banner.threat.level}`}>
                  {overview.data.banner.threat.level}
                </b>
              </span>
            </div>
          )}
          <button
            className="btn ghost icon"
            aria-label="Toggle sensitive-content blur"
            aria-pressed={!!s?.blurSensitive}
            title="Blur sensitive content (screen sharing)"
            onClick={() => s && save.mutate({ ...s, blurSensitive: !s.blurSensitive })}
          >
            <IconEye off={!!s?.blurSensitive} />
          </button>
          <button
            className="btn ghost icon"
            aria-label="Toggle light/dark theme"
            title="Toggle theme"
            onClick={() => s && save.mutate({ ...s, theme: dark ? 'light' : 'dark' })}
          >
            {dark ? <IconSun /> : <IconMoon />}
          </button>
          <button
            className="btn ghost icon"
            aria-label="Keyboard shortcuts"
            title="Shortcuts (?)"
            onClick={() => setHelp(true)}
          >
            <IconHelp />
          </button>
        </header>
        <main className="page" style={{ padding: 0, overflow: 'hidden' }} id="main" tabIndex={-1}>
          {/* A crash on one screen shows a message here and leaves the sidebar working. */}
          <ErrorBoundary resetKey={loc.pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
      {paletteOpen && <Palette onClose={() => setPalette(false)} />}
      {helpOpen && <HelpDialog onClose={() => setHelp(false)} />}
      {about !== null && <AboutDialog version={about} onClose={() => setAbout(null)} />}
      {editor && <CommandEditor editor={editor} onClose={() => setEditor(null)} />}
      <Toasts />
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { APP_NAME } from '@cipherkeep/shared';
import { useHotkeys } from '../lib/hotkeys';
import { applyMood, MOOD_WORD, moodOf, type Mood } from '../lib/mood';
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
  IconLogo,
  IconMenu,
  IconMoon,
  IconNote,
  IconSearch,
  IconSun,
  IconTerminal,
} from './Icons';
import { Palette } from './Palette';
import { Toasts } from './Toasts';

/** The sidebar, in groups: today, the library you study from, what you practice and build, and data. Counts come from /meta. */
const NAV_TODAY = [
  { to: '/', label: SCREEN.home, icon: <IconHome />, end: true },
  { to: '/study', label: SCREEN.review, icon: <IconStudy /> },
];
const NAV_STUDY = [
  { to: '/commands', label: SCREEN.commands, icon: <IconTerminal />, key: 'commands' },
  { to: '/concepts', label: SCREEN.concepts, icon: <IconBook />, key: 'concepts' },
  { to: '/notes', label: SCREEN.notes, icon: <IconNote />, key: 'notes' },
  { to: '/snippets', label: SCREEN.snippets, icon: <IconCode />, key: 'snippets' },
];
const NAV_BUILD = [
  { to: '/labs', label: SCREEN.labs, icon: <IconFlask />, key: 'labs' },
  { to: '/projects', label: SCREEN.projects, icon: <IconFolder />, key: 'projects' },
  { to: '/log', label: SCREEN.log, icon: <IconCalendar />, key: 'log' },
  { to: '/questions', label: SCREEN.questions, icon: <IconHelp /> },
  { to: '/graph', label: SCREEN.graph, icon: <IconGraph /> },
];
const NAV_DATA = [
  { to: '/import', label: SCREEN.importExport, icon: <IconImport /> },
  { to: '/settings', label: SCREEN.settings, icon: <IconGear /> },
];
type NavItem = { to: string; label: string; icon: JSX.Element; end?: boolean; key?: string };

/** The name of the current screen for the title in the top bar. */
function screenName(pathname: string): string {
  const first = pathname.split('/')[1] ?? '';
  const names: Record<string, string> = {
    '': SCREEN.home, study: SCREEN.review, commands: SCREEN.commands, concepts: SCREEN.concepts,
    labs: SCREEN.labs, projects: SCREEN.projects, log: SCREEN.log, notes: SCREEN.notes,
    snippets: SCREEN.snippets, questions: SCREEN.questions, graph: SCREEN.graph,
    import: SCREEN.importExport, settings: SCREEN.settings, gallery: 'Component library',
  };
  return names[first] ?? 'Page not found';
}

/** The sidebar group a screen belongs to, shown before its name in the top bar so you always know where you are. */
function screenGroup(pathname: string): string | null {
  const first = pathname.split('/')[1] ?? '';
  if (['commands', 'concepts', 'notes', 'snippets'].includes(first)) return 'Library';
  if (['labs', 'projects', 'log', 'questions', 'graph'].includes(first)) return 'Practice';
  if (['import', 'settings'].includes(first)) return 'Data';
  return null;
}

const RAIL_KEY = 'ck.rail';

/**
 * The state glow. When the mood changes, the new colour fades in while the old one fades out (about 500 ms, opacity only), then
 * the old layer is removed. Each layer carries its own data-state, so no colour is ever animated.
 */
function Ambient({ mood }: { mood: Mood }) {
  const [prev, setPrev] = useState<Mood | null>(null);
  const last = useRef(mood);
  useEffect(() => {
    if (last.current === mood) return;
    setPrev(last.current);
    last.current = mood;
    const t = window.setTimeout(() => setPrev(null), 600);
    return () => window.clearTimeout(t);
  }, [mood]);
  return (
    <>
      {prev && <div key={`out-${prev}`} className="ambient ambient-out" data-state={prev} aria-hidden="true" />}
      <div key={mood} className="ambient" data-state={mood} aria-hidden="true" />
    </>
  );
}

export function Shell() {
  const { paletteOpen, setPalette, helpOpen, setHelp, editor, setEditor } = useUI();
  const meta = useMeta();
  const overview = useOverview();
  // The ambient state follows the real threat level, never anything decorative (see lib/mood.ts).
  const mood = moodOf(overview.data?.banner.threat, {
    empty: overview.data ? Object.values(overview.data.counts).every((n) => n === 0) : false,
  });
  useEffect(() => {
    applyMood(mood);
  }, [mood]);
  const nav = useNavigate();
  const loc = useLocation();
  const [about, setAbout] = useState<string | null>(null);
  // The sidebar shows names until you collapse it to icons; the choice is remembered on this computer (layout only).
  const [railOpen, setRailOpen] = useState(() => {
    try {
      return localStorage.getItem(RAIL_KEY) !== 'closed';
    } catch {
      return true;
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
  // Narrow windows (the browser build on a phone or tablet) hide the sidebar behind a menu button, as a drawer.
  const [drawer, setDrawer] = useState(false);
  useEffect(() => setDrawer(false), [loc.pathname]);
  // Widening the window past the drawer breakpoint closes the drawer, so it never lingers behind the sidebar.
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const mq = matchMedia('(min-width: 641px)');
    const on = () => mq.matches && setDrawer(false);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);
  const toggleRailRef = useRef(toggleRail);
  toggleRailRef.current = toggleRail;
  const renderNav = (items: NavItem[]) =>
    items.map((n) => (
      <NavLink key={n.to} to={n.to} end={n.end} aria-label={n.label} data-tip={n.label} data-tip-side="right">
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
      '[': () => toggleRailRef.current(),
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
    <div className={`app${railOpen ? ' rail-open' : ''}${drawer ? ' drawer-open' : ''}`}>
      <Ambient mood={mood} />
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      {drawer && <div className="drawer-scrim" onClick={() => setDrawer(false)} aria-hidden="true" />}
      <aside id="sidebar" className={`sidebar${railOpen ? ' open' : ''}`} aria-label="Primary">
        <div className="brand">
          <div className="brand-mark">
            <IconLogo />
          </div>
          <span className="brand-name">{APP_NAME}</span>
        </div>
        <nav className="nav" aria-label="Screens">
          {renderNav(NAV_TODAY)}
          <div className="nav-group" aria-hidden="true">
            Library
          </div>
          {renderNav(NAV_STUDY)}
          <div className="nav-group" aria-hidden="true">
            Practice
          </div>
          {renderNav(NAV_BUILD)}
        </nav>
        <nav className="nav sidebar-foot" aria-label="Data and settings">
          {renderNav(NAV_DATA)}
          <button
            className="rail-toggle"
            onClick={toggleRail}
            aria-expanded={railOpen}
            aria-label={railOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            data-tip={railOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            data-tip-side="right"
          >
            <IconChevron />
            <span>Collapse</span>
          </button>
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <button
            className="btn ghost icon nav-toggle"
            aria-label="Open navigation"
            aria-controls="sidebar"
            aria-expanded={drawer}
            onClick={() => setDrawer((d) => !d)}
          >
            <IconMenu />
          </button>
          <nav className="crumb" aria-label="Location">
            {screenGroup(loc.pathname) && (
              <>
                <span className="group">{screenGroup(loc.pathname)}</span>
                <span className="sep" aria-hidden="true">
                  /
                </span>
              </>
            )}
            <b aria-current="page">{screenName(loc.pathname)}</b>
          </nav>
          <span className="state-chip" aria-label={`Current state: ${MOOD_WORD[mood].replace('.', '')}`}>
            <i className="mood-dot" aria-hidden="true" />
            {MOOD_WORD[mood].replace('.', '')}
          </span>
          <span className="u-fill" />
          <button className="cmdk" onClick={() => setPalette(true)} aria-label="Open command palette">
            <IconSearch />
            <span className="cmdk-label">Search or jump to…</span>
            <kbd>⌘K</kbd>
          </button>
          {overview.data && overview.data.study.due > 0 && (
            <NavLink className="due-pill" to="/study" data-tip="Cards waiting for review">
              <b>{overview.data.study.due}</b> due
            </NavLink>
          )}
          <span className="topbar-sep" aria-hidden="true" />
          <button
            className="btn ghost icon"
            aria-label="Toggle sensitive-content blur"
            aria-pressed={!!s?.blurSensitive}
            data-tip="Blur sensitive content"
            data-tip-align="end"
            onClick={() => s && save.mutate({ ...s, blurSensitive: !s.blurSensitive })}
          >
            <IconEye off={!!s?.blurSensitive} />
          </button>
          <button
            className="btn ghost icon"
            aria-label="Toggle light/dark theme"
            data-tip={dark ? 'Light theme' : 'Dark theme'}
            data-tip-align="end"
            onClick={() => s && save.mutate({ ...s, theme: dark ? 'light' : 'dark' })}
          >
            {dark ? <IconSun /> : <IconMoon />}
          </button>
          <button
            className="btn ghost icon"
            aria-label="Keyboard shortcuts"
            data-tip="Keyboard shortcuts (?)"
            data-tip-align="end"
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

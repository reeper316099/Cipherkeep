import { useRef } from 'react';

export type TabItem = { value: string; label: string; count?: number };

/**
 * A row of tabs that filter the list below them (they do not change the page). Left and right arrows move between
 * tabs, Home and End jump to the ends. `sub` draws the smaller second row used under a platform.
 */
export function Tabs({
  label,
  value,
  onChange,
  tabs,
  sub = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  tabs: TabItem[];
  sub?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onKey = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.value === value);
    const to =
      e.key === 'ArrowRight' ? (i + 1) % tabs.length
      : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length
      : e.key === 'Home' ? 0
      : e.key === 'End' ? tabs.length - 1
      : -1;
    if (to < 0) return;
    e.preventDefault();
    onChange(tabs[to]!.value);
    ref.current?.querySelectorAll<HTMLElement>('[role=tab]')[to]?.focus();
  };
  return (
    <div ref={ref} className={`tabs${sub ? ' sub' : ''}`} role="tablist" aria-label={label} onKeyDown={onKey}>
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={t.value === value}
          tabIndex={t.value === value ? 0 : -1}
          onClick={() => onChange(t.value)}
        >
          {t.label}
          {t.count !== undefined && <span className="count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

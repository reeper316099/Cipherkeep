import type { ReactNode } from 'react';
import { IconInbox } from './Icons';

/** A grey bar that pulses while data loads (a still bar for people who ask for less motion). */
export function Skeleton({ className = '' }: { className?: string }) {
  return <span className={`skeleton ${className}`.trim()} aria-hidden="true" />;
}

/** Placeholder rows for a list or panel that is still loading. Announces itself once, as a status. */
export function Loading({ rows = 4, label = 'Loading' }: { rows?: number; label?: string }) {
  return (
    <div className="skeleton-rows" role="status" aria-live="polite">
      <span className="sr-only">{label}…</span>
      <Skeleton className="title" />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className={i % 3 === 2 ? 'short' : ''} />
      ))}
    </div>
  );
}

/** What a list or page shows when there is nothing in it: say what it is, and what to do next. */
export function EmptyState({
  title,
  hint,
  icon,
  action,
}: {
  title: string;
  hint?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <span className="empty-icon" aria-hidden="true">
        {icon ?? <IconInbox />}
      </span>
      <h3>{title}</h3>
      {hint ? <p>{hint}</p> : null}
      {action}
    </div>
  );
}

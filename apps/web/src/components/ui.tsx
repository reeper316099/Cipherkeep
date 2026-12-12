import { forwardRef, type ChangeEvent, type ReactNode } from 'react';
import { IconAlert, IconInbox } from './Icons';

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

/** What a panel shows when it could not load or a step failed: say what happened in plain words, and offer a way out. */
export function ErrorState({
  title = 'Something went wrong',
  hint,
  action,
}: {
  title?: string;
  hint?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty error-state" role="alert">
      <span className="empty-icon" aria-hidden="true">
        <IconAlert />
      </span>
      <h3>{title}</h3>
      {hint ? <p>{hint}</p> : null}
      {action}
    </div>
  );
}

/**
 * A file picker that looks like the other buttons. The real <input type="file"> stays in the page (visually hidden), so
 * screen readers, the keyboard and tests all work with it; focus shows on the button.
 */
export const FileButton = forwardRef<
  HTMLInputElement,
  {
    label: string;
    ariaLabel?: string;
    accept?: string;
    disabled?: boolean;
    onPick: (file: File | undefined) => void;
  }
>(function FileButton({ label, ariaLabel, accept, disabled, onPick }, ref) {
  return (
    <label className={`btn file-btn${disabled ? ' disabled' : ''}`}>
      <input
        ref={ref}
        type="file"
        className="sr-only"
        accept={accept}
        aria-label={ariaLabel ?? label}
        disabled={disabled}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onPick(e.target.files?.[0])}
      />
      {label}
    </label>
  );
});

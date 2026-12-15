import { useUI } from '../lib/store';
import { IconAlert, IconCheck, IconInfo, IconX } from './Icons';

/** How long a toast stays (lib/store.ts dismisses it); the bar along the bottom counts down the same time. */
const life = (hasAction: boolean) => (hasAction ? 7000 : 2600);

/**
 * Notifications in the bottom-right corner. Each says what happened with an icon as well as a colour (success, error
 * or info), can carry one action such as Undo, and can be closed early.
 */
export function Toasts() {
  const toasts = useUI((s) => s.toasts);
  const dismiss = useUI((s) => s.dismiss);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => {
        const kind = t.kind ?? 'success';
        return (
          <div
            key={t.id}
            className={`toast ${kind}`}
            style={{ ['--toast-life' as string]: `${life(!!t.action)}ms` }}
          >
            <span className="toast-icon" aria-hidden="true">
              {kind === 'error' ? <IconAlert /> : kind === 'info' ? <IconInfo /> : <IconCheck />}
            </span>
            <span className="toast-text">{t.text}</span>
            {t.action && (
              <button
                className="btn sm"
                onClick={() => {
                  t.action!.run();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
            <button className="toast-close" aria-label="Dismiss notification" onClick={() => dismiss(t.id)}>
              <IconX />
            </button>
          </div>
        );
      })}
    </div>
  );
}

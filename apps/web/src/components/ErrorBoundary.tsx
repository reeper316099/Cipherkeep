import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorState } from './ui';

interface Props {
  children: ReactNode;
  /** When this changes (for example the route), the boundary tries to show the children again. */
  resetKey?: string;
}

/**
 * Catches a screen that crashes while rendering, so the window shows a calm message instead of going blank.
 * "Copy details" puts the technical message on the clipboard; nothing is sent anywhere.
 */
export class ErrorBoundary extends Component<Props, { error: Error | null; copied: boolean }> {
  override state = { error: null as Error | null, copied: false };

  static getDerivedStateFromError(error: Error) {
    return { error, copied: false };
  }

  override componentDidUpdate(prev: Props) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Deliberately no logging or reporting: Cipherkeep sends nothing off this computer.
  }

  private copy = async () => {
    const { error } = this.state;
    const text = `${error?.name}: ${error?.message}\n${error?.stack ?? ''}`.trim();
    try {
      await navigator.clipboard.writeText(text);
      this.setState({ copied: true });
    } catch {
      /* clipboard unavailable: the button simply does nothing */
    }
  };

  override render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="pad">
        <div className="card">
          <ErrorState
            title="This screen hit a problem"
            hint="Your library is not affected. Go back or reload the app. If it keeps happening, copy the details when you report it."
            action={
              <div className="rowflex" style={{ justifyContent: 'center' }}>
                <button className="btn primary" onClick={() => location.reload()}>
                  Reload
                </button>
                <button className="btn" onClick={() => void this.copy()}>
                  {this.state.copied ? 'Copied' : 'Copy details'}
                </button>
              </div>
            }
          />
        </div>
      </div>
    );
  }
}

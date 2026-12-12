import { Dialog } from './Dialog';
import { APP_NAME } from '@cipherkeep/shared';

/** The About window for Windows and Linux (macOS has its own in the application menu). */
export function AboutDialog({ version, onClose }: { version: string; onClose: () => void }) {
  return (
    <Dialog title={`About ${APP_NAME}`} onClose={onClose}>
      <div style={{ padding: '0 16px 16px', display: 'grid', gap: 8 }}>
        <div>
          <b>
            {APP_NAME} {version}
          </b>
        </div>
        <p className="muted" style={{ margin: 0 }}>
          Offline, local-first notes and practice for cybersecurity learning. MIT licensed. No telemetry and no
          accounts; your library stays on this computer.
        </p>
        <p className="faint" style={{ margin: 0 }}>
          Third-party licenses are listed in THIRD-PARTY-LICENSES.md in the project repository.
        </p>
      </div>
    </Dialog>
  );
}

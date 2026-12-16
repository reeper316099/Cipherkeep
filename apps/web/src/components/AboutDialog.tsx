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
        <p className="muted u-m0">
          Offline, local-first notes and practice for cybersecurity learning. MIT licensed. No telemetry and no
          accounts; your library stays on this computer.
        </p>
        <p className="muted u-m0">
          Home shows a state word, glow and constellation drawn from your own practice, never from anything else. Reduce
          effects in Settings turns the decoration off.
        </p>
        <p className="faint u-m0">
          Third-party licenses are listed in THIRD-PARTY-LICENSES.md in the project repository.
        </p>
      </div>
    </Dialog>
  );
}

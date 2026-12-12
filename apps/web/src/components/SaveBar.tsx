import { useEffect, useState } from 'react';
import { ConfirmDelete } from './ConfirmDelete';

export function SaveBar({
  dirty,
  saving,
  onSave,
  onRevert,
  onDelete,
  itemName = 'this item',
  extra,
}: {
  dirty: boolean;
  saving?: boolean;
  onSave(): void;
  onRevert(): void;
  onDelete?: () => void | Promise<void>;
  /** Named in the delete confirmation, for example the note's title. */
  itemName?: string;
  extra?: React.ReactNode;
}) {
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => dirty && e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);
  return (
    <div className="savebar">
      <button className="btn primary" onClick={onSave} disabled={!dirty || saving}>
        Save <kbd>⌘S</kbd>
      </button>
      <button className="btn" onClick={onRevert} disabled={!dirty}>
        Revert
      </button>
      {extra}
      {dirty && (
        <span className="dirty" role="status">
          ● unsaved changes
        </span>
      )}
      {onDelete && (
        <button className="btn danger" style={{ marginLeft: 'auto' }} onClick={() => setAsking(true)}>
          Delete
        </button>
      )}
      {asking && (
        <ConfirmDelete
          itemName={itemName}
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            void onDelete?.();
          }}
        />
      )}
    </div>
  );
}

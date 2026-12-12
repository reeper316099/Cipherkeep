import { Dialog } from './Dialog';

/**
 * Asks before something is deleted for good. Names the item and says plainly that it cannot be undone, and the
 * confirm button repeats the verb ("Delete"), so nobody confirms by habit. Esc and Cancel keep the item.
 */
export function ConfirmDelete({
  itemName,
  busy,
  onConfirm,
  onCancel,
}: {
  itemName: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Dialog
      title={`Delete ${itemName}?`}
      onClose={onCancel}
      footer={
        <>
          <button className="btn" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn danger" onClick={onConfirm} disabled={busy}>
            Delete
          </button>
        </>
      }
    >
      <p style={{ margin: 0, padding: '0 16px 16px' }} className="muted">
        This deletes {itemName} for good. It cannot be undone. Anything that links to it will lose that link.
      </p>
    </Dialog>
  );
}

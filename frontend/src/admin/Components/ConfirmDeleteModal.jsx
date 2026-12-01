import { useEffect, useRef } from "react";
import { HiTrash } from "react-icons/hi";

export default function ConfirmDeleteModal({
  itemName,
  itemType,
  isDeleting,
  onCancel,
  onConfirm,
}) {
  const cancelButtonRef = useRef(null);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    cancelButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isDeleting) {
        onCancelRef.current();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isDeleting]);

  return (
    <div
      className="admin-confirmation-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) {
          onCancel();
        }
      }}
    >
      <section
        className="admin-confirmation-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-confirmation-title"
        aria-describedby="admin-confirmation-description"
        aria-busy={isDeleting}
      >
        <div className="admin-confirmation-icon" aria-hidden="true">
          <HiTrash />
        </div>
        <h2 id="admin-confirmation-title">Delete {itemType}?</h2>
        <p id="admin-confirmation-description">
          Are you sure you want to delete <strong>{itemName}</strong>? This
          action cannot be undone.
        </p>
        <div className="admin-confirmation-actions">
          <button
            ref={cancelButtonRef}
            type="button"
            className="admin-confirmation-cancel"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="admin-confirmation-delete"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </button>
        </div>
      </section>
    </div>
  );
}

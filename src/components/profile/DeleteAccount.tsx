import { useState } from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import Spinner from "react-bootstrap/Spinner";
import { useAuth } from "../../auth/AuthContext";
import ErrorMessage from "../common/ErrorMessage";

/**
 * Deletes the account. Opens a dialog that asks the user to confirm, since the
 * account, ratings, bookmarks and search history cannot be restored.
 */
export default function DeleteAccount() {
  const { deleteAccount } = useAuth();

  const [show, setShow] = useState(false);
  /** Set when deleting fails; the account then still exists and the user stays logged in. */
  const [error, setError] = useState<unknown>(null);
  const [deleting, setDeleting] = useState(false);

  function open() {
    setError(null);
    setShow(true);
  }

  function close() {
    if (!deleting) setShow(false);
  }

  async function handleDelete() {
    setError(null);
    setDeleting(true);
    try {
      await deleteAccount(); // the user turns null, and RequireAuth redirects to /login
    } catch (err) {
      setError(err);
      setDeleting(false);
    }
  }

  return (
    <div>
      <hr className="my-5" />
      <h2 className="h4 mb-2 text-danger">Delete account</h2>
      <p className="text-body-secondary">
        Deletes your account with all your ratings, bookmarks and search history. This cannot be undone.
      </p>
      <Button variant="outline-danger" onClick={open}>
        Delete account
      </Button>

      <Modal show={show} onHide={close} centered>
        <Modal.Header closeButton={!deleting}>
          <Modal.Title>Delete account</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error !== null && <ErrorMessage error={error} />}
          <p className="mb-0">
            Are you sure you want to delete your account? Your ratings, bookmarks and search history
            will be deleted for good.
          </p>
        </Modal.Body>
        <Modal.Footer>
          {/* autoFocus: Enter or a quick click lands on the safe choice */}
          <Button variant="outline-secondary" onClick={close} disabled={deleting} autoFocus>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? <Spinner size="sm" animation="border" /> : "Delete account"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

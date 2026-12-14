import { useState, type SubmitEvent } from "react";
import Alert from "react-bootstrap/Alert";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import Spinner from "react-bootstrap/Spinner";
import { useAuth } from "../../auth/AuthContext";

/**
 * Deletes the account. Opens a dialog where the user types their username to
 * confirm, since the account, ratings and bookmarks cannot be restored.
 */
export default function DeleteAccount({ username }: { username: string }) {
  const { deleteAccount } = useAuth();

  const [show, setShow] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const confirmed = confirmation.trim() === username;

  function open() {
    setConfirmation("");
    setError(null);
    setShow(true);
  }

  function close() {
    if (!deleting) setShow(false);
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!confirmed) return;

    setError(null);
    setDeleting(true);
    try {
      await deleteAccount(); // the user turns null, and RequireAuth redirects to /login
    } catch {
      setError("Could not delete your account. Please try again.");
      setDeleting(false);
    }
  }

  return (
    <>
      <hr className="my-5" />
      <h2 className="h4 mb-2 text-danger">Delete account</h2>
      <p className="text-body-secondary">
        Deletes your account with all your ratings, bookmarks and search history. This cannot be undone.
      </p>
      <Button variant="outline-danger" onClick={open}>
        Delete account
      </Button>

      <Modal show={show} onHide={close} centered>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton={!deleting}>
            <Modal.Title>Delete your account?</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            <p>
              Your account, ratings, bookmarks and search history will be deleted for good.
            </p>
            <Form.Group controlId="deleteConfirmUsername">
              <Form.Label>
                Type <strong>{username}</strong> to confirm
              </Form.Label>
              <Form.Control
                type="text"
                autoComplete="off"
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                autoFocus
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={close} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="danger" type="submit" disabled={!confirmed || deleting}>
              {deleting ? <Spinner size="sm" animation="border" /> : "Delete account"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}

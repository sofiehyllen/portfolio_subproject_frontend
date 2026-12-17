/**
 * RatingButton: shows the logged-in user's rating of a title, and opens a
 * small window where they can give, change or remove it.
 *
 * When it mounts, the component asks the backend for the user's rating of the
 * title. The backend answers 404 when there is none, which here just means
 * "not rated", not an error.
 */
import { useEffect, useState, type SubmitEvent } from "react";
import { Button, Form, Modal } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router";
import { FaRegStar, FaStar } from "react-icons/fa";
import { getRating, rateTitle, removeRating } from "@api/ratings";
import { ApiError } from "@api/http";
import { useAuth } from "../../auth/AuthContext";
import { toUserRating } from "../../domain/mappers";
import { RATING_MAX, RATING_MIN } from "../../domain/validation";
import ErrorMessage from "../common/ErrorMessage";

/** The star values offered in the window: 1, 2, …, 10. */
const STARS = Array.from({ length: RATING_MAX - RATING_MIN + 1 }, (_, i) => RATING_MIN + i);

/**
 * @property onChange - Called after the rating was saved or removed, so the
 *                      page can fetch the title's new average.
 */
interface RatingButtonProps {
  titleId: string;
  onChange?: () => void;
}

/**
 * Asks the backend for the user's rating of the title.
 * @returns The rating, or `null` when the backend answers 404.
 * @throws {ApiError} When the request fails for any other reason.
 */
async function loadRating(userId: string, titleId: string): Promise<number | null> {
  try {
    return toUserRating(await getRating(userId, titleId)).rating;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null; // not rated
    throw err;
  }
}

/**
 * Shows a button: "Rate" or "Your rating: 8". Clicking it opens a window with
 * ten stars. Hovering previews a value, clicking a star picks it, and "Save"
 * sends it. "Remove" is shown only when the title is already rated. The
 * button is disabled until the current rating is known.
 *
 * One error covers loading and saving. It is shown in the window while the
 * window is open (a save or remove failed), and below the button otherwise
 * (loading failed; the button then stays disabled, so the window cannot open).
 */
export default function RatingButton({ titleId, onChange }: RatingButtonProps) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [rating, setRating] = useState<number | null | undefined>(undefined);
  /** Set when loading, saving or removing the rating fails. */
  const [error, setError] = useState<unknown>(null);

  const [show, setShow] = useState(false);
  /** The value picked in the window; 0 means nothing picked yet. */
  const [selected, setSelected] = useState(0);
  /** The star under the mouse, 0 when none. */
  const [hovered, setHovered] = useState(0);
  const [busy, setBusy] = useState(false);

  const userId = user?.id;

  // Ask for the user's rating of this title once the user is known.
  useEffect(() => {
    if (!userId) return;
    loadRating(userId, titleId)
      .then(setRating)
      .catch(err => setError(err));
  }, [userId, titleId]);

  /** Logged out never counts as rated, even if the state is left from before a logout. */
  const current = user ? rating ?? null : null;
  /** Unknown until login is checked and, if logged in, the backend has answered. */
  const loading = user === undefined || (!!user && rating === undefined);
  /** What the stars show: the hovered star while hovering, otherwise the picked one. */
  const shown = hovered || selected;

  /** Logged out: goes to the login page, which comes back here afterwards. Logged in: opens the window. */
  function handleOpen() {
    if (!userId) {
      navigate("/login", { state: { from: location } });
      return;
    }
    setSelected(current ?? 0);
    setHovered(0);
    setError(null);
    setShow(true);
  }

  /** Closes the window and drops an error from a failed save. Does nothing while a request
   * runs, so the window stays open until the backend has answered. */
  function handleClose() {
    if (busy) return;
    setError(null);
    setShow(false);
  }

  /**
   * Runs a save or remove request. On success the window closes and the page
   * is told. On failure the error is shown in the window, which stays open.
   */
  function run(change: Promise<number | null>) {
    setBusy(true);       // disables the buttons and keeps the window open until the request ends
    setError(null);      // clears an error from an earlier attempt
    change
      .then(next => {
        setRating(next);  // the button now shows "Your rating: next", or "Rate" when next is null
        setShow(false);   // closes the window
        onChange?.();     // tells the page; `?.` skips the call when no onChange was given
      })
      .catch(err => setError(err))             // shown in the window, which stays open
      .finally(() => setBusy(false));          // runs after success and failure alike, so the buttons never stay disabled
  }

  /** Saves the picked rating. A form, so pressing Enter also saves. */
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault(); // keep the browser from reloading the page
    if (!userId || selected === 0) return;
    run(rateTitle(userId, titleId, selected).then(dto => toUserRating(dto).rating));
  }

  function handleRemove() {
    if (!userId) return;
    run(removeRating(userId, titleId).then(() => null));
  }

  return (
    <div className="mb-3">
      <Button
        variant={current ? "secondary" : "outline-secondary"}
        onClick={handleOpen}
        disabled={loading}
        title={current ? "Change your rating" : "Rate this title"}
      >
        {current ? <FaStar /> : <FaRegStar />} {current ? `Your rating: ${current}` : "Rate"}
      </Button>
      {/* Below the button only while the window is closed; inside it, the window shows the error */}
      {error !== null && !show && <ErrorMessage error={error} className="small mt-2 mb-0" />}

      <Modal show={show} onHide={handleClose} centered>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>Your rating</Modal.Title>
          </Modal.Header>

          <Modal.Body className="text-center">
            {/* Leaving the row ends the preview, so the picked value shows again */}
            <div className="d-flex justify-content-center" onMouseLeave={() => setHovered(0)}>
              {STARS.map(value => (
                <Button
                  key={value}
                  variant="link"
                  className="p-1 text-warning"
                  onClick={() => setSelected(value)}
                  onMouseEnter={() => setHovered(value)}
                  disabled={busy}
                  aria-label={`${value} of ${RATING_MAX} stars`}
                  aria-pressed={selected === value}
                >
                  {value <= shown ? <FaStar size={24} /> : <FaRegStar size={24} />}
                </Button>
              ))}
            </div>
            <p className="fs-5 mt-2 mb-0" aria-live="polite">
              {shown ? <><strong>{shown}</strong><span className="text-body-secondary">/{RATING_MAX}</span></> : <span className="text-body-secondary">Pick a rating</span>}
            </p>
            {error !== null && <ErrorMessage error={error} className="small mt-3 mb-0" />}
          </Modal.Body>

          <Modal.Footer>
            {current !== null && (
              <Button variant="outline-danger" className="me-auto" onClick={handleRemove} disabled={busy}>
                Remove
              </Button>
            )}
            <Button variant="outline-secondary" onClick={handleClose} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={busy || selected === 0 || selected === current}>
              Save
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}
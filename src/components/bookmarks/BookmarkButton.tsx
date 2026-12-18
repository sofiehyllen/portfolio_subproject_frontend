/**
 * BookmarkButton: shows whether the logged-in user has bookmarked a title or a
 * person, and lets them bookmark it or remove the bookmark with one click.
 *
 * Part of the presentation layer. Whether the title or person is bookmarked
 * involves a rule (the backend's 404 means "not bookmarked"), so the
 * component goes through `domain/services/bookmarks.ts`.
 */
import { useEffect, useState } from "react";
import { Button } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router";
import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import { useAuth } from "../../auth/AuthContext";
import type { Bookmark } from "../../domain/models";
import { addBookmark, hasBookmark, removeBookmark } from "../../domain/services/bookmarks";
import ErrorMessage from "../common/ErrorMessage";

/**
 * @property kind - What to bookmark: `title` or `person`.
 * @property id   - The tconst or nconst of the title or person.
 */
interface BookmarkButtonProps {
  kind: Bookmark["kind"];
  id: string;
}

/**
 * Shows a toggle button: "Bookmark" or "Bookmarked". It is disabled until the
 * current state is known and while a request runs. If a request fails, the
 * error is shown below the button and the state is left as it was.
 */
export default function BookmarkButton({ kind, id }: BookmarkButtonProps) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  /** `undefined` until the backend has answered. */
  const [bookmarked, setBookmarked] = useState<boolean | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  /** Set when loading, adding or removing the bookmark fails. */
  const [error, setError] = useState<unknown>(null);

  const userId = user?.id;

  // Ask whether this title or person is bookmarked once the user is known.
  useEffect(() => {
    if (!userId) return;
    hasBookmark(kind, userId, id)
      .then(setBookmarked)
      .catch(err => setError(err));
  }, [kind, userId, id]);

  /** Logged out never counts as bookmarked, even if the state is left from before a logout. */
  const isBookmarked = !!user && bookmarked === true;
  /** Unknown until login is checked and, if logged in, the backend has answered. */
  const loading = user === undefined || (!!user && bookmarked === undefined);

  /**
   * Logged out: goes to the login page, which comes back here afterwards.
   * Logged in: adds the bookmark, or removes it if it exists.
   */
  function handleClick() {
    if (!userId) {
      navigate("/login", { state: { from: location } });
      return;
    }
    setBusy(true);
    setError(null);
    const change = isBookmarked ? removeBookmark(kind, userId, id) : addBookmark(kind, userId, id);
    change
      .then(() => setBookmarked(!isBookmarked))
      .catch(err => setError(err))
      .finally(() => setBusy(false));
  }

  return (
    <div className="mb-3">
      <Button
        variant={isBookmarked ? "secondary" : "outline-secondary"}
        onClick={handleClick}
        disabled={busy || loading}
        aria-pressed={isBookmarked}
        title={isBookmarked ? "Remove bookmark" : "Add bookmark"}
      >
        {isBookmarked ? <FaBookmark /> : <FaRegBookmark />} {isBookmarked ? "Bookmarked" : "Bookmark"}
      </Button>
      {error !== null && <ErrorMessage error={error} className="small mt-2 mb-0" />}
    </div>
  );
}
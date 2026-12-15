/**
 * BookmarkButton: shows whether the logged-in user has bookmarked a title or a
 * person, and lets them bookmark it or remove the bookmark with one click.
 *
 * Part of the presentation layer. Reading, creating and removing a bookmark
 * are single requests with no rules of their own, so the component calls
 * `api/bookmarks.ts` directly, without a service in between, like
 * `BookmarksList` does.
 *
 * When it mounts, the component asks the backend for the user's bookmark of
 * this title or person. The backend answers 404 when there is none, which
 * here just means "not bookmarked", not an error.
 */
import { useEffect, useState } from "react";
import { Button } from "react-bootstrap";
import { Link, useLocation } from "react-router";
import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import {
  addPersonBookmark, addTitleBookmark, getPersonBookmark, getTitleBookmark,
  removePersonBookmark, removeTitleBookmark,
} from "@api/bookmarks";
import { ApiError } from "@api/http";
import { useAuth } from "../../auth/AuthContext";
import type { Bookmark } from "../../domain/models";

/**
 * @property kind - What to bookmark: `title` or `person`.
 * @property id   - The tconst or nconst of the title or person.
 */
interface BookmarkButtonProps {
  kind: Bookmark["kind"];
  id: string;
}

/**
 * Asks the backend whether the user has bookmarked the title or person.
 * @returns `true` when bookmarked, `false` when the backend answers 404.
 * @throws {ApiError} When the request fails for any other reason.
 */
async function loadBookmarked(kind: Bookmark["kind"], userId: string, id: string): Promise<boolean> {
  try {
    if (kind === "title") await getTitleBookmark(userId, id);
    else await getPersonBookmark(userId, id);
    return true;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return false; // no bookmark
    throw err;
  }
}

/** Creates one bookmark of the given kind. */
function addBookmark(kind: Bookmark["kind"], userId: string, id: string): Promise<void> {
  if (kind === "title") return addTitleBookmark(userId, id);
  return addPersonBookmark(userId, id);
}

/** Removes one bookmark of the given kind. */
function removeBookmark(kind: Bookmark["kind"], userId: string, id: string): Promise<void> {
  if (kind === "title") return removeTitleBookmark(userId, id);
  return removePersonBookmark(userId, id);
}

/**
 * Shows a toggle button for a logged-in user ("Bookmark" / "Bookmarked"), and
 * a link to the login page for anyone else. The button is disabled until the
 * current state is known and while a request runs. If a request fails, the
 * error is shown below the button and the state is left as it was.
 */
export default function BookmarkButton({ kind, id }: BookmarkButtonProps) {
  const { user } = useAuth();
  const location = useLocation();
  /** `undefined` until the backend has answered. */
  const [bookmarked, setBookmarked] = useState<boolean | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const userId = user?.id;

  // Ask whether this title or person is bookmarked once the user is known.
  // Must run before the early returns below, since hooks cannot be conditional.
  useEffect(() => {
    if (!userId) return;
    loadBookmarked(kind, userId, id)
      .then(setBookmarked)
      .catch(err => setError(err.message));
  }, [kind, userId, id]);

  // Login state not checked yet: show nothing rather than the wrong button.
  if (user === undefined) return null;

  // Not logged in: send the user to the login page and back here afterwards.
  // A Link styled as a button, since it navigates rather than acts.
  if (user === null) {
    return (
      <div className="mb-3">
        <Link
          to="/login"
          state={{ from: location, message: "Log in to bookmark titles and persons." }}
          className="btn btn-outline-secondary"
        >
          <FaRegBookmark /> Log in to bookmark
        </Link>
      </div>
    );
  }

  /** Adds the bookmark, or removes it if it exists, and shows the new state. */
  function handleClick() {
    if (!userId || bookmarked === undefined) return;
    setBusy(true);
    setError(null);
    const change = bookmarked ? removeBookmark(kind, userId, id) : addBookmark(kind, userId, id);
    change
      .then(() => setBookmarked(!bookmarked))
      .catch(err => setError(err.message))
      .finally(() => setBusy(false));
  }

  return (
    <div className="mb-3">
      <Button
        variant={bookmarked ? "secondary" : "outline-secondary"}
        onClick={handleClick}
        disabled={busy || bookmarked === undefined}
        aria-pressed={bookmarked ?? false}
        title={bookmarked ? "Remove bookmark" : "Add bookmark"}
      >
        {bookmarked ? <FaBookmark /> : <FaRegBookmark />} {bookmarked ? "Bookmarked" : "Bookmark"}
      </Button>
      {error && <p className="text-danger small mt-1 mb-0">{error}</p>}
    </div>
  );
}
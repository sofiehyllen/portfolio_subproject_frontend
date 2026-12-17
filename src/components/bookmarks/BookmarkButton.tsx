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
import { useLocation, useNavigate } from "react-router";
import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import {
  addPersonBookmark, addTitleBookmark, getPersonBookmark, getTitleBookmark,
  removePersonBookmark, removeTitleBookmark,
} from "@api/bookmarks";
import { ApiError } from "@api/http";
import { useAuth } from "../../auth/AuthContext";
import type { Bookmark } from "../../domain/models";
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
    loadBookmarked(kind, userId, id)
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
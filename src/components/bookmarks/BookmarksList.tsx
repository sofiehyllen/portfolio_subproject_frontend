/**
 * BookmarksList: shows the logged-in user's bookmarks of one kind, one page at a time.
 *
 * Part of the presentation layer. Fetching bookmarks is a plain read with no
 * rules, so the component calls `api/bookmarks.ts` directly, without a service
 * in between, and maps the DTOs to `Bookmark` models.
 *
 */
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getPersonBookmarks, getTitleBookmarks, removePersonBookmark, removeTitleBookmark } from "@api/bookmarks";
import { useAuth } from "../../auth/AuthContext";
import { toPage, toPersonBookmark, toTitleBookmark } from "../../domain/mappers";
import type { Bookmark, Page } from "../../domain/models";
import { usePageParam } from "../../hooks/usePageParam";
import Pagination from "../common/Pagination";
import ErrorMessage from "../common/ErrorMessage";
import { Button, Table } from "react-bootstrap";
import { pageNumber } from "../../domain/paging";
import { FaRegTrashAlt } from "react-icons/fa";

/**
 * @property kind  - Which bookmarks to list: `title` or `person`.
 * @property limit - Bookmarks per page; defaults to 10.
 */
interface BookmarksListProps {
  kind: Bookmark["kind"];
  limit?: number;
}

/** Fetches one page of bookmarks of the given kind and maps it to domain models. */
async function loadBookmarks(kind: Bookmark["kind"], userId: string, offset: number, limit: number): Promise<Page<Bookmark>> {
  if (kind === "title") return toPage(await getTitleBookmarks(userId, { offset, limit }), toTitleBookmark);
  return toPage(await getPersonBookmarks(userId, { offset, limit }), toPersonBookmark);
}

/** Removes one bookmark of the given kind. */
function removeBookmark(bookmark: Bookmark, userId: string): Promise<void> {
  if (bookmark.kind === "title") return removeTitleBookmark(userId, bookmark.id);
  return removePersonBookmark(userId, bookmark.id);
}

/**
 * Lists the logged-in user's bookmarked titles or persons, newest first, each
 * linking to its page. The current page is kept in the URL (`?titlesPage=2`
 * or `?personsPage=2`), so both lists on the bookmarks page can be paged
 * independently. Shows an error message if loading or removing fails.
 */
export default function BookmarksList({ kind, limit: pageSize = 10 }: BookmarksListProps) {
  const { user } = useAuth();
  const { offset, limit, setPage } = usePageParam(pageSize, `${kind}sPage`);
  const [page, setPageData] = useState<Page<Bookmark> | null>(null);
  /** Set when loading the list or removing an item fails; shown in place of the
   *  list while there is none yet, and above it otherwise. */
  const [error, setError] = useState<unknown>(null);
  /** Bumped after a removal, so the effect fetches the current page again. */
  const [reloads, setReloads] = useState(0);
  /** The bookmark being removed right now, so its button can be disabled. */
  const [removingId, setRemovingId] = useState<string | null>(null);

  const userId = user?.id;

  // Fetch the page whenever the kind, user or page changes, or after a removal.
  // Nothing is fetched until the user is known.
  useEffect(() => {
    if (!userId) return;
    loadBookmarks(kind, userId, offset, limit)
      .then(p => { setPageData(p); setError(null); })
      .catch(err => setError(err));
  }, [kind, userId, offset, limit, reloads]);

  if (!page) return error !== null ? <ErrorMessage error={error} /> : <p>Loading…</p>;
  if (page.items.length === 0) return <p>No bookmarks yet.</p>;

  /** The frontend route of the bookmarked title or person. */
  const pathOf = (b: Bookmark) => (b.kind === "title" ? `/titles/${b.id}` : `/persons/${b.id}`);

  /**
   * Removes a bookmark and updates the list. The button is disabled while the
   * request runs; if it fails, the error is shown and the list is left as is.
   */
  function handleRemove(b: Bookmark) {
    if (!userId || !page) return;
    setRemovingId(b.id);
    removeBookmark(b, userId)
      .then(() => {
        setError(null);
        // Removing the only bookmark on a later page would leave it empty,
        // so go one page back. Otherwise fetch this page again, so the
        // numbering and paging stay right and the next bookmark moves up.
        if (page.items.length === 1 && page.offset > 0) setPage(pageNumber(page) - 1);
        else setReloads(n => n + 1);
      })
      .catch(err => setError(err))
      .finally(() => setRemovingId(null));
  }

  return (
    <div>
      {error !== null && <ErrorMessage error={error} />}
      <Table striped hover responsive>
        <thead>
          <tr>
            <th className="text-muted">#</th>
            <th>{kind === "title" ? "Title" : "Name"}</th>
            <th className="text-end">Date</th>
            <th className="col-remove">
              <span className="visually-hidden">Remove</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {page.items.map((b, i) => (
            <tr key={b.id}>
              <td className="text-muted">{page.offset + i + 1}</td>
              <td><Link to={pathOf(b)}>{b.name}</Link></td>
              <td className="text-end text-muted">{b.createdAt.toLocaleDateString()}</td>
              <td className="text-end">
                <Button
                  variant="link"
                  className="p-1"
                  onClick={() => handleRemove(b)}
                  disabled={removingId === b.id}
                  aria-label={`Remove ${b.name} from bookmarks`}
                  title="Remove bookmark"
                >
                  <FaRegTrashAlt />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
      <Pagination page={page} onPageChange={setPage} />
    </div>
  );
}

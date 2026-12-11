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
import { getPersonBookmarks, getTitleBookmarks } from "@api/bookmarks";
import { useAuth } from "../../auth/AuthContext";
import { toPage, toPersonBookmark, toTitleBookmark } from "../../domain/mappers";
import type { Bookmark, Page } from "../../domain/models";
import { usePageParam } from "../../hooks/usePageParam";
import Pagination from "../common/Pagination";
import { Table } from "react-bootstrap";

interface BookmarksListProps {
  kind: Bookmark["kind"];
  limit?: number;
}

/** Fetches one page of bookmarks of the given kind and maps it to domain models. */
async function loadBookmarks(kind: Bookmark["kind"], userId: string, offset: number, limit: number): Promise<Page<Bookmark>> {
  if (kind === "title") return toPage(await getTitleBookmarks(userId, { offset, limit }), toTitleBookmark);
  return toPage(await getPersonBookmarks(userId, { offset, limit }), toPersonBookmark);
}

/**
 * Lists the logged-in user's bookmarked titles or persons, newest first, each
 * linking to its page. The current page is kept in the URL (`?titlesPage=2`
 * or `?personsPage=2`), so both lists on the bookmarks page can be paged
 * independently. Shows the error message instead if loading fails.
 */
function BookmarksList({ kind, limit: pageSize = 10 }: BookmarksListProps) {
  const { user } = useAuth();
  const { offset, limit, setPage } = usePageParam(pageSize, `${kind}sPage`);
  const [page, setPageData] = useState<Page<Bookmark> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const userId = user?.id;

  useEffect(() => {
    if (!userId) return; // RequireAuth normally makes sure someone is logged in
    loadBookmarks(kind, userId, offset, limit)
      .then(p => { setPageData(p); setError(null); })
      .catch(err => setError(err.message));
  }, [kind, userId, offset, limit]);

  if (error) return <p>{error}</p>;
  if (!page) return <p>Loading…</p>;
  if (page.items.length === 0) return <p>No bookmarks yet.</p>;

  const pathOf = (b: Bookmark) => (b.kind === "title" ? `/titles/${b.id}` : `/persons/${b.id}`);

  return (
    <div>
      <Table striped hover responsive>
        <thead>
          <tr>
            <th className="text-muted">#</th>
            <th>{kind === "title" ? "Title" : "Name"}</th>
            <th className="text-end">Date</th>
          </tr>
        </thead>
        <tbody>
          {page.items.map((b, i) => (
            <tr key={b.id}>
              <td className="text-muted">{page.offset + i + 1}</td>
              <td><Link to={pathOf(b)}>{b.name}</Link></td>
              <td className="text-end text-muted">{b.createdAt.toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <Pagination page={page} onPageChange={setPage} />
    </div>
  );
}

export default BookmarksList;
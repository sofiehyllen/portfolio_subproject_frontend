/**
 * RatingsList: shows the logged-in user's ratings, one page at a time.
 *
 * Part of the presentation layer. Fetching ratings is a plain read with no
 * rules, so the component calls `api/ratings.ts` directly and maps the DTOs
 * to `Rating` models. Removing one goes through the rating service, like
 * `RatingButton`.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Button, Table } from "react-bootstrap";
import { FaRegTrashAlt, FaStar } from "react-icons/fa";
import { getRatings } from "@api/ratings";
import { useAuth } from "../../auth/AuthContext";
import { toPage, toRating } from "../../domain/mappers";
import type { Page, Rating } from "../../domain/models";
import { pageNumber } from "../../domain/paging";
import { removeRating } from "../../domain/services/ratings";
import { usePageParam } from "../../hooks/usePageParam";
import Pagination from "../common/Pagination";
import ErrorMessage from "../common/ErrorMessage";

interface RatingsListProps {
  limit?: number;
}

/**
 * Lists the logged-in user's rated titles, newest change first, each linking
 * to its page. The current page is kept in the URL (`?page=2`). Shows an
 * error message if loading or removing fails.
 */
export default function RatingsList({ limit: pageSize = 10 }: RatingsListProps) {
  const { user } = useAuth();
  const { offset, limit, setPage } = usePageParam(pageSize);
  const [page, setPageData] = useState<Page<Rating> | null>(null);
  /** Set when loading the list or removing an item fails; shown in place of the
   *  list while there is none yet, and above it otherwise. */
  const [error, setError] = useState<unknown>(null);
  /** Bumped after a removal, so the effect fetches the current page again. */
  const [reloads, setReloads] = useState(0);
  /** The rating being removed right now, so its button can be disabled. */
  const [removingId, setRemovingId] = useState<string | null>(null);

  const userId = user?.id;

  // Fetch the page whenever the user or page changes, or after a removal.
  // Nothing is fetched until the user is known.
  useEffect(() => {
    if (!userId) return;
    getRatings(userId, { offset, limit })
      .then(dto => { setPageData(toPage(dto, toRating)); setError(null); })
      .catch(err => setError(err));
  }, [userId, offset, limit, reloads]);

  if (!page) return error !== null ? <ErrorMessage error={error} /> : <p>Loading…</p>;
  if (page.items.length === 0) return <p>No ratings yet.</p>;

  /**
   * Removes a rating and updates the list. The button is disabled while the
   * request runs - if it fails, the error is shown and the list is left as is.
   */
  function handleRemove(r: Rating) {
    if (!userId || !page) return;
    setRemovingId(r.id);
    removeRating(userId, r.id)
      .then(() => {
        setError(null);
        // Removing the only rating on a later page would leave it empty,
        // so go one page back. Otherwise fetch this page again.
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
            <th>Title</th>
            <th>Your rating</th>
            <th className="text-end">Date</th>
            <th>
              <span className="visually-hidden">Remove</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {page.items.map((r, i) => (
            <tr key={r.id}>
              <td className="text-muted">{page.offset + i + 1}</td>
              <td><Link to={`/titles/${r.id}`}>{r.primaryTitle}</Link></td>
              <td>
                <FaStar size={20} className="text-warning pb-1" aria-hidden="true" /> {r.rating}
                <span className="text-muted">/10</span>
              </td>
              <td className="text-end text-muted">{r.lastChange.toLocaleDateString()}</td>
              <td className="text-end">
                <Button
                  variant="link"
                  className="p-1"
                  onClick={() => handleRemove(r)}
                  disabled={removingId === r.id}
                  aria-label={`Remove your rating of ${r.primaryTitle}`}
                  title="Remove rating"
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
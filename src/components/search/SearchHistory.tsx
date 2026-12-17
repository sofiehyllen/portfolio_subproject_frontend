/**
 * SearchHistory: a small table of the logged-in user's latest searches.
 */
import { useEffect, useState } from "react";
import { Button, Table } from "react-bootstrap";
import { FaRegTrashAlt } from "react-icons/fa";
import { clearSearchHistory, getSearchHistory, removeSearchHistoryEntry } from "@api/searchHistory";
import { toPage, toSearchHistoryEntry } from "../../domain/mappers";
import type { Page, SearchHistoryEntry } from "../../domain/models";
import { offsetOf, pageNumber } from "../../domain/paging";
import Pagination from "../common/Pagination";
import ErrorMessage from "../common/ErrorMessage";

/**
 * @property userId - The logged-in user's uconst; render this only for a logged-in user.
 * @property limit  - Searches per page; defaults to 10.
 */
interface SearchHistoryProps {
  userId: string;
  limit?: number;
}

/**
 * Shows the newest searches of the logged-in user, each with its date and a
 * button that deletes it, plus a button that clears the whole history.
 * Shows an error message if loading or deleting fails.
 *
 * The history is fetched when the component mounts, not after each search:
 * a new search shows up the next time the search page is opened or reloaded.
 *
 * The current page is kept in component state, not in the URL: every new
 * search replaces the search page's URL, which would reset the page anyway,
 * and a URL change must not fetch the history again.
 */
export default function SearchHistory({ userId, limit = 10 }: SearchHistoryProps) {
  /** The 1-based page number being shown. */
  const [pageNo, setPageNo] = useState(1);
  const [page, setPageData] = useState<Page<SearchHistoryEntry> | null>(null);
  /** Set when loading or deleting fails; shown above the table, or alone while
   *  there is no table yet. */
  const [error, setError] = useState<unknown>(null);
  /** Bumped after a deletion, so the effect fetches the history again. */
  const [reloads, setReloads] = useState(0);
  /** The entry being deleted right now, or "all" while clearing; disables the buttons. */
  const [removingId, setRemovingId] = useState<string | null>(null);

  // Fetch on mount, whenever the user or the page changes, and after a deletion.
  useEffect(() => {
    getSearchHistory(userId, { limit, offset: offsetOf(pageNo, limit) })
      .then(dto => { setPageData(toPage(dto, toSearchHistoryEntry)); setError(null); })
      .catch(err => setError(err));
  }, [userId, limit, pageNo, reloads]);

  /**
   * Runs a deletion, then shows `nextPage` (fetching it again if it is the
   * current page). On failure the error is shown and the table is left as is.
   */
  function runRemoval(id: string, removal: Promise<void>, nextPage: number) {
    setRemovingId(id);
    removal
      .then(() => {
        setError(null);
        if (nextPage === pageNo) setReloads(n => n + 1);
        else setPageNo(nextPage);
      })
      .catch(err => setError(err))
      .finally(() => setRemovingId(null));
  }

  function handleRemove(entry: SearchHistoryEntry) {
    if (!page) return;
    // Removing the only entry on a later page would leave it empty, so go one page back.
    // Otherwise fetch this page again, so the next entry moves up.
    const nextPage = page.items.length === 1 && page.offset > 0 ? pageNumber(page) - 1 : pageNo;
    runRemoval(entry.id, removeSearchHistoryEntry(userId, entry.id), nextPage);
  }

  function handleClear() {
    runRemoval("all", clearSearchHistory(userId), 1);
  }

  return (
    <section aria-labelledby="search-history-heading" className="border rounded p-3">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h2 id="search-history-heading" className="h6 mb-0">Recent searches</h2>
        {page && page.items.length > 0 && (
          <Button variant="link" size="sm" className="p-0 small" onClick={handleClear} disabled={removingId !== null}>
            Clear all
          </Button>
        )}
      </div>

      {error !== null && <ErrorMessage error={error} className="small" />}
      {!page && error === null && <p className="small">Loading…</p>}
      {page && page.items.length === 0 && <p className="small text-muted">No searches yet.</p>}

      {page && page.items.length > 0 && (
        <>
          <Table size="sm" striped hover responsive className="small mb-3">
            <thead>
              <tr>
                <th>Search</th>
                <th className="text-end">Date</th>
                <th className="col-remove">
                  <span className="visually-hidden">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {page.items.map(entry => (
                <tr key={entry.id}>
                  <td className="text-break">{entry.search}</td>
                  <td className="text-end text-muted text-nowrap">{entry.createdAt.toLocaleDateString()}</td>
                  <td className="text-end">
                    <Button
                      variant="link"
                      className="p-0 lh-1"
                      onClick={() => handleRemove(entry)}
                      disabled={removingId !== null}
                      aria-label={`Remove "${entry.search}" from search history`}
                      title="Remove search"
                    >
                      <FaRegTrashAlt size={12} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination page={page} onPageChange={setPageNo} />
        </>
      )}
    </section>
  );
}
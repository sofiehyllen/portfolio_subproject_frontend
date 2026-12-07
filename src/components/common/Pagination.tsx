import BsPagination from "react-bootstrap/Pagination";
import type { Page } from "../../domain/models";
import { pageCount, pageNumber, pageWindow } from "../../domain/paging";
import "./Pagination.css";

interface PaginationProps {
  /** The page currently shown. Only the paging fields are used, so any `Page` works. */
  page: Page<unknown>;
  /** Called with the 1-based page number the user picked. */
  onPageChange: (page: number) => void;
  /** How many neighbours to show on each side of the current page. */
  span?: number;
}

/**
 * First/previous/next/last buttons with numbered pages in between, e.g.
 * `« ‹ 1 … 4 [5] 6 … 40 › »`, styled with React Bootstrap. Display only: it
 * does not fetch, and it does not know what the list contains. Renders nothing
 * when there is only one page.
 */
function Pagination({ page, onPageChange, span = 1 }: PaginationProps) {
  const current = pageNumber(page);
  const count = pageCount(page);

  if (count <= 1) return null;

  return (
    <nav aria-label="Pagination">
      <BsPagination className="fixed-width-pagination">
        <BsPagination.First className="pagination-arrow" disabled={!page.hasPrevious} onClick={() => onPageChange(1)} />
        <BsPagination.Prev className="pagination-arrow" disabled={!page.hasPrevious} onClick={() => onPageChange(current - 1)} />

        {pageWindow(current, count, span).map((n, i) =>
          n === "gap" ? (
            <BsPagination.Ellipsis key={`gap-${i}`} disabled />
          ) : (
            <BsPagination.Item key={n} active={n === current} onClick={() => onPageChange(n)}>
              {n}
            </BsPagination.Item>
          ),
        )}

        <BsPagination.Next className="pagination-arrow" disabled={!page.hasNext} onClick={() => onPageChange(current + 1)} />
        <BsPagination.Last className="pagination-arrow" disabled={!page.hasNext} onClick={() => onPageChange(count)} />
      </BsPagination>
    </nav>
  );
}

export default Pagination;



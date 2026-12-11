import BsPagination from "react-bootstrap/Pagination";
import type { Page } from "../../domain/models";
import { pageCount, pageNumber } from "../../domain/paging";
import "./Pagination.css";

interface PaginationProps {
  /** The page currently shown. Only the paging fields are used, so any `Page` works. */
  page: Page<unknown>;
  /** Called with the 1-based page number the user picked. */
  onPageChange: (page: number) => void;
}

/**
 * The first page, previous arrow, current page, next arrow and last page, e.g.
 * `1 ‹ [5] › 40`, styled with React Bootstrap. The first/last button is left
 * out when it is the current page. Display only: it does not fetch, and it does
 * not know what the list contains. Renders nothing when there is only one page.
 */
function Pagination({ page, onPageChange }: PaginationProps) {
  const current = pageNumber(page);
  const count = pageCount(page);

  if (count <= 1) return null;

  return (
    <nav aria-label="Pagination">
      <BsPagination className="fixed-width-pagination justify-content-center">
        {current !== 1 && <BsPagination.Item onClick={() => onPageChange(1)}>{1}</BsPagination.Item>}

        <BsPagination.Prev className="pagination-arrow" disabled={!page.hasPrevious} onClick={() => onPageChange(current - 1)} />

        <BsPagination.Item active>{current}</BsPagination.Item>

        <BsPagination.Next className="pagination-arrow" disabled={!page.hasNext} onClick={() => onPageChange(current + 1)} />

        {current !== count && <BsPagination.Item onClick={() => onPageChange(count)}>{count}</BsPagination.Item>}
      </BsPagination>
    </nav>
  );
}

export default Pagination;

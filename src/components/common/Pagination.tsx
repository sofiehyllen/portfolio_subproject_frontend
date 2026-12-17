import { useRef } from "react";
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
 *
 * Changing page scrolls back to the start of the list, so the user sees the
 * new page from its first item. The list is the element the bar is placed in
 * (its parent), so place the bar directly in the list's wrapper. If the start
 * of the list is already in view, nothing scrolls.
 */
function Pagination({ page, onPageChange }: PaginationProps) {
  const navRef = useRef<HTMLElement>(null);
  const current = pageNumber(page);
  const count = pageCount(page);

  /** Scrolls to the start of the list if it is above the view, then changes page. */
  function goTo(pageNo: number) {
    const list = navRef.current?.parentElement;
    if (list && list.getBoundingClientRect().top < 0) {
      list.scrollIntoView({ block: "start", behavior: "smooth" });
    }
    onPageChange(pageNo);
  }

  if (count <= 1) return null;

  return (
    <nav aria-label="Pagination" ref={navRef}>
      <BsPagination className="fixed-width-pagination justify-content-center">
        {current !== 1 && <BsPagination.Item onClick={() => goTo(1)}>{1}</BsPagination.Item>}

        <BsPagination.Prev className="pagination-arrow" disabled={!page.hasPrevious} onClick={() => goTo(current - 1)} />

        <BsPagination.Item active>{current}</BsPagination.Item>

        <BsPagination.Next className="pagination-arrow" disabled={!page.hasNext} onClick={() => goTo(current + 1)} />

        {current !== count && <BsPagination.Item onClick={() => goTo(count)}>{count}</BsPagination.Item>}
      </BsPagination>
    </nav>
  );
}

export default Pagination;
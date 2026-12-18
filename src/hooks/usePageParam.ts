import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { offsetOf } from "../domain/paging";

/**
 * Keeps the current page number in the URL (`?page=3`), so refresh, the back
 * button and shared links all land on the same page.
 *
 * Page 1 is left out of the URL to keep it clean. Missing or invalid values
 * (`?page=abc`, `?page=0`) count as page 1. Other query parameters, such as
 * filters, are kept when the page changes.
 *
 * @param limit - Page size to request.
 * @param param - Name of the query parameter. Give each list its own name when
 *                one page shows several paged lists, defaults to "page".
 * @returns The current page, the `offset`/`limit` to pass to the request, and `setPage`.
 */
export function usePageParam(limit = 20, param = "page") {
  const [searchParams, setSearchParams] = useSearchParams();

  const raw = Number(searchParams.get(param));
  const page = Number.isInteger(raw) && raw >= 1 ? raw : 1;

  const setPage = useCallback(
    (n: number) => {
      setSearchParams(prev => {
        const next = new URLSearchParams(prev);
        if (n <= 1) next.delete(param);
        else next.set(param, String(n));
        return next;
      });
    },
    [setSearchParams, param],
  );

  return { page, limit, offset: offsetOf(page, limit), setPage };
}

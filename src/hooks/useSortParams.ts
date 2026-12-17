import { useCallback } from "react";
import { useSearchParams } from "react-router";
import type { TitleBrowseParams } from "@api/contracts";

export type TitleSort = NonNullable<TitleBrowseParams["sort"]>;
export type SortOrder = NonNullable<TitleBrowseParams["order"]>;

export const TITLE_SORTS: readonly TitleSort[] = ["title", "year", "rating", "votes", "runtime"];
const ORDERS: readonly SortOrder[] = ["asc", "desc"];

/**
 * Keeps the sort field and order in the URL (`?sort=rating&order=desc`), like
 * `usePageParam` does for the page, so refresh, the back button and shared
 * links keep the same sorting.
 *
 * Missing or unknown values fall back to the defaults. Changing the sort or
 * order goes back to page 1, since the old page number means nothing in the
 * new ordering. Other query parameters are kept.
 *
 * @param defaultSort - Sort used when the URL has none; `undefined` lets the API decide.
 * @param defaultOrder - Order used when the URL has none; `undefined` lets the API decide.
 * @returns The current `sort` and `order`, and `setSort`.
 */
export function useSortParams(defaultSort?: TitleSort, defaultOrder?: SortOrder) {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawSort = searchParams.get("sort");
  const rawOrder = searchParams.get("order");
  const sort = TITLE_SORTS.find(s => s === rawSort) ?? defaultSort;
  const order = ORDERS.find(o => o === rawOrder) ?? defaultOrder;

  const setSort = useCallback(
    (nextSort: TitleSort | undefined, nextOrder: SortOrder | undefined) => {
      setSearchParams(prev => {
        const next = new URLSearchParams(prev);
        if (nextSort) next.set("sort", nextSort);
        else next.delete("sort");
        if (nextOrder) next.set("order", nextOrder);
        else next.delete("order");
        next.delete("page");
        return next;
      }); // only the query string changes, so Layout keeps the scroll position
    },
    [setSearchParams],
  );

  return { sort, order, setSort };
}

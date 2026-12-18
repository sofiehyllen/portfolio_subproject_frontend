/**
 * Paging helpers: pure functions that convert between the UI's page numbers
 * and the backend's offset/limit.
 *
 * The UI and the URL (`?page=3`) use 1-based page numbers; the backend's list
 * endpoints take and return `offset` and `limit`. These functions do the
 * conversion, so no component has to do the math. They are used by
 * `Pagination`, `usePageParam` and the lists that remove items from a page.
 */

import type { Page } from "./models";

/**
 * The 1-based number of the page a `Page` represents.
 * @param p - A page as returned by `toPage()`.
 * @returns E.g. `3` for offset 40 and limit 20.
 */
export const pageNumber = (p: Page<unknown>) => Math.floor(p.offset / p.limit) + 1;

/**
 * How many pages the list has in total. At least 1, so an empty list is
 * still "page 1 of 1".
 * @param p - A page as returned by `toPage()`.
 * @returns E.g. `3` for 41 items and limit 20.
 */
export const pageCount = (p: Page<unknown>) => Math.max(1, Math.ceil(p.total / p.limit));

/**
 * The offset to ask the backend for, given a 1-based page number.
 * @param page  - The page number, e.g. from the URL.
 * @param limit - The page size.
 * @returns E.g. `40` for page 3 and limit 20.
 */
export const offsetOf = (page: number, limit: number) => (page - 1) * limit;
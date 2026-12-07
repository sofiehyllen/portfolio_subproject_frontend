/**
 * Paging helpers: pure functions for working with a `Page`.
 *
 * The UI thinks in 1-based page numbers; the backend thinks in offset/limit.
 * These functions convert between the two, so no component has to do the math.
 */

import type { Page } from "./models";

/** The 1-based number of the page a `Page` represents. */
// "Which page am I on?"
export const pageNumber = (p: Page<unknown>) => Math.floor(p.offset / p.limit) + 1;

/** How many pages there are in total (at least 1, so an empty list still has "page 1 of 1"). */
export const pageCount = (p: Page<unknown>) => Math.max(1, Math.ceil(p.total / p.limit));

/** The offset to request for a 1-based page number. */
// "What offset do I ask the backend for?"
export const offsetOf = (page: number, limit: number) => (page - 1) * limit;

/** Inclusive range of numbers, e.g. `range(3, 5)` → `[3, 4, 5]`. */
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/**
 * The page numbers to show, with gaps for the skipped ranges.
 *
 * Always returns the same number of slots (`2 * span + 5`, so 7 by default)
 * once there are enough pages, so the bar keeps its width and the arrows do
 * not move while paging. A gap never hides just one page; that page is shown
 * instead.
 *
 * @param current - The current page (1-based).
 * @param count   - The total number of pages.
 * @param span    - How many neighbours to show on each side of the current page.
 * @returns For 40 pages: page 1 → `[1, 2, 3, 4, 5, "gap", 40]`,
 *          page 5 → `[1, "gap", 4, 5, 6, "gap", 40]`,
 *          page 40 → `[1, "gap", 36, 37, 38, 39, 40]`.
 */
export function pageWindow(current: number, count: number, span = 1): (number | "gap")[] { // "Which buttons do I show?"
  const slots = 2 * span + 5; // first + gap + neighbours + current + neighbours + gap + last
  if (count <= slots) return range(1, count);

  const page = Math.min(Math.max(current, 1), count); // keep out-of-range pages inside the bar
  const edge = slots - 2; // pages shown next to first/last when one gap is enough

  if (page - span <= 3) return [...range(1, edge), "gap", count];
  if (page + span >= count - 2) return [1, "gap", ...range(count - edge + 1, count)];
  return [1, "gap", ...range(page - span, page + span), "gap", count];
}

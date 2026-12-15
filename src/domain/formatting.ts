/**
 * Formatting helpers: pure functions that turn backend values into display text.
 * Shared by the title and person pages, so both show categories the same way.
 */

/** Turns a category like `production_designer` into `Production designer`. */
export function formatCategory(category: string): string {
  const text = category.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
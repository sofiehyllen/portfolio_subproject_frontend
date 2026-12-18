/**
 * Formatting helpers: pure functions that turn backend values into display text.
 * Shared by the title and person pages and the person lists, so categories
 * and title types look the same everywhere.
 */

/** Turns a category like `production_designer` into `Production designer`. */
export function formatCategory(category: string): string {
  const text = category.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Display names for IMDb's title types. */
const TITLE_TYPE_LABELS: Record<string, string> = {
  movie:        "Movie",
  short:        "Short",
  tvMovie:      "TV Movie",
  tvSeries:     "TV Series",
  tvMiniSeries: "TV Mini Series",
  tvEpisode:    "TV Episode",
  tvSpecial:    "TV Special",
  tvShort:      "TV Short",
  tvPilot:      "TV Pilot",
  video:        "Video",
  videoGame:    "Video Game",
};

/**
 * Turns a title type like `tvMiniSeries` into `TV Mini Series`. A type not in
 * the list is split at its capital letters, e.g. `fooBar` → `Foo Bar`, so the
 * raw database value is never shown.
 */
export function formatTitleType(titleType: string): string {
  const label = TITLE_TYPE_LABELS[titleType];
  if (label) return label;
  const words = titleType.replace(/([a-z])([A-Z])/g, "$1 $2");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
/** What the text search can look for: titles, all persons, or actors only.
 * Also used at runtime, e.g. to check a value from the URL. */
export const SEARCH_TYPES = ["titles", "persons", "actors"] as const;
/** What a text search looks for: `titles`, `persons` or `actors`. */
export type SearchType = typeof SEARCH_TYPES[number];

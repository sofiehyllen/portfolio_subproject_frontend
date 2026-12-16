import { request, toQueryString } from "./http";
import type { Paged, PageRequest, RelatedWordDto } from "./contracts";

/**
 * Fetches the words most associated with the titles that match all the given words.
 * @param words  - 1–10 words.
 * @param params - Paging (`limit`, `offset`).
 * @throws {ApiError} When the request fails, e.g. `400` for too many words.
 */
export function getRelatedWords(words: string[], params: PageRequest = {}): Promise<Paged<RelatedWordDto>> {
  return request(`/api/related-words${toQueryString({ words: words.join(","), ...params })}`);
}
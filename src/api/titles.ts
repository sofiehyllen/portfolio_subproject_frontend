import { request, toQueryString } from "./http";
import type { Paged, TitleBrowseParams, TitleDto, TitleSearchParams, TitleSummaryDto } from "./contracts";

/**
 * Fetches one page of titles.
 * @param params - Paging (`limit`, `offset`) and optional filters.
 * @returns The titles as sent by the backend.
 * @throws {ApiError} When the request fails.
 */
export function getTitles(params: TitleBrowseParams = {}): Promise<Paged<TitleDto>> {
  return request(`/api/titles${toQueryString(params)}`);
}

/**
 * Searches titles whose title, original title or plot contains the text.
 * The backend logs the search for a logged-in user (first page only).
 * @param params - The search text plus paging.
 * @returns The matching titles as sent by the backend, ordered by id.
 * @throws {ApiError} When the request fails, e.g. 400 for a blank text.
 */
export function searchTitles(params: TitleSearchParams): Promise<Paged<TitleSummaryDto>> {
  return request(`/api/titles${toQueryString(params)}`);
}

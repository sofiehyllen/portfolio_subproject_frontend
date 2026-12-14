import { request, toQueryString } from "./http";
import type { Paged, SimilarMovieDto, TitleBrowseParams, TitleDetailDto, TitleDto } from "./contracts";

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
 * Fetches one title with its genres and credits.
 * @param id - The title's tconst, e.g. `tt0068646`.
 * @returns The title as sent by the backend.
 * @throws {ApiError} When the request fails, e.g. `404` for an unknown title.
 */
export function getTitle(id: string): Promise<TitleDetailDto> {
  return request(`/api/titles/${encodeURIComponent(id)}`);
}

/**
 * Fetches one page of movies sharing genres with a title.
 * @param id     - The title's tconst.
 * @param params - Paging (`limit`, `offset`).
 * @returns The similar movies as sent by the backend.
 * @throws {ApiError} When the request fails.
 */
export function getSimilarTitles(
  id: string,
  params: { limit?: number; offset?: number } = {},
): Promise<Paged<SimilarMovieDto>> {
  return request(`/api/titles/${id}/similar${toQueryString(params)}`);
}
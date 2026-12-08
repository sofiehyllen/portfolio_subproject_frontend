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

/** Searches titles in one of the three search modes. */
export function searchTitles(params: TitleSearchParams): Promise<Paged<TitleSummaryDto>> {
  const query = new URLSearchParams();
  if (params.limit !== undefined) query.set("limit", String(params.limit));
  if (params.offset !== undefined) query.set("offset", String(params.offset));

  switch (params.mode) {
    case "text":
      query.set("text", params.text);
      break;
    case "keywords":
      query.set("keywords", params.keywords.join(","));
      if (params.match) query.set("match", params.match);
      break;
    case "advanced":
      for (const field of ["title", "plot", "character", "person"] as const) {
        const value = params[field]?.trim();
        if (value) query.set(field, value);
      }
      break;
  }
  return request(`/api/titles${toQueryString(params)}`);
}

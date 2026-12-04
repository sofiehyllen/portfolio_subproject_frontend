import { request } from "./http";
import type { Paged, TitleDto } from "./contracts";

/**
 * Fetches the first page of titles.
 * @returns The titles as sent by the backend.
 * @throws {ApiError} When the request fails.
 */
export function getTitles(): Promise<Paged<TitleDto>> {
  return request<Paged<TitleDto>>("/api/titles");
}
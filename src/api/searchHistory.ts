/**
 * Search history endpoints: the logged-in user's logged searches.
 *
 * The backend logs a search itself when a logged-in user searches titles
 * (first page only), so the frontend only reads and deletes entries.
 * Every endpoint is guarded by the backend: it answers 401 without a valid
 * token and 403 when `userId` is not the logged-in user.
 */
import type { PageRequest, Paged, UserSearchHistoryDto } from "./contracts";
import { request, toQueryString } from "./http";

/**
 * Fetches one page of the user's search history, newest first.
 * @param userId - The user's uconst.
 * @param params - Paging (`limit`, `offset`).
 * @returns The entries as sent by the backend.
 * @throws {ApiError} When the request fails.
 */
export function getSearchHistory(userId: string, params: PageRequest = {}): Promise<Paged<UserSearchHistoryDto>> {
  return request(`/api/users/${encodeURIComponent(userId)}/search-history${toQueryString(params)}`);
}

/**
 * Deletes one entry from the user's search history.
 * @param userId  - The user's uconst.
 * @param entryId - The sconst of the entry.
 * @throws {ApiError} 404 when the user has no such entry.
 */
export function removeSearchHistoryEntry(userId: string, entryId: string): Promise<void> {
  return request<void>(
    `/api/users/${encodeURIComponent(userId)}/search-history/${encodeURIComponent(entryId)}`,
    { method: "DELETE" },
  );
}

/**
 * Deletes the user's entire search history. Clearing an empty history also succeeds.
 * @param userId - The user's uconst.
 * @throws {ApiError} When the request fails.
 */
export function clearSearchHistory(userId: string): Promise<void> {
  return request<void>(`/api/users/${encodeURIComponent(userId)}/search-history`, { method: "DELETE" });
}
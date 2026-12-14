/**
 * Bookmark endpoints: the logged-in user's bookmarked titles and persons.
 *
 * Every endpoint is guarded by the backend: it answers 401 without a valid
 * token and 403 when `userId` is not the logged-in user.
 */
import type { PageRequest, Paged, UserBookmarkPersonDto, UserBookmarkTitleDto } from "./contracts";
import { request, toQueryString } from "./http";

/**
 * Fetches one page of the user's title bookmarks, newest first.
 * @param userId - The user's uconst.
 * @param params - Paging (`limit`, `offset`).
 * @returns The bookmarks as sent by the backend.
 * @throws {ApiError} When the request fails.
 */
export function getTitleBookmarks(userId: string, params: PageRequest = {}): Promise<Paged<UserBookmarkTitleDto>> {
  return request(`/api/users/${userId}/bookmarks/titles${toQueryString(params)}`);
}

/**
 * Fetches one page of the user's person bookmarks, newest first.
 * @param userId - The user's uconst.
 * @param params - Paging (`limit`, `offset`).
 * @returns The bookmarks as sent by the backend.
 * @throws {ApiError} When the request fails.
 */
export function getPersonBookmarks(userId: string, params: PageRequest = {}): Promise<Paged<UserBookmarkPersonDto>> {
  return request(`/api/users/${userId}/bookmarks/persons${toQueryString(params)}`);
}

/**
 * Removes one of the user's title bookmarks.
 * @param userId  - The user's uconst.
 * @param titleId - The tconst of the bookmarked title.
 * @throws {ApiError} 404 when the user has not bookmarked the title.
 */
export function removeTitleBookmark(userId: string, titleId: string): Promise<void> {
  return request<void>(`/api/users/${userId}/bookmarks/titles/${titleId}`, { method: "DELETE" });
}

/**
 * Removes one of the user's person bookmarks.
 * @param userId   - The user's uconst.
 * @param personId - The nconst of the bookmarked person.
 * @throws {ApiError} 404 when the user has not bookmarked the person.
 */
export function removePersonBookmark(userId: string, personId: string): Promise<void> {
  return request<void>(`/api/users/${userId}/bookmarks/persons/${personId}`, { method: "DELETE" });
}
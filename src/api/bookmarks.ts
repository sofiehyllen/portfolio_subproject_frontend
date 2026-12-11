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
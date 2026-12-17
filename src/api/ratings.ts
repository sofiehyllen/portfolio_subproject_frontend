/**
 * Rating endpoints: the logged-in user's ratings of titles.
 *
 * Every endpoint is guarded by the backend: it answers 401 without a valid
 * token and 403 when `userId` is not the logged-in user.
 */
import type { PageRequest, Paged, RatingHistoryDto, UserRatingDto } from "./contracts";
import { request, toQueryString } from "./http";

/**
 * Fetches one page of the user's rating history: active ratings only,
 * newest change first.
 * @param userId - The user's uconst.
 * @param params - Paging (`limit`, `offset`).
 * @returns The ratings as sent by the backend.
 * @throws {ApiError} When the request fails.
 */
export function getRatings(userId: string, params: PageRequest = {}): Promise<Paged<RatingHistoryDto>> {
  return request(`/api/users/${userId}/ratings${toQueryString(params)}`);
}

/**
 * Fetches the user's active rating of one title.
 * @param userId  - The user's uconst.
 * @param titleId - The tconst of the title.
 * @returns The rating as sent by the backend.
 * @throws {ApiError} 404 when the user has not rated the title.
 */
export function getRating(userId: string, titleId: string): Promise<UserRatingDto> {
  return request(`/api/users/${userId}/ratings/${titleId}`);
}

/**
 * Creates or changes the user's rating of a title. The backend answers 201
 * for a new rating and 200 for a changed one; both return the stored rating.
 * @param userId  - The user's uconst.
 * @param titleId - The tconst of the title.
 * @param rating  - An integer from 1 to 10.
 * @returns The rating as stored by the backend.
 * @throws {ApiError} 400 when the rating is not 1–10, 404 when no such title exists.
 */
export function rateTitle(userId: string, titleId: string, rating: number): Promise<UserRatingDto> {
  return request(`/api/users/${userId}/ratings/${titleId}`, {
    method: "PUT",
    body: JSON.stringify({ rating }),
  });
}

/**
 * Removes the user's rating of a title (a soft delete on the backend, which
 * also takes the vote out of the title's average).
 * @param userId  - The user's uconst.
 * @param titleId - The tconst of the rated title.
 * @throws {ApiError} 404 when the user has no active rating of the title.
 */
export function removeRating(userId: string, titleId: string): Promise<void> {
  return request<void>(`/api/users/${userId}/ratings/${titleId}`, { method: "DELETE" });
}
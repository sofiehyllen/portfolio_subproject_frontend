/**
 * Rating services: the logged-in user's rating of one title, and giving,
 * changing or removing it.
 *
 * Only operations with rules, several backend calls or errors the user must
 * see get a service. Plain reads (the rating history) go straight to `api/`
 * and are mapped with `domain/mappers.ts` by the caller.
 *
 * The rule here: the backend answers 404 when the user has not rated the
 * title. That is not an error but the answer "not rated", and this service is
 * the only place that knows it.
 */
import { ApiError } from "@api/http";
import * as ratingsApi from "@api/ratings";
import { toUserRating } from "../mappers";

/**
 * Gets the user's rating of the title.
 * @param userId  - The user's uconst.
 * @param titleId - The tconst.
 * @returns The rating, or `null` when the user has not rated the title.
 * @throws {ApiError} When the request fails for any other reason than 404.
 */
export async function getUserRating(userId: string, titleId: string): Promise<number | null> {
  try {
    return toUserRating(await ratingsApi.getRating(userId, titleId)).rating;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null; // not rated
    throw err;
  }
}

/**
 * Gives or changes the user's rating of the title.
 * @param userId  - The user's uconst.
 * @param titleId - The tconst.
 * @param rating  - The rating, 1–10.
 * @returns The rating as the backend saved it.
 * @throws {ApiError} When the request fails.
 */
export async function rateTitle(userId: string, titleId: string, rating: number): Promise<number> {
  return toUserRating(await ratingsApi.rateTitle(userId, titleId, rating)).rating;
}

/**
 * Removes the user's rating of the title.
 * @param userId  - The user's uconst.
 * @param titleId - The tconst.
 * @throws {ApiError} When the request fails, e.g. 404 when the title is not rated.
 */
export function removeRating(userId: string, titleId: string): Promise<void> {
  return ratingsApi.removeRating(userId, titleId);
}
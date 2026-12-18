/**
 * Bookmark services: whether the logged-in user has bookmarked a title or a
 * person, and bookmarking or unbookmarking it.
 *
 * Only operations with rules, several backend calls or errors the user must
 * see get a service. Plain reads (the list of bookmarks) go straight to `api/`
 * and are mapped with `domain/mappers.ts` by the caller.
 *
 * The rule here: the backend answers 404 when the user has no bookmark of the
 * title or person. That is not an error but the answer "not bookmarked", and
 * this service is the only place that knows it. The service also picks the
 * right endpoint for a title or a person, so the caller only passes `kind`.
 */
import * as bookmarksApi from "@api/bookmarks";
import { ApiError } from "@api/http";
import type { Bookmark } from "../models";

/**
 * Tells whether the user has bookmarked the title or person.
 * @param kind   - `title` or `person`.
 * @param userId - The user's uconst.
 * @param id     - The tconst or nconst.
 * @returns `true` when bookmarked, `false` when not.
 * @throws {ApiError} When the request fails for any other reason than 404.
 */
export async function hasBookmark(kind: Bookmark["kind"], userId: string, id: string): Promise<boolean> {
  try {
    if (kind === "title") await bookmarksApi.getTitleBookmark(userId, id);
    else await bookmarksApi.getPersonBookmark(userId, id);
    return true;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return false; // no bookmark
    throw err;
  }
}

/**
 * Bookmarks the title or person. Bookmarking it again changes nothing.
 * @param kind   - `title` or `person`.
 * @param userId - The user's uconst.
 * @param id     - The tconst or nconst.
 * @throws {ApiError} When the request fails.
 */
export function addBookmark(kind: Bookmark["kind"], userId: string, id: string): Promise<void> {
  if (kind === "title") return bookmarksApi.addTitleBookmark(userId, id);
  return bookmarksApi.addPersonBookmark(userId, id);
}

/**
 * Removes the user's bookmark of the title or person.
 * @param kind   - `title` or `person`.
 * @param userId - The user's uconst.
 * @param id     - The tconst or nconst.
 * @throws {ApiError} When the request fails, e.g. 404 when there is no bookmark.
 */
export function removeBookmark(kind: Bookmark["kind"], userId: string, id: string): Promise<void> {
  if (kind === "title") return bookmarksApi.removeTitleBookmark(userId, id);
  return bookmarksApi.removePersonBookmark(userId, id);
}
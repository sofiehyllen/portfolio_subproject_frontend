/**
 * TMDB: access to The Movie Database, used for pictures of persons and for
 * title posters the backend does not have (or whose URL no longer works).
 *
 * The backend has no pictures of persons, so the frontend fetches them from
 * TMDB directly. A person is looked up by its IMDb id (nconst), which gives the
 * TMDB id; the TMDB id gives the person's profile images. A title is looked up
 * by its IMDb id (tconst), and `/find` already includes its poster path.
 *
 */
import { ApiError, fetchOrThrow, readJson } from "./http";

const TMDB_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

/** The result of `/find/{imdbId}?external_source=imdb_id`. */
export interface TmdbFindDto {
  person_results: TmdbFindPersonDto[];
  movie_results: TmdbFindTitleDto[];
  tv_results: TmdbFindTitleDto[];
}

/** A title in the result of `/find`. Only the fields the app uses. */
export interface TmdbFindTitleDto {
  poster_path: string | null;
}

/** Poster sizes, from images.poster_sizes in TMDB's GET /configuration. */
export type PosterSize = "w92" | "w154" | "w185" | "w342" | "w500" | "w780" | "original";

/** A person in the result of `/find`. Only the fields the app uses. */
export interface TmdbFindPersonDto {
  id: number;
}

/** The result of `/person/{id}/images`. */
export interface TmdbPersonImagesDto {
  id: number;
  profiles: TmdbImageDto[];
}

/** One profile image of a person. */
export interface TmdbImageDto {
  file_path: string;
}

/** Profile image sizes, from images.profile_sizes in TMDB's GET /configuration. */
export type ProfileSize = "w45" | "w185" | "h632" | "original";

/**
 * Sends a GET request to TMDB and returns the parsed JSON response.
 * Failures become `ApiError`s in the same way as in `http.ts`.
 * @throws {ApiError} When the request fails in any way: no response
 *                    (status `NETWORK_ERROR`), a non-2xx status, or a body
 *                    that is not valid JSON.
 */
async function tmdbRequest<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  if (!API_KEY) throw new Error("VITE_TMDB_API_KEY is not set");

  const query = new URLSearchParams({ ...params, api_key: API_KEY });
  // Default credentials ("same-origin"): no cookie is sent to TMDB.
  const res = await fetchOrThrow(`${TMDB_URL}${path}?${query}`, {
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    const body: { status_message?: unknown } | null = await res.json().catch(() => null);
    const message = typeof body?.status_message === "string"
      ? body.status_message
      : res.statusText || `TMDB request failed with status ${res.status}.`;
    throw new ApiError(res.status, message);
  }
  return readJson<T>(res);
}

/**
 * Finds the TMDB entries that match an IMDb id.
 * @param imdbId - A person's (nconst, e.g. `nm0000229`) or title's (tconst, e.g. `tt0111161`) IMDb id.
 */
export function findByImdbId(imdbId: string): Promise<TmdbFindDto> {
  return tmdbRequest(`/find/${encodeURIComponent(imdbId)}`, { external_source: "imdb_id" });
}

/**
 * Gets the profile images of a person.
 * @param tmdbId - The person's TMDB id, e.g. `488`.
 */
export function getPersonImages(tmdbId: number): Promise<TmdbPersonImagesDto> {
  return tmdbRequest(`/person/${tmdbId}/images`);
}

/** Builds the full URL of an image (profile or poster) from its `file_path`. */
export function imageUrl(filePath: string, size: ProfileSize | PosterSize = "w185"): string {
  return `${IMAGE_URL}/${size}${filePath}`;
}
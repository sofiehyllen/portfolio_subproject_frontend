/**
 * TMDB: access to The Movie Database, used for pictures of persons.
 *
 * The backend has no pictures of persons, so the frontend fetches them from
 * TMDB directly. A person is looked up by its IMDb id (nconst), which gives the
 * TMDB id; the TMDB id gives the person's profile images.
 *
 */
import { ApiError } from "./http";

const TMDB_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

/** The result of `/find/{imdbId}?external_source=imdb_id`. */
export interface TmdbFindDto {
  person_results: TmdbFindPersonDto[];
  movie_results: { id: number; backdrop_path: string | null }[];
}

export type BackdropSize = "w780" | "w1280" | "original";
// and let imageUrl accept ProfileSize | BackdropSize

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
 * @throws {ApiError} When the response status is not 2xx.
 */
async function tmdbRequest<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  if (!API_KEY) throw new Error("VITE_TMDB_API_KEY is not set");

  const query = new URLSearchParams({ ...params, api_key: API_KEY });
  // Default credentials ("same-origin"): no cookie is sent to TMDB.
  const res = await fetch(`${TMDB_URL}${path}?${query}`, {
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    const body: { status_message?: string } = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.status_message ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

/**
 * Finds the TMDB entries that match an IMDb id.
 * @param nconst - The person's IMDb id, e.g. `nm0000229`.
 */
export function findByImdbId(nconst: string): Promise<TmdbFindDto> {
  return tmdbRequest(`/find/${encodeURIComponent(nconst)}`, { external_source: "imdb_id" });
}

/**
 * Gets the profile images of a person.
 * @param tmdbId - The person's TMDB id, e.g. `488`.
 */
export function getPersonImages(tmdbId: number): Promise<TmdbPersonImagesDto> {
  return tmdbRequest(`/person/${tmdbId}/images`);
}

/** Builds the full URL of an image from its `file_path`. */
export function imageUrl(filePath: string, size: ProfileSize = "w185"): string {
  return `${IMAGE_URL}/${size}${filePath}`;
}
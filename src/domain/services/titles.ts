/**
 * Title services: the operations on titles that the UI can ask for.
 *
 * Posters come from the backend, but some titles have none and many of the
 * backend's (old IMDb) poster URLs no longer work. For those, a poster is
 * looked up on TMDB with one request through `api/tmdb.ts`: the title's IMDb
 * id (tconst) gives the matching movie or TV show, which includes its poster.
 *
 * TMDB has no video games, so games are never looked up.
 *
 * Results are cached per title for the lifetime of the page, so a title shown
 * in several rows does not repeat the same TMDB request.
 * A failed lookup is not cached and is retried on the next call.
 */
import { findByImdbId, imageUrl } from "@api/tmdb";

/** Title types TMDB does not have, so looking them up is pointless. */
const NOT_ON_TMDB = new Set(["videoGame"]);

// Pending and finished poster lookups, keyed by the title's IMDb id.
const posterCache = new Map<string, Promise<string | null>>();

/**
 * Finds a poster for a title on TMDB. Results are cached per title.
 * @param titleId   - The title's IMDb id (tconst), e.g. `tt0111161`.
 * @param titleType - The title's type, e.g. `movie`; games are skipped.
 * @returns The URL of the poster, or `null` when TMDB has none.
 * @throws {ApiError} When the request to TMDB fails.
 */
export function getTitlePosterUrl(titleId: string, titleType: string): Promise<string | null> {
  if (NOT_ON_TMDB.has(titleType)) return Promise.resolve(null);

  let poster = posterCache.get(titleId);
  if (!poster) {
    // First request for this title: start the lookup and remember it.
    poster = findByImdbId(titleId).then(found => {
      const match = found.movie_results?.[0] ?? found.tv_results?.[0];
      return match?.poster_path ? imageUrl(match.poster_path, "w342") : null;
    });
    posterCache.set(titleId, poster);
    poster.catch(() => posterCache.delete(titleId)); // retry on the next call after a failure
  }
  return poster;
}

/**
 * Finds a wide background image for a title on TMDB. Not cached, since only
 * the few slides on the homepage use it.
 * @param titleId - The title's IMDb id (tconst), e.g. `tt0111161`.
 * @returns The URL of the image, or `null` when TMDB has none.
 * @throws {ApiError} When the request to TMDB fails.
 */
export async function getTitleBackdropUrl(titleId: string): Promise<string | null> {
  const found = await findByImdbId(titleId);
  const match = found.movie_results?.[0] ?? found.tv_results?.[0];
  return match?.backdrop_path ? imageUrl(match.backdrop_path, "w1280") : null;
}

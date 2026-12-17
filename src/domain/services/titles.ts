/**
 * Title services: the operations on titles that the UI can ask for.
 *
 * Posters come from the backend, but some titles have none and many of the
 * backend's (old IMDb) poster URLs no longer work. For those, a poster is
 * looked up on TMDB with one request through `api/tmdb.ts`: the title's IMDb
 * id (tconst) gives the matching movie or TV show, which includes its poster.
 * The same match also includes a wide background image (backdrop), which the
 * homepage's slideshow uses.
 *
 * TMDB has no video games, so games are never looked up.
 *
 * The TMDB match is cached per title for the lifetime of the page, so a title
 * shown in several places (a row and the slideshow) is looked up only once,
 * whether its poster or its backdrop is asked for first.
 * A failed lookup is not cached and is retried on the next call.
 *
 * The homepage's top picks follow a rule (the highest rated of the most-voted
 * titles), so they get a service too: see `getTopPicks()`.
 */
import { getTitles } from "@api/titles";
import { findByImdbId, imageUrl, type TmdbFindTitleDto } from "@api/tmdb";
import { toTitle } from "../mappers";
import type { Title } from "../models";

/** Title types TMDB does not have, so looking them up is pointless. */
const NOT_ON_TMDB = new Set(["videoGame"]);

// Pending and finished TMDB lookups, keyed by the title's IMDb id.
const findCache = new Map<string, Promise<TmdbFindTitleDto | null>>();

/**
 * Finds the movie or TV show on TMDB that matches a title. Results are cached
 * per title.
 * @param titleId   - The title's IMDb id (tconst), e.g. `tt0111161`.
 * @param titleType - The title's type, e.g. `movie`; games are skipped.
 * @returns The (first) match, or `null` when TMDB has none.
 * @throws {ApiError} When the request to TMDB fails.
 */
function findTitleOnTmdb(titleId: string, titleType: string): Promise<TmdbFindTitleDto | null> {
  if (NOT_ON_TMDB.has(titleType)) return Promise.resolve(null);

  let found = findCache.get(titleId);
  if (!found) {
    // First request for this title: start the lookup and remember it.
    found = findByImdbId(titleId).then(r => r.movie_results?.[0] ?? r.tv_results?.[0] ?? null);
    findCache.set(titleId, found);
    found.catch(() => findCache.delete(titleId)); // retry on the next call after a failure
  }
  return found;
}

/**
 * Finds a poster for a title on TMDB.
 * @param titleId   - The title's IMDb id (tconst), e.g. `tt0111161`.
 * @param titleType - The title's type, e.g. `movie`; games are skipped.
 * @returns The URL of the poster, or `null` when TMDB has none.
 * @throws {ApiError} When the request to TMDB fails.
 */
export async function getTitlePosterUrl(titleId: string, titleType: string): Promise<string | null> {
  const match = await findTitleOnTmdb(titleId, titleType);
  return match?.poster_path ? imageUrl("poster", match.poster_path) : null;
}

/**
 * Finds a wide background image (backdrop) for a title on TMDB.
 * @param titleId   - The title's IMDb id (tconst), e.g. `tt0111161`.
 * @param titleType - The title's type, e.g. `movie`; games are skipped.
 * @returns The URL of the image, or `null` when TMDB has none.
 * @throws {ApiError} When the request to TMDB fails.
 */
export async function getTitleBackdropUrl(titleId: string, titleType: string): Promise<string | null> {
  const match = await findTitleOnTmdb(titleId, titleType);
  return match?.backdrop_path ? imageUrl("backdrop", match.backdrop_path) : null;
}

/**
 * Picks the titles for the homepage's slideshow: the highest rated of the
 * most-voted titles. Sorting by rating alone would give unknown titles with a
 * perfect score from ten votes, so the votes decide which titles are
 * candidates, and the rating decides which of them are picked.
 * @param count          - How many titles to pick.
 * @param candidateCount - How many of the most-voted titles to pick from.
 * @returns The picked titles, highest rated first.
 * @throws {ApiError} When the request to the backend fails.
 */
export async function getTopPicks(count = 4, candidateCount = 50): Promise<Title[]> {
  const candidates = (await getTitles({ sort: "votes", order: "desc", limit: candidateCount })).items.map(toTitle);
  return candidates
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)) // titles without a rating last
    .slice(0, count);
}
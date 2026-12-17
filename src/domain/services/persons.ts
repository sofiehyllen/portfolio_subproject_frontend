/**
 * Person services: the operations on persons that the UI can ask for.
 *
 * Components call these functions instead of talking to TMDB or the backend
 * directly, so the caller only ever receives plain values or domain models.
 *
 * Pictures of persons come from TMDB. An image is found with two requests
 * through `api/tmdb.ts`: the person's IMDb id (nconst) gives the TMDB id, 
 * and the TMDB id gives the profile images. The service picks the first 
 * matching person and the first image, and returns `null` when TMDB has 
 * no picture, so the UI can show a placeholder.
 *
 * Results are cached per person for the lifetime of the page, so a list of
 * persons does not repeat the same TMDB requests each time it is shown.
 * A failed lookup is not cached and is retried on the next call.
 *
 * Lead actors of the most-voted titles take several backend requests and
 * some rules (which credits count, the order, no duplicates), so they get a
 * service too: see `getLeadActorsOfTopTitles()`.
 */
import { getTitle, getTitles } from "@api/titles";
import { findByImdbId, getPersonImages, imageUrl } from "@api/tmdb";
import { toTitle, toTitleDetail } from "../mappers";
import type { LeadActor } from "../models";

/** Credit categories that count as acting. */
const ACTING_CATEGORIES = new Set(["actor", "actress", "self"]);


// Pending and finished photo lookups, keyed by the person's IMDb id.
const photoCache = new Map<string, Promise<string | null>>();

/**
 * Finds a picture of a person on TMDB. Results are cached per person.
 * @param personId - The person's IMDb id (nconst), e.g. `nm0000229`.
 * @returns The URL of the picture, or `null` when TMDB has none.
 * @throws {ApiError} When a request to TMDB fails.
 */
export function getPersonPhotoUrl(personId: string): Promise<string | null> {
  let photo = photoCache.get(personId);

  if (!photo) {
    // First request for this person: start the lookup and remember it.
    photo = fetchPersonPhotoUrl(personId);
    photoCache.set(personId, photo);
    photo.catch(() => photoCache.delete(personId)); // retry on the next call after a failure
  }
  return photo;
}

/**
 * Looks up a person's picture on TMDB without using the cache.
 * @param personId - The person's IMDb id (nconst).
 * @returns The URL of the picture, or `null` when TMDB has none.
 * @throws {ApiError} When a request to TMDB fails.
 */
async function fetchPersonPhotoUrl(personId: string): Promise<string | null> {
  // IMDb id -> TMDB id.
  const found = await findByImdbId(personId);
  const tmdbPerson = found.person_results?.[0]; // the (first) matching person
  if (!tmdbPerson) return null;

  // TMDB id -> profile images.
  const images = await getPersonImages(tmdbPerson.id);
  const first = images.profiles?.[0];

  // Turn the image's file path into a full URL
  return first ? imageUrl("profile", first.file_path) : null;
}

/**
 * Finds well-known actors: the leads of the most-voted titles.
 *
 * GET /api/persons can only sort by name or name rating, and the highest name
 * ratings belong to little-known people with few votes. So this reads the
 * most-voted titles (GET /api/titles?sort=votes) and then each title's
 * credits (GET /api/titles/{id}), which come in billing order, so the leads
 * come first.
 *
 * It shows every title's lead first, then every title's second actor, and so on,
 * and each person is kept once, so the list starts with the leads of many different titles.
 *
 * @param titleCount     - How many of the most-voted titles to read.
 * @param actorsPerTitle - How many actors to take from each title.
 * @returns The actors, each with the title they were found through.
 * @throws {ApiError} When a request to the backend fails.
 */
export async function getLeadActorsOfTopTitles(titleCount = 10, actorsPerTitle = 3): Promise<LeadActor[]> {
  const titles = (await getTitles({ sort: "votes", order: "desc", limit: titleCount })).items.map(toTitle);

  // One request per title, in parallel. Each cast keeps its billing order.
  const casts = await Promise.all(titles.map(async title => {
    const detail = toTitleDetail(await getTitle(title.id));
    return detail.credits
      .filter(c => ACTING_CATEGORIES.has(c.category))
      .slice(0, actorsPerTitle)
      .map(c => ({ id: c.personId, name: c.name, knownFor: detail.primaryTitle }));
  }));

  // Round-robin over the casts, keeping each person once.
  const seen = new Set<string>();
  const result: LeadActor[] = [];
  for (let i = 0; i < actorsPerTitle; i++) {
    for (const cast of casts) {
      const actor = cast[i];
      if (actor && !seen.has(actor.id)) {
        seen.add(actor.id);
        result.push(actor);
      }
    }
  }
  return result;
}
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
 */
import { findByImdbId, getPersonImages, imageUrl } from "@api/tmdb";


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
  return first ? imageUrl(first.file_path) : null;
}
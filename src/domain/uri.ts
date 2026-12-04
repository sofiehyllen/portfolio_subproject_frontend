/**
 * URI helpers: convert the backend's resource URIs into frontend ids.
 *
 * The backend identifies every resource by URI rather than by bare id. 
 * The frontend's routes use plain ids instead (`/titles/tt0111161`), 
 * so the URI is reduced to its last path segment when a DTO is mapped 
 * to a domain model.
 *
 * Only the mappers need this file. Components and services receive models
 * that already carry plain ids.
 *
 */

/**
 * Returns the id at the end of a resource URI.
 * @param uri - A resource URI from the backend.
 * @returns The last path segment of the URI.
 * @throws {Error} When the URI has no last segment, e.g. ends with `/`.
 *
 * @example
 * idFromUri("/api/titles/tt0111161"); // "tt0111161"
 */
export function idFromUri(uri: string): string {
  const id = uri.split("/").pop();
  if (!id) throw new Error(`Cannot read id from URI: ${uri}`);
  return id;
}
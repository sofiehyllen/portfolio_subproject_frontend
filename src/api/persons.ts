import { request } from "./http";
import type { PersonDetailDto } from "./contracts";

/**
 * Fetches one person with roles and known-for titles.
 * @param id - The person's nconst, e.g. `nm0000008`.
 * @returns The person as sent by the backend.
 * @throws {ApiError} When the request fails, e.g. `404` for an unknown person.
 */
export function getPerson(id: string): Promise<PersonDetailDto> {
  return request(`/api/persons/${encodeURIComponent(id)}`);
}

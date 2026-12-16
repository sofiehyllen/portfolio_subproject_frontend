import { request, toQueryString } from "./http";
import type { CoPlayerDto, Paged, PageRequest, PersonDetailDto, PersonDto, PersonSearchParams, PersonTitleDto, PersonWordDto } from "./contracts";

/**
 * Searches persons whose name contains the text, optionally only actors.
 * The backend logs the search for a logged-in user (first page only).
 * @param params - The name, whether to find only actors, and paging.
 * @returns The matching persons as sent by the backend, ordered by name.
 * @throws {ApiError} When the request fails, e.g. 400 for a blank name.
 */
export function searchPersons(params: PersonSearchParams): Promise<Paged<PersonDto>> {
  return request(`/api/persons${toQueryString(params)}`);
}

/**
 * Fetches one person with roles and known-for titles.
 * @param id - The person's nconst, e.g. `nm0000008`.
 * @returns The person as sent by the backend.
 * @throws {ApiError} When the request fails, e.g. `404` for an unknown person.
 */
export function getPerson(id: string): Promise<PersonDetailDto> {
  return request(`/api/persons/${encodeURIComponent(id)}`);
}

/**
 * Fetches one page of a person's title credits, newest first.
 * @param id     - The person's nconst.
 * @param params - Paging (`limit`, `offset`).
 * @returns The credits as sent by the backend.
 * @throws {ApiError} When the request fails, e.g. `404` for an unknown person.
 */
export function getPersonTitles(
  id: string,
  params: PageRequest = {},
): Promise<Paged<PersonTitleDto>> {
  return request(`/api/persons/${encodeURIComponent(id)}/titles${toQueryString(params)}`);
}

/**
 * Fetches one page of the people who share titles with a person, most frequent first.
 * @param id     - The person's nconst.
 * @param params - Paging (`limit`, `offset`).
 * @returns The co-players as sent by the backend.
 * @throws {ApiError} When the request fails, e.g. `404` for an unknown person.
 */
export function getCoPlayers(
  id: string,
  params: PageRequest = {},
): Promise<Paged<CoPlayerDto>> {
  return request(`/api/persons/${encodeURIComponent(id)}/co-players${toQueryString(params)}`);
}

/**
 * Fetches one page of the words most associated with a person's titles, most frequent first.
 * @param id     - The person's nconst.
 * @param params - Paging (`limit`, `offset`).
 * @returns The words as sent by the backend.
 * @throws {ApiError} When the request fails, e.g. `404` for an unknown person.
 */
export function getPersonWords(
  id: string,
  params: PageRequest = {},
): Promise<Paged<PersonWordDto>> {
  return request(`/api/persons/${encodeURIComponent(id)}/words${toQueryString(params)}`);
}
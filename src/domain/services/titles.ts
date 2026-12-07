/**
 * Title services: the operations on titles that the UI can ask for.
 *
 * Components call these functions instead of talking to the backend directly.
 * Each service fetches through `api/titles.ts` and translates the result with
 * `domain/mappers.ts`, so the caller only ever receives domain models
 * (`Title`, `Page<Title>`) and never a DTO.
 *
 */

import { getTitles } from "@api/titles";
import { toPage, toTitle } from "../mappers";
import type { Page, Title } from "../models";

/**
 * Fetches one page of titles.
 * @param params - Paging (`limit`, `offset`) and optional filters.
 * @returns The page of titles as domain models.
 * @throws {ApiError} When the request fails.
 */
export async function listTitles(params: Parameters<typeof getTitles>[0] = {}): Promise<Page<Title>> {
  return toPage(await getTitles(params), toTitle);
}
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

export async function listTitles(): Promise<Page<Title>> {
  const dto = await getTitles();
  return toPage(dto, toTitle);
}
import { getTitles } from "@api/titles";
import { toPage, toTitle } from "../mappers";
import type { Page, Title } from "../models";

export async function listTitles(): Promise<Page<Title>> {
  const dto = await getTitles();
  return toPage(dto, toTitle);
}
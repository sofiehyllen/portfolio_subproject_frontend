import { get } from "./http";
import type { Paged, TitleSummaryDto } from "./contracts";

export function getTitles(): Promise<Paged<TitleSummaryDto>> {
  return get<Paged<TitleSummaryDto>>("/api/titles");
}
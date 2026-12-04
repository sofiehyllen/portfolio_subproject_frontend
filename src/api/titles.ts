import { request } from "./http";
import type { Paged, TitleDto } from "./contracts";

export function getTitles(): Promise<Paged<TitleDto>> {
  return request<Paged<TitleDto>>("/api/titles");
}
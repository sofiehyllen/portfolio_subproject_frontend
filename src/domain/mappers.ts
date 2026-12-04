/**
 * Mappers: convert DTOs from the backend into domain models.
 *
 * This is the only place where the backend's representation (`api/contracts.ts`)
 * and the frontend's representation (`domain/models.ts`) meet. If the backend
 * changes a field name or the shape of a response, only this file has to change.
 *
 * Mapping decisions:
 * - Resource URIs (e.g. `/api/titles/tt0111161`) become plain ids, so they can
 *   be used in frontend routes (`/titles/:id`).
 * - Nested values are flattened (e.g. `rating.average` becomes `rating`).
 * - Paging links become `hasPrevious` / `hasNext` flags.
 * 
 */

import type { Paged, TitleDto } from "@api/contracts";
import type { Page, Title } from "./models";
import { idFromUri } from "./uri";

export function toTitle(dto: TitleDto): Title {
  return {
    id: idFromUri(dto.url),
    primaryTitle: dto.primaryTitle,
    originalTitle: dto.originalTitle,
    titleType: dto.titleType,
    startYear: dto.startYear,
    endYear: dto.endYear,
    runtimeMinutes: dto.runtimeMinutes,
    plot: dto.plot,
    posterUrl: dto.posterUrl,
    rating: dto.rating?.average ?? null,
    votes: dto.rating?.votes ?? 0,
  };
}

// Generic: works for any list, given a mapper for one item.
export function toPage<D, T>(paged: Paged<D>, mapItem: (dto: D) => T): Page<T> {
  return {
    items: paged.items.map(mapItem),
    total: paged.total,
    offset: paged.offset,
    limit: paged.limit,
    hasPrevious: paged.links.prev !== null,
    hasNext: paged.links.next !== null,
  };
}
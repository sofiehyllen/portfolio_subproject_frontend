/**
 * Domain models: the frontend's internal representation of data.
 *
 * These types describe the data the application works with, independently of
 * how the backend represents it. The backend's wire format (DTOs) lives in
 * `api/contracts.ts`; the mappers in `domain/mappers.ts` convert DTOs into the
 * models defined here.
 *
 * This file imports nothing. Components and pages use these types instead of
 * DTOs, so a change in the backend's representation does not reach the UI.
 *
 */

// The app's internal representation of a title.
// Independent of how the backend names or nests things.
export interface Title {
  id: string;               // tconst, used in routes like /titles/:id
  primaryTitle: string;
  originalTitle: string | null;
  titleType: string;
  startYear: number | null;
  endYear: number | null;
  runtimeMinutes: number | null;
  plot: string | null;
  posterUrl: string | null;
  rating: number | null;    // flattened from rating.average
  votes: number;            // 0 when the title has no rating
}

// One page of a list, in the form the UI needs for pagination.
export interface Page<T> {
  items: T[];
  total: number;
  offset: number;
  limit: number;
  hasPrevious: boolean;
  hasNext: boolean;
}
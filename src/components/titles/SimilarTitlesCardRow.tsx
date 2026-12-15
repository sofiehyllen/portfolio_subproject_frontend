/**
 * SimilarTitlesCardRow: a CardRow filled from GET /api/titles/{id}/similar.
 *
 * Fetching similar titles is a plain read with no rules, so like TitlesCardRow
 * it calls api/titles.ts directly and maps the result to domain models.
 *
 * The state belongs to one title. Give the component `key={titleId}`, so it
 * starts over (empty state, scrolled to the start) when the user goes from one
 * title page to another.
 */
import { useEffect, useState } from "react";
import { getSimilarTitles } from "@api/titles";
import { toSimilarTitle } from "../../domain/mappers";
import type { SimilarTitle } from "../../domain/models";
import CardRow from "../common/CardRow";
import TitleCard from "./TitleCard";

interface SimilarTitlesCardRowProps {
  /** The tconst of the title to find similar titles for. */
  titleId: string;
  /** Number of titles in the row (the backend allows at most 100). */
  limit?: number;
}

function SimilarTitlesCardRow({ titleId, limit = 20 }: SimilarTitlesCardRowProps) {
  const [titles, setTitles] = useState<SimilarTitle[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Ignore a response that arrives after the component was unmounted.
    let stale = false;
    getSimilarTitles(titleId, { limit })
      .then(dto => { if (!stale) setTitles(dto.items.map(toSimilarTitle)); })
      .catch(err => { if (!stale) setError(err.message); });
    return () => { stale = true; };
  }, [titleId, limit]);

  return (
    <CardRow
      heading="Similar titles"
      items={titles ?? []}
      loading={titles === null && !error}
      error={error}
      emptyText="No similar titles found."
      getKey={t => t.id}
      renderItem={t => <TitleCard title={t} />}
    />
  );
}

export default SimilarTitlesCardRow;
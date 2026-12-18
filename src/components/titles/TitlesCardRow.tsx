/**
 * TitlesCardRow: a CardRow filled from GET /api/titles.
 *
 * Fetching titles is a plain read with no rules, so like TitlesList it calls
 * api/titles.ts directly and maps the result to domain models.
 */
import { useEffect, useState } from "react";
import type { TitleBrowseParams } from "@api/contracts";
import { getTitles } from "@api/titles";
import { toTitle } from "../../domain/mappers";
import type { Title } from "../../domain/models";
import CardRow from "../common/CardRow";
import TitleCard from "./TitleCard";

interface TitlesCardRowProps {
  heading: string;
  titleType?: TitleBrowseParams["titleType"];
  genre?: TitleBrowseParams["genre"];
  sort?: TitleBrowseParams["sort"];
  order?: TitleBrowseParams["order"];
  /** Number of titles in the row. */
  limit?: number;
  seeAllTo?: string;
}

function TitlesCardRow({ heading, titleType, genre, sort, order, limit = 100, seeAllTo }: TitlesCardRowProps) {
  const [titles, setTitles] = useState<Title[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  // Fetch the titles for this row, filtered and sorted as given by the props.
  useEffect(() => {
    getTitles({ titleType, genre, sort, order, limit })
      .then(dto => { setTitles(dto.items.map(toTitle)); setError(null); })
      .catch(err => setError(err));
  }, [titleType, genre, sort, order, limit]);

  return (
    <CardRow
      heading={heading}
      seeAllTo={seeAllTo}
      items={titles ?? []}
      loading={titles === null && error === null}
      error={error}
      emptyText="No titles found."
      getKey={t => t.id}
      renderItem={t => <TitleCard title={t} />}
    />
  );
}

export default TitlesCardRow;
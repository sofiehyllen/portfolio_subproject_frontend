/**
 * TitlesList: shows the first page of titles.
 *
 * Part of the presentation layer. Fetching titles is a plain read with no
 * rules, so the component calls `api/titles.ts` directly, without a service
 * in between.
 *
 */
import { useEffect, useState } from "react";
import { getTitles } from "@api/titles";
import { toPage, toTitle } from "../../domain/mappers";
import type { Title } from "../../domain/models";

/**
 * Lists the first page of titles with their start year. Shows the error
 * message instead if loading fails.
 */
function TitlesList() {
  const [titles, setTitles] = useState<Title[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // A plain read with no rules: straight to api/, then mapped (lesson 7-2)
    getTitles()
      .then(dto => setTitles(toPage(dto, toTitle).items))
      .catch(err => setError(err.message));
  }, []);

  if (error) return <p>{error}</p>;

  return (
    <ul>
      {titles.map(t => (
        <li key={t.id}>{t.primaryTitle} ({t.startYear})</li>
      ))}
    </ul>
  );
}

export default TitlesList;

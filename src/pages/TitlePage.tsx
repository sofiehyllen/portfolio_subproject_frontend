/**
 * TitlePage: the single view of a movie, TV series or video game: /titles/:id
 *
 * Fetching one title is a plain read with no rules, so like TitlesCardRow it
 * calls api/titles.ts directly and maps the result to a domain model.
 */
import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { getTitle } from "@api/titles";
import { toTitle } from "../domain/mappers";
import type { Title } from "../domain/models";

export default function TitlePage() {
  const { id } = useParams();
  const [title, setTitle] = useState<Title | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getTitle(id)
      .then(dto => { setTitle(toTitle(dto)); setError(null); })
      .catch(err => setError(err.message));
  }, [id]);

  if (error) return <p>{error}</p>;
  if (!title) return <p>Loading…</p>;

  return (
    <div>
      <h1>{title.primaryTitle}</h1>
      <p>{title.titleType} · {title.startYear ?? "Unknown year"}</p>
      {title.rating !== null && <p>Rating: {title.rating} ({title.votes} votes)</p>}
      {title.plot && <p>{title.plot}</p>}
    </div>
  );
}
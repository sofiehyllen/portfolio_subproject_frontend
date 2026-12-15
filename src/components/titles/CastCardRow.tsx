/**
 * CastCardRow: a CardRow filled from GET /api/titles/{id}/actors, which ranks
 * the actors by name rating (popular_actors, 1-D.8).
 *
 * Fetching actors is a plain read with no rules, so like SimilarTitlesCardRow
 * it calls api/titles.ts directly and maps the result to domain models.
 *
 * The actors endpoint has no character names, so they are looked up in the
 * title's credits, which the title page has already fetched.
 *
 * The state belongs to one title. Give the component `key={titleId}`, so it
 * starts over (empty state, scrolled to the start) when the user goes from one
 * title page to another.
 */
import { useEffect, useState } from "react";
import { getTitleActors } from "@api/titles";
import { toActor } from "../../domain/mappers";
import type { Actor, Credit } from "../../domain/models";
import CardRow from "../common/CardRow";
import PersonCard from "../persons/PersonCard";

interface CastCardRowProps {
  /** The tconst of the title, e.g. `tt0068646`. */
  titleId: string;
  /** The title's cast credits, used to look up the characters played. */
  credits: readonly Credit[];
  /** Most actors to show; defaults to 20. */
  limit?: number;
}

/**
 * Shows the title's actors as person cards, most popular first, each with the
 * characters they play. Shows a loading state, an error or "No actors listed."
 * instead when there is nothing to show.
 */
export default function CastCardRow({ titleId, credits, limit = 20 }: CastCardRowProps) {
  /** `null` until the actors have been fetched. */
  const [actors, setActors] = useState<Actor[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch the actors when the component mounts.
  useEffect(() => {
    getTitleActors(titleId, { limit })
      .then(dto => setActors(dto.items.map(toActor)))
      .catch(err => setError(err.message));
  }, [titleId, limit]);

  // Characters per person, taken from the credits already on the page.
  const characters = new Map(credits.map(c => [c.personId, c.characters.join(", ")]));

  return (
    <CardRow
      heading="Cast"
      items={actors ?? []}
      // Still loading until the actors arrive or the request fails.
      loading={actors === null && !error}
      error={error}
      emptyText="No actors listed."
      getKey={a => a.id}
      // An empty string (no characters credited) becomes `undefined`, so the card shows no role.
      renderItem={a => (
        <PersonCard personId={a.id} name={a.name} role={characters.get(a.id) || undefined} />
      )}
    />
  );
}

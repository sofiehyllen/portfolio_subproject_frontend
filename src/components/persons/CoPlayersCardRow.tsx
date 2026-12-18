/**
 * CoPlayersCardRow: a CardRow filled from GET /api/persons/{id}/co-players,
 * the people who share most titles with the person.
 */
import { useEffect, useState } from "react";
import { getCoPlayers } from "@api/persons";
import { toCoPlayer } from "../../domain/mappers";
import type { CoPlayer } from "../../domain/models";
import CardRow from "../common/CardRow";
import PersonCard from "./PersonCard";

interface CoPlayersCardRowProps {
  personId: string;
  limit?: number;
}

/**
 * Shows the person's co-players as person cards, most frequent first, each
 * with the number of shared titles. Shows a loading state, an error or
 * "No co-players found." instead when there is nothing to show.
 */
export default function CoPlayersCardRow({ personId, limit = 20 }: CoPlayersCardRowProps) {
  /** `null` until the co-players have been fetched. */
  const [coPlayers, setCoPlayers] = useState<CoPlayer[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  // Fetch the people this person has most often played alongside.
  useEffect(() => {
    getCoPlayers(personId, { limit })
      .then(dto => setCoPlayers(dto.items.map(toCoPlayer)))
      .catch(err => setError(err));
  }, [personId, limit]);

  return (
    <CardRow
      heading="Co-players"
      items={coPlayers ?? []}
      loading={coPlayers === null && error === null}
      error={error}
      emptyText="No co-players found."
      getKey={c => c.id}
      renderItem={c => <PersonCard personId={c.id} name={c.name} />}
    />
  );
}
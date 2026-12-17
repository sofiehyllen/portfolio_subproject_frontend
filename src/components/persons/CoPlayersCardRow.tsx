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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Ignore a response that arrives after the component was unmounted.
    let stale = false;
    getCoPlayers(personId, { limit })
      .then(dto => { if (!stale) setCoPlayers(dto.items.map(toCoPlayer)); })
      .catch(err => { if (!stale) setError(err.message); });
    return () => { stale = true; };
  }, [personId, limit]);

  return (
    <CardRow
      heading="Co-players"
      items={coPlayers ?? []}
      loading={coPlayers === null && !error}
      error={error}
      emptyText="No co-players found."
      getKey={c => c.id}
      renderItem={c => <PersonCard personId={c.id} name={c.name} />}
    />
  );
}
/**
 * PopularActorsCardRow: a CardRow of well-known actors, the leads of the
 * most-voted titles.
 *
 * Part of the presentation layer. Finding the actors takes several backend
 * requests and some rules, so that is done by `getLeadActorsOfTopTitles()`
 * in the person services; this component only shows the result.
 */
import { useEffect, useState } from "react";
import type { LeadActor } from "../../domain/models";
import { getLeadActorsOfTopTitles } from "../../domain/services/persons";
import CardRow from "../common/CardRow";
import PersonCard from "./PersonCard";

interface PopularActorsCardRowProps {
  heading?: string;
  /** How many of the most-voted titles to take actors from. */
  titleCount?: number;
  /** How many actors to take from each title. */
  actorsPerTitle?: number;
}

export default function PopularActorsCardRow({
  heading = "Popular actors", titleCount = 10, actorsPerTitle = 3,
}: PopularActorsCardRowProps) {
  /** `null` until the actors have been fetched. */
  const [actors, setActors] = useState<LeadActor[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Ignore a response that arrives after the props changed.
    let stale = false;
    getLeadActorsOfTopTitles(titleCount, actorsPerTitle)
      .then(items => { if (!stale) setActors(items); })
      .catch(err => { if (!stale) setError(err.message); });
    return () => { stale = true; };
  }, [titleCount, actorsPerTitle]);

  return (
    <CardRow
      heading={heading}
      items={actors ?? []}
      loading={actors === null && !error}
      error={error}
      emptyText="No actors found."
      getKey={a => a.id}
      renderItem={a => <PersonCard personId={a.id} name={a.name} role={a.knownFor} />}
    />
  );
}
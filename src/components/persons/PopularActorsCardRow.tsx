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

export default function PopularActorsCardRow({ heading = "Popular actors", titleCount = 10, actorsPerTitle = 3 }: PopularActorsCardRowProps) {
  /** `null` until the actors have been fetched. */
  const [actors, setActors] = useState<LeadActor[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    getLeadActorsOfTopTitles(titleCount, actorsPerTitle)
      .then(setActors)
      .catch(err => setError(err));
  }, [titleCount, actorsPerTitle]);

  return (
    <CardRow
      heading={heading}
      items={actors ?? []}
      loading={actors === null && error === null}
      error={error}
      emptyText="No actors found."
      getKey={a => a.id}
      renderItem={a => <PersonCard personId={a.id} name={a.name} role={a.knownFor} />}
    />
  );
}
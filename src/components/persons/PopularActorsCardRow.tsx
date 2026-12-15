/**
 * PopularActorsCardRow: a CardRow of well-known actors, taken from the casts
 * of the most-voted titles.
 *
 * GET /api/persons can only sort by name or name rating, and the highest name
 * ratings belong to little-known people with few votes. So instead this reads
 * the most-voted titles (GET /api/titles?sort=votes) and then each title's
 * credits (GET /api/titles/{id}). The credits come in billing order, so the
 * leads come first. (GET /api/titles/{id}/actors ranks by name rating instead,
 * which puts e.g. Aaron Eckhart ahead of Christian Bale in The Dark Knight.)
 *
 * The casts are interleaved (every title's lead first, then every title's
 * second actor, and so on) and duplicates are dropped, so the row starts with
 * the leads of many different titles.
 */
import { useEffect, useState } from "react";
import { getTitle, getTitles } from "@api/titles";
import { toTitle, toTitleDetail } from "../../domain/mappers";
import CardRow from "../common/CardRow";
import PersonCard from "./PersonCard";

interface PopularActorsCardRowProps {
  heading?: string;
  /** How many of the most-voted titles to take actors from. */
  titleCount?: number;
  /** How many actors to take from each title. */
  actorsPerTitle?: number;
}

/** An actor with the title they were found through, shown as their role. */
interface PopularActor {
  id: string;
  name: string;
  knownFor: string;
}

const ACTING_CATEGORIES = new Set(["actor", "actress", "self"]);

export default function PopularActorsCardRow({
  heading = "Popular actors", titleCount = 10, actorsPerTitle = 3,
}: PopularActorsCardRowProps) {
  /** `null` until the actors have been fetched. */
  const [actors, setActors] = useState<PopularActor[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stale = false;

    async function load(): Promise<PopularActor[]> {
      const titles = (await getTitles({ sort: "votes", order: "desc", limit: titleCount })).items.map(toTitle);
      const casts = await Promise.all(titles.map(async title => {
        const detail = toTitleDetail(await getTitle(title.id));
        return detail.credits
          .filter(c => ACTING_CATEGORIES.has(c.category))
          .slice(0, actorsPerTitle)
          .map(c => ({ id: c.personId, name: c.name, knownFor: detail.primaryTitle }));
      }));

      // Round-robin over the casts, keeping each person once.
      const seen = new Set<string>();
      const result: PopularActor[] = [];
      for (let i = 0; i < actorsPerTitle; i++) {
        for (const cast of casts) {
          const actor = cast[i];
          if (actor && !seen.has(actor.id)) {
            seen.add(actor.id);
            result.push(actor);
          }
        }
      }
      return result;
    }

    load()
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

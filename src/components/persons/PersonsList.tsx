/**
 * PersonsList: shows the persons matching a name search, one page at a time.
 *
 * Part of the presentation layer. Like TitlesList, fetching persons is a plain
 * read with no rules, so the component calls `api/persons.ts` directly.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { searchPersons } from "@api/persons";
import { formatCategory } from "../../domain/formatting";
import { toPage, toPerson } from "../../domain/mappers";
import type { Page, Person } from "../../domain/models";
import { usePageParam } from "../../hooks/usePageParam";
import Pagination from "../common/Pagination";

interface PersonsListProps {
  /** The text to find in the persons' names. */
  name: string;
  /** Only find actors; defaults to all persons. */
  actorsOnly?: boolean;
  /** Persons per page; defaults to 20. */
  limit?: number;
}

/**
 * Lists the matching persons with their birth year and professions (not profession on actors). The
 * current page is kept in the URL (`?page=3`). Shows the error message
 * instead if loading fails.
 */
export default function PersonsList({ name, actorsOnly = false, limit: pageSize = 20 }: PersonsListProps) {
  const { offset, limit, setPage } = usePageParam(pageSize);
  const [page, setPageData] = useState<Page<Person> | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetches again whenever the search or the page changes.
  useEffect(() => {
    // Ignore a response that arrives after the search or page changed, so an
    // older page can't overwrite a newer one.
    let stale = false;
    searchPersons({ name, actorsOnly, offset, limit })      
    .then(dto => { if (!stale) { setPageData(toPage(dto, toPerson)); setError(null); } })
      .catch(err => { if (!stale) setError(err.message); });
    return () => { stale = true; };
  }, [name, actorsOnly, offset, limit]);

  if (error) return <p>{error}</p>;
  if (!page) return <p>Loading…</p>;
  if (page.items.length === 0) return <p>No {actorsOnly ? "actors" : "persons"} found.</p>;

  return (
    <div>
      <p className="text-muted">
        {page.total.toLocaleString("en")} {page.total === 1 ? "result" : "results"} for "{name}"
      </p>
      <ul>
        {page.items.map(p => (
          <li key={p.id}>
            <Link to={`/persons/${p.id}`}>{p.name}</Link>
            {p.birthYear !== null && ` (${p.birthYear})`}
            {!actorsOnly && p.professions.length > 0 && (
              <span className="text-muted"> · {p.professions.map(formatCategory).join(", ")}</span>
            )}
          </li>
        ))}
      </ul>
      <Pagination page={page} onPageChange={setPage} />
    </div>
  );
}

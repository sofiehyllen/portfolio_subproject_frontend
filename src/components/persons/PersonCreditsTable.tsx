/**
 * PersonCreditsTable: a person's filmography, one page at a time, from
 * GET /api/persons/{id}/titles.
 *
 * Fetching credits is a plain read with no rules, so the component calls
 * api/persons.ts directly and maps the result to domain models.
 */
import { useEffect, useState } from "react";
import { Spinner, Table } from "react-bootstrap";
import { Link } from "react-router";
import { getPersonTitles } from "@api/persons";
import { formatCategory } from "../../domain/formatting";
import { toPage, toPersonCredit } from "../../domain/mappers";
import type { Page, PersonCredit } from "../../domain/models";
import { usePageParam } from "../../hooks/usePageParam";
import Pagination from "../common/Pagination";
import ErrorMessage from "../common/ErrorMessage";

interface PersonCreditsTableProps {
  /** The nconst of the person, e.g. `nm0000008`. */
  personId: string;
  /** Credits per page; defaults to 20. */
  limit?: number;
}

/**
 * Lists the person's credits, newest first, with the role and characters
 * played. The current page is kept in the URL (`?creditsPage=2`). Shows the
 * error message instead if loading fails.
 */
export default function PersonCreditsTable({ personId, limit: pageSize = 10 }: PersonCreditsTableProps) {
  const { offset, limit, setPage } = usePageParam(pageSize, "creditsPage");
  const [page, setPageData] = useState<Page<PersonCredit> | null>(null);
  const [error, setError] = useState<unknown>(null);

  // Fetch the page again whenever the person or the page number changes.
  useEffect(() => {
    getPersonTitles(personId, { offset, limit })
      .then(dto => { setPageData(toPage(dto, toPersonCredit)); setError(null); })
      .catch(err => setError(err));
  }, [personId, offset, limit]);

  if (error !== null) return <ErrorMessage error={error} />;
  if (!page) return <Spinner animation="border" role="status" size="sm" />;
  if (page.items.length === 0) return <p>No credits listed.</p>;

  return (
    <section className="single-page-section" aria-label="Filmography">
      <h2 className="single-page-section-heading">
        Filmography
        <span className="text-body-secondary fs-6 fw-normal"> · {page.total} credits</span>
      </h2>
      <Table striped hover responsive>
        <thead>
          <tr>
            <th>Title</th>
            <th>Role</th>
            <th>Characters</th>
          </tr>
        </thead>
        <tbody>
          {page.items.map((c, i) => (
            // A person can have several credits on one title, so the position is part of the key.
            <tr key={`${c.titleId}-${page.offset + i}`}>
              <td><Link to={`/titles/${c.titleId}`}>{c.primaryTitle}</Link></td>
              <td>
                {formatCategory(c.category)}
                {c.job && <span className="text-body-secondary"> ({c.job})</span>}
              </td>
              <td className="text-body-secondary">{c.characters.join(", ") || "–"}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <Pagination page={page} onPageChange={setPage} />
    </section>
  );
}
/**
 * TitlesList: shows the titles matching a search, one page at a time. The
 * search is by text, by keywords or by fields (structured search).
 *
 * Part of the presentation layer. Searching titles is a plain read with no
 * rules, so the component calls `api/titles.ts` directly, without a service
 * in between. Browsing titles without a search is done by `TitlesGrid`.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { KeywordMatch, StructuredSearchFields } from "@api/contracts";
import { searchTitles, searchTitlesByKeywords, searchTitlesStructured } from "@api/titles";
import { toPage, toTitleSummary } from "../../domain/mappers";
import type { Page, TitleSummary } from "../../domain/models";
import { usePageParam } from "../../hooks/usePageParam";
import Pagination from "../common/Pagination";
import ErrorMessage from "../common/ErrorMessage";

/** Give exactly one of `text`, `keywords` and `structured`. */
interface TitlesListProps {
  text?: string;
  keywords?: string[];
  match?: KeywordMatch;
  structured?: StructuredSearchFields;
  limit?: number;
}

/** Used when there is no structured search, so the fields can always be read. */
const NO_FIELDS: StructuredSearchFields = { title: "", plot: "", character: "", person: "" };

/** Everything needed to fetch one page, in any of the three searches. */
interface TitleQuery {
  text?: string;
  keywords?: string;
  match?: KeywordMatch;
  structured?: StructuredSearchFields;
  offset: number;
  limit: number;
}

/**
 * Fetches one page with the search the query selects: keyword search,
 * structured search or text search. Each search sends only its own parameters.
 * @throws {Error} When the query has no search; the list then shows the error.
 */
async function loadPage(query: TitleQuery): Promise<Page<TitleSummary>> {
  const { text, keywords, match, structured, offset, limit } = query;
  if (keywords !== undefined) {
    return toPage(await searchTitlesByKeywords({ keywords, match, offset, limit }), toTitleSummary);
  }
  if (structured !== undefined) {
    return toPage(await searchTitlesStructured({ ...structured, offset, limit }), toTitleSummary);
  }
  if (text !== undefined) {
    return toPage(await searchTitles({ text, offset, limit }), toTitleSummary);
  }
  throw new Error("TitlesList needs text, keywords or structured");
}

/**
 * Lists the matching titles with their start year, one page at a time, with
 * the number of results. The current page is kept in the URL (`?page=3`).
 * Shows the error message instead if loading fails.
 */
export default function TitlesList({ text, keywords, match, structured, limit: pageSize = 20 }: TitlesListProps) {
  const { offset, limit, setPage } = usePageParam(pageSize);
  const [page, setPageData] = useState<Page<TitleSummary> | null>(null);
  const [error, setError] = useState<unknown>(null);

  // Keywords joined into one string
  const keywordList = keywords !== undefined && keywords.length > 0 ? keywords.join(",") : undefined;
  // The structured fields as plain strings, like keywordList: the effect depends on
  // these instead of the object, which may be a new object on every render.
  const isStructured = structured !== undefined;
  const { title, plot, character, person } = structured ?? NO_FIELDS;
  // What the result count says was searched for.
  const searchLabel = keywordList !== undefined
    ? keywordList.split(",").join(", ")
    : isStructured
      ? Object.entries({ title, plot, character, person }).filter(([, value]) => value !== "").map(([field, value]) => `${field}: ${value}`).join(", ")
      : text;

  // Fetches again whenever the search or the page changes.
  useEffect(() => {
    const structuredQuery = isStructured ? { title, plot, character, person } : undefined;
    loadPage({ text, keywords: keywordList, match, structured: structuredQuery, offset, limit })
      .then(p => { setPageData(p); setError(null); })
      .catch(err => setError(err));
  }, [text, keywordList, match, isStructured, title, plot, character, person, offset, limit]);

  if (error !== null) return <ErrorMessage error={error} />;
  if (!page) return <p>Loading…</p>;
  if (page.items.length === 0) return <p>No titles found.</p>;

  return (
    <div>
      <p className="text-muted">
        {page.total.toLocaleString("en")} {page.total === 1 ? "result" : "results"} for "{searchLabel}"
      </p>
      <ul>
        {page.items.map(t => (
          <li key={t.id}>
            <Link to={`/titles/${t.id}`}>{t.primaryTitle}</Link>
            {t.startYear !== null && ` (${t.startYear})`}
          </li>
        ))}
      </ul>
      <Pagination page={page} onPageChange={setPage} />
    </div>
  );
}
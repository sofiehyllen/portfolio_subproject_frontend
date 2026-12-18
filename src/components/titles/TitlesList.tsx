/**
 * TitlesList: shows titles one page at a time, either browsed or searched 
 * by text, keywords or fields (structured search).
 *
 * Part of the presentation layer. Fetching titles is a plain read with no
 * rules, so the component calls `api/titles.ts` directly, without a service
 * in between.
 * 
 */
import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { KeywordMatch, StructuredSearchFields, TitleBrowseParams } from "@api/contracts";
import { getTitles, searchTitles, searchTitlesByKeywords, searchTitlesStructured } from "@api/titles";
import { toPage, toTitle, toTitleSummary } from "../../domain/mappers";
import type { Page, TitleSummary } from "../../domain/models";
import { usePageParam } from "../../hooks/usePageParam";
import Pagination from "../common/Pagination";
import ErrorMessage from "../common/ErrorMessage";

interface TitlesListProps {
  text?: string;
  keywords?: string[];
  match?: KeywordMatch;
  structured?: StructuredSearchFields;
  genre?: TitleBrowseParams["genre"];
  titleType?: TitleBrowseParams["titleType"];
  sort?: TitleBrowseParams["sort"];
  order?: TitleBrowseParams["order"];
  limit?: number;
}

/** Used when there is no structured search, so the fields can always be read. */
const NO_FIELDS: StructuredSearchFields = { title: "", plot: "", character: "", person: "" };

/** Everything needed to fetch one page, in any of the four modes. */
type TitleQuery = TitleBrowseParams & {
  text?: string;
  keywords?: string;
  match?: KeywordMatch;
  structured?: StructuredSearchFields;
};

/**
 * Fetches one page in the mode the query selects: keyword search, structured
 * search, string search, or browsing. Each search sends only its own parameters. 
 * A full Title has every field a TitleSummary has, so all results fit the same page type.
 */
function loadPage(query: TitleQuery): Promise<Page<TitleSummary>> {
  const { text, keywords, match, structured, offset, limit, genre, titleType, sort, order } = query;
  if (keywords !== undefined) {
    return searchTitlesByKeywords({ keywords, match, offset, limit }).then(dto => toPage(dto, toTitleSummary));
  }
  if (structured !== undefined) {
    return searchTitlesStructured({ ...structured, offset, limit }).then(dto => toPage(dto, toTitleSummary));
  }
  if (text !== undefined) {
    return searchTitles({ text, offset, limit }).then(dto => toPage(dto, toTitleSummary));
  }
  return getTitles({ offset, limit, genre, titleType, sort, order }).then(dto => toPage(dto, toTitle));
}


/**
 * Lists titles with their start year, one page at a time. With `keywords`,
 * `structured` or `text` it lists the titles matching that search (checked in
 * that order); with none of them, all titles, optionally filtered and sorted.
 * The current page is kept in the URL (`?page=3`). Shows the error message
 * instead if loading fails.
 */
export default function TitlesList({ text, keywords, match, structured, genre, titleType, sort, order, limit: pageSize = 20 }: TitlesListProps) {
  const { offset, limit, setPage } = usePageParam(pageSize);
  const [page, setPageData] = useState<Page<TitleSummary> | null>(null);
  const [error, setError] = useState<unknown>(null);

  // Keywords joined into one string
  const keywordList = keywords !== undefined && keywords.length > 0 ? keywords.join(",") : undefined;
  // The structured fields as plain strings, like keywordList: the effect depends on
  // these instead of the object, which may be a new object on every render.
  const isStructured = structured !== undefined;
  const { title, plot, character, person } = structured ?? NO_FIELDS;
  // What the result count says was searched for, or undefined when browsing.
  const searchLabel = keywordList !== undefined
    ? keywordList.split(",").join(", ")
    : isStructured
      ? Object.entries({ title, plot, character, person }).filter(([, value]) => value !== "").map(([field, value]) => `${field}: ${value}`).join(", ")
      : text;

  // Fetches again whenever the search, the page or a filter changes.
  useEffect(() => {
    const structuredQuery = isStructured ? { title, plot, character, person } : undefined;
    loadPage({ text, keywords: keywordList, match, structured: structuredQuery, offset, limit, genre, titleType, sort, order })
      .then(p => { setPageData(p); setError(null); })
      .catch(err => setError(err));
  }, [text, keywordList, match, isStructured, title, plot, character, person, offset, limit, genre, titleType, sort, order]);

  if (error !== null) return <ErrorMessage error={error} />;
  if (!page) return <p>Loading…</p>;
  if (page.items.length === 0) return <p>No titles found.</p>;

  return (
    <div>
      {/* Only a search shows the count; browsing lists everything anyway */}
      {searchLabel !== undefined && (
        <p className="text-muted">
          {page.total.toLocaleString("en")} {page.total === 1 ? "result" : "results"} for "{searchLabel}"
        </p>
      )}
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

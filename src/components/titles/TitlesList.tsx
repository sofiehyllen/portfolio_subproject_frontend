/**
 * TitlesList: shows titles one page at a time, either browsed or searched.
 *
 * Part of the presentation layer. Fetching titles is a plain read with no
 * rules, so the component calls `api/titles.ts` directly, without a service
 * in between.
 * 
 */
import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { KeywordMatch, TitleBrowseParams } from "@api/contracts";
import { getTitles, searchTitles, searchTitlesByKeywords } from "@api/titles";
import { toPage, toTitle, toTitleSummary } from "../../domain/mappers";
import type { Page, TitleSummary } from "../../domain/models";
import { usePageParam } from "../../hooks/usePageParam";
import Pagination from "../common/Pagination";

interface TitlesListProps {
  text?: string; /** Search text. When set, the list shows search results and the filters below are ignored. */
  keywords?: string[];
  match?: KeywordMatch;
  genre?: TitleBrowseParams["genre"];
  titleType?: TitleBrowseParams["titleType"];
  sort?: TitleBrowseParams["sort"];
  order?: TitleBrowseParams["order"];
  limit?: number;
}

/** Everything needed to fetch one page, in any of the three modes. */
type TitleQuery = TitleBrowseParams & {
  text?: string;
  keywords?: string;
  match?: KeywordMatch;
};

/**
 * Fetches one page in the mode the query selects: keyword search, substring
 * search, or browsing. Each search sends only its own parameters, because the
 * backend rejects a search combined with filters or sort. A full Title has
 * every field a TitleSummary has, so all three results fit the same page type.
 */
function loadPage(query: TitleQuery): Promise<Page<TitleSummary>> {
  const { text, keywords, match, offset, limit, genre, titleType, sort, order } = query;
  if (keywords !== undefined) {
    return searchTitlesByKeywords({ keywords, match, offset, limit }).then(dto => toPage(dto, toTitleSummary));
  }
  if (text !== undefined) {
    return searchTitles({ text, offset, limit }).then(dto => toPage(dto, toTitleSummary));
  }
  return getTitles({ offset, limit, genre, titleType, sort, order }).then(dto => toPage(dto, toTitle));
}


/**
 * Lists titles with their start year, one page at a time. With `text` it lists
 * the titles matching the search; without it, all titles, optionally filtered
 * and sorted. The current page is kept in the URL (`?page=3`). Shows the error
 * message instead if loading fails.
 */
function TitlesList({ text, keywords, match, genre, titleType, sort, order, limit: pageSize = 20 }: TitlesListProps) {
  const { offset, limit, setPage } = usePageParam(pageSize);
  const [page, setPageData] = useState<Page<TitleSummary> | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Keywords joined into one string
  const keywordList = keywords !== undefined && keywords.length > 0 ? keywords.join(",") : undefined;
  // What the result count says was searched for, or undefined when browsing.
  const searchLabel = keywordList !== undefined ? keywordList.split(",").join(", ") : text;

  // Fetches again whenever the search, the page or a filter changes.
  useEffect(() => {
    loadPage({ text, keywords: keywordList, match, offset, limit, genre, titleType, sort, order })
      .then(p => { setPageData(p); setError(null); })
      .catch(err => setError(err.message));
  }, [text, keywordList, match, offset, limit, genre, titleType, sort, order]);

  if (error) return <p>{error}</p>;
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

export default TitlesList;
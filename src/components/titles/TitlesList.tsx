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
import type { TitleBrowseParams } from "@api/contracts";
import { getTitles, searchTitles } from "@api/titles";
import { toPage, toTitle, toTitleSummary } from "../../domain/mappers";
import type { Page, TitleSummary } from "../../domain/models";
import { usePageParam } from "../../hooks/usePageParam";
import Pagination from "../common/Pagination";

interface TitlesListProps {
  /** Search text. When set, the list shows search results and the filters below are ignored. */
  text?: string;
  /** Only titles with this genre, e.g. `Horror`. */
  genre?: TitleBrowseParams["genre"];
  /** Only titles of this type, e.g. `movie` or `tvSeries`. */
  titleType?: TitleBrowseParams["titleType"];
  sort?: TitleBrowseParams["sort"];
  order?: TitleBrowseParams["order"];
  /** Titles per page. */
  limit?: number;
}

/**
 * Lists titles with their start year, one page at a time. With `text` it lists
 * the titles matching the search; without it, all titles, optionally filtered
 * and sorted. The current page is kept in the URL (`?page=3`). Shows the error
 * message instead if loading fails.
 */
function TitlesList({ text, genre, titleType, sort, order, limit: pageSize = 20 }: TitlesListProps) {
  const { offset, limit, setPage } = usePageParam(pageSize);
  const [page, setPageData] = useState<Page<TitleSummary> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // A plain read with no rules: straight to api/, then mapped (lesson 7-2).
    // The backend rejects a search combined with filters or sort, so a search
    // sends only the text. A full Title has every field a TitleSummary has,
    // so both results fit the same page type.
    const load: Promise<Page<TitleSummary>> = text !== undefined
      ? searchTitles({ text, offset, limit }).then(dto => toPage(dto, toTitleSummary))
      : getTitles({ offset, limit, genre, titleType, sort, order }).then(dto => toPage(dto, toTitle));

    // If the page, search or filters change before this request finishes,
    // ignore its response so an older page can't overwrite a newer one.
    let stale = false;
    load
      .then(p => { if (!stale) { setPageData(p); setError(null); } })
      .catch(err => { if (!stale) setError(err.message); });
    return () => { stale = true; };
  }, [text, offset, limit, genre, titleType, sort, order]);

  if (error) return <p>{error}</p>;
  if (!page) return <p>Loading…</p>;
  if (page.items.length === 0) return <p>No titles found.</p>;

  return (
    <>
      <ul>
        {page.items.map(t => (
          <li key={t.id}>
            <Link to={`/titles/${t.id}`}>{t.primaryTitle}</Link>
            {t.startYear !== null && ` (${t.startYear})`}
          </li>
        ))}
      </ul>
      <Pagination page={page} onPageChange={setPage} />
    </>
  );
}

export default TitlesList;
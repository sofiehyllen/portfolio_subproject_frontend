/**
 * TitlesList: shows titles one page at a time.
 *
 * Part of the presentation layer. Fetching titles is a plain read with no
 * rules, so the component calls `api/titles.ts` directly, without a service
 * in between.
 *
 */
import { useEffect, useState } from "react";
import type { TitleBrowseParams } from "@api/contracts";
import { getTitles } from "@api/titles";
import { toPage, toTitle } from "../../domain/mappers";
import type { Page, Title } from "../../domain/models";
import { usePageParam } from "../../hooks/usePageParam";
import Pagination from "../common/Pagination";

interface TitlesListProps {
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
 * Lists titles with their start year, one page at a time, optionally filtered
 * and sorted. The current page is kept in the URL (`?page=3`). Shows the error
 * message instead if loading fails.
 */
function TitlesList({ genre, titleType, sort, order, limit: pageSize = 20 }: TitlesListProps) {
  const { offset, limit, setPage } = usePageParam(pageSize);
  const [page, setPageData] = useState<Page<Title> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // A plain read with no rules: straight to api/, then mapped (lesson 7-2).
    // If the page or filters change before this request finishes, ignore its
    // response so an older page can't overwrite a newer one.
    let stale = false;
    getTitles({ offset, limit, genre, titleType, sort, order })
      .then(dto => { if (!stale) { setPageData(toPage(dto, toTitle)); setError(null); } })
      .catch(err => { if (!stale) setError(err.message); });
    return () => { stale = true; };
  }, [offset, limit, genre, titleType, sort, order]);

  if (error) return <p>{error}</p>;
  if (!page) return <p>Loading…</p>;
  if (page.items.length === 0) return <p>No titles found.</p>;

  return (
    <>
      <ul>
        {page.items.map(t => (
          <li key={t.id}>{t.primaryTitle} ({t.startYear})</li>
        ))}
      </ul>
      <Pagination page={page} onPageChange={setPage} />
    </>
  );
}

export default TitlesList;

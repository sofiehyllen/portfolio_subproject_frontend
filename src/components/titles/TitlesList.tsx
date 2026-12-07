import { useEffect, useState } from "react";
import type { TitleBrowseParams } from "@api/contracts";
import type { Page, Title } from "../../domain/models";
import { listTitles } from "../../domain/services/titles";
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
    // If the page or filters change before this request finishes, ignore its
    // response so an older page can't overwrite a newer one.
    let stale = false;
    listTitles({ offset, limit, genre, titleType, sort, order })
      .then(p => { if (!stale) { setPageData(p); setError(null); } })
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

/**
 * TitlesGrid: titles as poster cards in a responsive grid, one page at a time.
 *
 * Part of the presentation layer. Like TitlesList, fetching titles is a plain
 * read with no rules, so the component calls `api/titles.ts` directly.
 */
import { useEffect, useState } from "react";
import { Col, Row } from "react-bootstrap";
import type { TitleBrowseParams } from "@api/contracts";
import { getTitles } from "@api/titles";
import { toPage, toTitle } from "../../domain/mappers";
import type { Page, Title } from "../../domain/models";
import { usePageParam } from "../../hooks/usePageParam";
import { useSortParams } from "../../hooks/useSortParams";
import Pagination from "../common/Pagination";
import ErrorMessage from "../common/ErrorMessage";
import SortControls from "../common/SortControls";
import TitleCard from "./TitleCard";

interface TitlesGridProps {
  /** Only titles with this genre, e.g. `Horror`. */
  genre?: TitleBrowseParams["genre"];
  /** Only titles of this type, e.g. `movie` or `tvSeries`. */
  titleType?: TitleBrowseParams["titleType"];
  /** Sort used until the user picks one; the user's choice is kept in the URL. */
  sort?: TitleBrowseParams["sort"];
  /** Order used until the user picks one; the user's choice is kept in the URL. */
  order?: TitleBrowseParams["order"];
  /** Titles per page. 24 fills whole rows at 2, 3, 4 and 6 columns. */
  limit?: number;
}

export default function TitlesGrid({ genre, titleType, sort: defaultSort, order: defaultOrder, limit: pageSize = 24 }: TitlesGridProps) {
  const { offset, limit, setPage } = usePageParam(pageSize);
  const { sort, order, setSort } = useSortParams(defaultSort, defaultOrder);
  const [page, setPageData] = useState<Page<Title> | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    // Ignore a response that arrives after the page or filters changed, so an
    // older page can't overwrite a newer one.
    let stale = false;
    getTitles({ offset, limit, genre, titleType, sort, order })
      .then(dto => { if (!stale) { setPageData(toPage(dto, toTitle)); setError(null); } })
      .catch(err => { if (!stale) setError(err); });
    return () => { stale = true; };
  }, [offset, limit, genre, titleType, sort, order]);

  return (
    <div>
      {/* The sort controls stay visible while loading, on an empty page and on
          an error, so the user can always change the sorting. */}
      <SortControls sort={sort} order={order} onChange={setSort} />

      {/* An error, loading, the empty text, or the grid */}
      {error !== null ? (
        <ErrorMessage error={error} />
      ) : !page ? (
        <p>Loading…</p>
      ) : page.items.length === 0 ? (
        <p>No titles found.</p>
      ) : (
        <>
          <Row xs={2} sm={3} md={4} lg={6} className="g-3 mb-4">
            {page.items.map(t => (
              <Col key={t.id}>
                <TitleCard title={t} />
              </Col>
            ))}
          </Row>
          <Pagination page={page} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

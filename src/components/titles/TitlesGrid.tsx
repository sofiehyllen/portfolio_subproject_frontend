/**
 * TitlesGrid: titles as poster cards in a responsive grid, one page at a time.
 *
 * Part of the presentation layer. Like TitlesList, fetching titles is a plain
 * read with no rules, so the component calls `api/titles.ts` directly.
 * The grid is react-bootstrap's Row/Col: the number of columns grows with the
 * screen width, and each cell is a TitleCard.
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

function TitlesGrid({ genre, titleType, sort: defaultSort, order: defaultOrder, limit: pageSize = 24 }: TitlesGridProps) {
  const { offset, limit, setPage } = usePageParam(pageSize);
  const { sort, order, setSort } = useSortParams(defaultSort, defaultOrder);
  const [page, setPageData] = useState<Page<Title> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Ignore a response that arrives after the page or filters changed, so an
    // older page can't overwrite a newer one.
    let stale = false;
    getTitles({ offset, limit, genre, titleType, sort, order })
      .then(dto => { if (!stale) { setPageData(toPage(dto, toTitle)); setError(null); } })
      .catch(err => { if (!stale) setError(err.message); });
    return () => { stale = true; };
  }, [offset, limit, genre, titleType, sort, order]);

  // The sort controls stay visible while loading or on an empty page, so the
  // user can always change the sorting.
  let content;
  if (error) content = <p>{error}</p>;
  else if (!page) content = <p>Loading…</p>;
  else if (page.items.length === 0) content = <p>No titles found.</p>;
  else content = (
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
  );

  return (
    <>
      <SortControls sort={sort} order={order} onChange={setSort} />
      {content}
    </>
  );
}

export default TitlesGrid;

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
import Pagination from "../common/Pagination";
import TitleCard from "./TitleCard";

interface TitlesGridProps {
  /** Only titles with this genre, e.g. `Horror`. */
  genre?: TitleBrowseParams["genre"];
  /** Only titles of this type, e.g. `movie` or `tvSeries`. */
  titleType?: TitleBrowseParams["titleType"];
  sort?: TitleBrowseParams["sort"];
  order?: TitleBrowseParams["order"];
  /** Titles per page. 24 fills whole rows at 2, 3, 4 and 6 columns. */
  limit?: number;
}

function TitlesGrid({ genre, titleType, sort, order, limit: pageSize = 24 }: TitlesGridProps) {
  const { offset, limit, setPage } = usePageParam(pageSize);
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

  if (error) return <p>{error}</p>;
  if (!page) return <p>Loading…</p>;
  if (page.items.length === 0) return <p>No titles found.</p>;

  return (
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
}

export default TitlesGrid;

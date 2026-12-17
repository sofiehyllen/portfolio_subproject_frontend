/**
 * TitlePage: the single view of a movie, TV series or video game: /titles/:id
 *
 * Fetching one title is a plain read with no rules, so like TitlesCardRow it
 * calls api/titles.ts directly and maps the result to a domain model.
 */
import { useEffect, useState } from "react";
import { Badge, Col, Row, Spinner } from "react-bootstrap";
import { Link, useParams } from "react-router";
import { getTitle } from "@api/titles";
import { toTitleDetail } from "../domain/mappers";
import type { Credit, TitleDetail } from "../domain/models";
import { TITLE_CATEGORIES } from "../domain/titleCategories";
import "./SinglePage.css";
import { FaStar, FaTrophy } from "react-icons/fa";
import SimilarTitlesCardRow from "../components/titles/SimilarTitlesCardRow";
import CastCardRow from "../components/titles/CastCardRow";
import TitlePoster from "../components/titles/TitlePoster";
import BookmarkButton from "../components/bookmarks/BookmarkButton";
import RatingButton from "../components/ratings/RatingButton";
import ErrorMessage from "../components/common/ErrorMessage";

/** Credit categories shown under "Cast"; every other category is crew. */
const CAST_CATEGORIES = ["actor", "actress", "self"];

/** Formats minutes as e.g. `2h 55m`. */
function formatRuntime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/** Formats the years as e.g. `1972` or `2008–2013`. */
function formatYears(start: number | null, end: number | null): string | null {
  if (end) return `${start ?? "?"}–${end}`;
  return start ? String(start) : null;
}

/** Turns a category like `production_designer` into `Production designer`. */
function formatCategory(category: string): string {
  const text = category.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Groups crew credits by category, keeping billing order inside each group. */
function groupByCategory(credits: Credit[]): [string, Credit[]][] {
  const groups = new Map<string, Credit[]>();
  for (const credit of credits) {
    groups.set(credit.category, [...(groups.get(credit.category) ?? []), credit]);
  }
  return [...groups];
}

/**
 * Shows one title: poster, facts, rating, genres, plot, awards and crew, with
 * the cast and similar titles in card rows below. Shows a spinner while
 * loading and the error message instead if loading fails.
 */
export default function TitlePage() {
  const { id } = useParams(); // tconst, e.g. tt0068646
  const [title, setTitle] = useState<TitleDetail | null>(null);
  const [error, setError] = useState<unknown>(null);

  // Fetch the title again whenever the id in the URL changes, e.g. after
  // clicking a similar title.
  useEffect(() => {
    if (!id) return;
    getTitle(id)
      .then(dto => { setTitle(toTitleDetail(dto)); setError(null); })
      .catch(err => setError(err));
  }, [id]);

  /**
   * Fetches the title again, e.g. after the user's rating changed its average.
   * A failure keeps the title already shown: the rating itself was saved, and
   * only the average and votes stay out of date until the page is reloaded.
   */
  function refreshTitle() {
    if (!id) return;
    getTitle(id)
      .then(dto => setTitle(toTitleDetail(dto)))
      .catch(console.error);
  }

  if (error !== null) return <ErrorMessage error={error} className="mt-4" />;
  if (!title) return <Spinner animation="border" role="status" className="mt-4" />;

  // Genres link to the genre page of the matching category, if the title has one.
  const category = TITLE_CATEGORIES.find(c => c.titleType === title.titleType);
  const cast = title.credits.filter(c => CAST_CATEGORIES.includes(c.category));
  const crew = groupByCategory(title.credits.filter(c => !CAST_CATEGORIES.includes(c.category)));

  // The line under the heading, e.g. `1972 · Movie · 2h 55m`; missing facts are left out.
  const facts = [
    formatYears(title.startYear, title.endYear),
    category?.itemLabel ?? title.titleType,
    title.titleType === "movie" && title.runtimeMinutes && formatRuntime(title.runtimeMinutes),
  ].filter(Boolean);

  return (
    <article className="title-page text-start py-4">
      <Row className="g-4">
        {/* Poster, or a placeholder when the title has none */}
        <Col xs={8} sm={5} md={4} lg={3} className="mx-auto mx-sm-0">
          <TitlePoster key={title.id} title={title} className="rounded" />
        </Col>

        <Col sm={7} md={8} lg={9}>
          {/* The original title is shown only when it differs from the main one */}
          <h1 className="mb-1">{title.primaryTitle}</h1>
          {title.originalTitle && title.originalTitle !== title.primaryTitle && (
            <p className="text-body-secondary mb-1">Original title: {title.originalTitle}</p>
          )}
          <p className="text-body-secondary">{facts.join(" · ")}</p>

          {/* `key` resets the button when another title is opened, e.g. a similar title */}
          <div className="d-flex flex-wrap gap-2">
            <BookmarkButton key={`bookmark-${title.id}`} kind="title" id={title.id} />
            {/* After rating, fetch the title again so the average and votes below are current */}
            <RatingButton key={`rating-${title.id}`} titleId={title.id} onChange={refreshTitle} />
          </div>

          {title.rating !== null && (
            <p className="fs-5">
              <span className="text-warning"><FaStar size={32} className="pb-2"/></span>
              <strong> {title.rating.toFixed(1)}</strong>
              <span className="text-body-secondary">/10 · {title.votes.toLocaleString("en")} votes</span>
            </p>
          )}

          {/* Genres link to their genre page only if the category lists that genre */}
          {title.genres.length > 0 && (
            <div className="d-flex flex-wrap gap-2 mb-3">
              {title.genres.map(genre => category?.genres.includes(genre)
                ? <Badge key={genre} as={Link} to={`/${category.path}/${genre}`} pill bg="secondary" className="text-decoration-none">{genre}</Badge>
                : <Badge key={genre} pill bg="secondary">{genre}</Badge>)}
            </div>
          )}

          {title.plot && <p className="lead">{title.plot}</p>}
          {title.awards && <p className="small text-body-secondary"><FaTrophy size={22} className="text-warning pb-1"/> {title.awards}</p>}

          {/* Crew grouped by category, e.g. "Director: …", each name linking to the person */}
          {crew.length > 0 && (
            <dl className="title-page-crew mt-4">
              {crew.map(([crewCategory, credits]) => (
                <div key={crewCategory} className="d-flex gap-3 py-2 border-top">
                  <dt className="title-page-crew-label">{formatCategory(crewCategory)}</dt>
                  <dd className="mb-0">
                    {credits.map((credit, i) => (
                      <span key={`${credit.personId}-${credit.job ?? ""}`}>
                        {i > 0 && ", "}
                        <Link to={`/persons/${credit.personId}`}>{credit.name}</Link>
                        {credit.job && <span className="text-body-secondary"> ({credit.job})</span>}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </Col>
      </Row>
      {/* `key={id}` remounts the rows on a new title, so they start from a clean state */}
      {id && <CastCardRow key={`cast-${id}`} titleId={id} credits={cast} />}
      {id && <SimilarTitlesCardRow key={`similar-${id}`} titleId={id} />}
    </article>
  );
}
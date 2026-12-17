/**
 * HeroCarousel: the slideshow at the top of the homepage, showing a few top
 * picks. Built on react-bootstrap's Carousel.
 *
 * The picks are the highest rated of the most-voted titles. Sorting by rating
 * alone would give unknown titles with a perfect score from ten votes.
 */
import { useEffect, useState } from "react";
import { Carousel } from "react-bootstrap";
import { FaStar } from "react-icons/fa";
import { Link } from "react-router";
import { getTitles } from "@api/titles";
import { toTitle } from "../../domain/mappers";
import type { Title } from "../../domain/models";
import { getTitleBackdropUrl } from "../../domain/services/titles";
import "./HeroCarousel.css";

/** Number of slides. */
const SLIDE_COUNT = 4;
/** How many of the most-voted titles to pick the slides from. */
const CANDIDATE_COUNT = 50;

/** A slide's wide background image; nothing while it loads or when TMDB has none. */
function HeroBackdrop({ titleId, titleType }: { titleId: string; titleType: string }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    getTitleBackdropUrl(titleId, titleType).then(setUrl).catch(console.error);
  }, [titleId, titleType]);

  // Decorative (empty alt): the title's name is in the slide's text.
  return url && <img src={url} alt="" className="HeroCarousel-backdrop" />;
}

export default function HeroCarousel() {
  /** `null` until the titles have been fetched. */
  const [titles, setTitles] = useState<Title[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTitles({ sort: "votes", order: "desc", limit: CANDIDATE_COUNT })
      .then(dto => {
        const byRating = dto.items.map(toTitle).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        setTitles(byRating.slice(0, SLIDE_COUNT));
      })
      .catch(err => setError(err.message));
  }, []);

  if (error) return <p>{error}</p>;
  // An empty box of the same height, so the page doesn't jump when the slides arrive.
  if (!titles) return <div className="HeroCarousel-slide rounded" />;

  // The light theme gives white indicators; the site's dark theme makes them black.
  return (
    <Carousel fade controls={false} interval={7000} aria-label="Top picks" data-bs-theme="light" className="rounded overflow-hidden">
      {titles.map(title => (
        <Carousel.Item key={title.id} className="HeroCarousel-slide">
          <HeroBackdrop titleId={title.id} titleType={title.titleType} />
          <div className="HeroCarousel-content">
            <p className="text-uppercase small fw-semibold mb-1">Top picks</p>
            <h2>{title.primaryTitle}</h2>
            <p className="mb-2">
              {title.startYear ?? "–"}
              {title.rating !== null && <> · <FaStar className="text-warning pb-1" size={20} /> {title.rating.toFixed(1)}</>}
            </p>
            {title.plot && <p className="HeroCarousel-plot">{title.plot}</p>}
            <Link to={`/titles/${title.id}`} className="btn btn-light align-self-start"
                  aria-label={`Read more about ${title.primaryTitle}`}>Read more</Link>
          </div>
        </Carousel.Item>
      ))}
    </Carousel>
  );
}

/**
 * TitleCard: one title as a poster card that links to its title page.
 * Built on react-bootstrap's Card; the whole card is the link.
 *
 * The poster comes from the backend's `posterUrl`. When that is missing or
 * fails to load (many old IMDb URLs now give 404), the card asks TMDB for one.
 * When TMDB has none either, a grey placeholder is shown.
 */
import { useEffect, useState } from "react";
import { Card } from "react-bootstrap";
import { Link } from "react-router";
import type { Title } from "../../domain/models";
import { getTitlePosterUrl } from "../../domain/services/titles";
import "./TitleCard.css";

function TitleCard({ title }: { title: Title }) {
  // Set when the backend's poster URL turns out to be dead.
  const [backendFailed, setBackendFailed] = useState(false);
  // The poster found on TMDB, once looked up (null: none, or not looked up yet).
  const [tmdbUrl, setTmdbUrl] = useState<string | null>(null);
  // Set when the TMDB poster also fails to load.
  const [tmdbFailed, setTmdbFailed] = useState(false);

  const backendPoster = title.posterUrl !== null && !backendFailed;

  // Ask TMDB only when the backend's poster is missing or broken.
  useEffect(() => {
    if (backendPoster) return;
    let ignore = false; // set when the title changes or the card unmounts
    getTitlePosterUrl(title.id, title.titleType)
      .then(url => { if (!ignore) setTmdbUrl(url); })
      .catch(() => { if (!ignore) setTmdbUrl(null); });
    return () => { ignore = true; };
  }, [backendPoster, title.id, title.titleType]);

  const posterSrc = backendPoster ? title.posterUrl : (tmdbFailed ? null : tmdbUrl);

  return (
    <Card as={Link} to={`/titles/${title.id}`} className="title-card h-100 text-decoration-none">
      {posterSrc
        ? <Card.Img variant="top" src={posterSrc} alt="" loading="lazy" className="title-card-poster"
                    onError={() => (backendPoster ? setBackendFailed(true) : setTmdbFailed(true))} />
        : <div className="title-card-poster title-card-no-poster">{title.primaryTitle}</div>}
      <Card.Body className="p-2">
        <Card.Title as="h3" className="fs-6 mb-1 text-truncate">{title.primaryTitle}</Card.Title>
        <Card.Text className="small text-body-secondary">
          {title.startYear ?? "–"}
          {title.rating !== null && <> · ★ {title.rating.toFixed(1)}</>}
        </Card.Text>
      </Card.Body>
    </Card>
  );
}

export default TitleCard;

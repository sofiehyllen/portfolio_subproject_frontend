/**
 * TitleCard: one title as a poster card that links to its title page.
 * Built on react-bootstrap's Card; the whole card is the link.
 *
 * The poster is drawn by `TitlePoster`: the backend's `posterUrl`, or, when
 * that is missing or fails to load (many old IMDb URLs now give 404), one from
 * TMDB. When TMDB has none either, a grey placeholder is shown.
 */
import { Card } from "react-bootstrap";
import { Link } from "react-router";
import type { Title } from "../../domain/models";
import { FaStar } from "react-icons/fa";
import TitlePoster from "./TitlePoster";

export default function TitleCard({ title }: { title: Title }) {
  return (
    <Card as={Link} to={`/titles/${title.id}`} className="h-100 text-decoration-none">
      <TitlePoster title={title} className="card-img-top" />
      <Card.Body className="p-2">
        <Card.Title as="h3" className="fs-6 mb-1 text-truncate">{title.primaryTitle}</Card.Title>
        <Card.Text className="small text-body-secondary">
          {title.startYear ?? "–"}
          {title.rating !== null && <> · <FaStar size={15} className="pb-1"/> {title.rating.toFixed(1)}</>}
        </Card.Text>
      </Card.Body>
    </Card>
  );
}

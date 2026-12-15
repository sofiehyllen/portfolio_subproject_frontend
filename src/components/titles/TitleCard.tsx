/**
 * TitleCard: one title as a poster card that links to its title page.
 * Built on react-bootstrap's Card; the whole card is the link.
 *
 * The poster comes from the backend's `posterUrl`. When that is missing or
 * fails to load (many old IMDb URLs now give 404), the card asks TMDB for one.
 * When TMDB has none either, a grey placeholder is shown.
 */
import { Card } from "react-bootstrap";
import { Link } from "react-router";
import type { Title } from "../../domain/models";
import "./TitleCard.css";
import { FaStar } from "react-icons/fa";
import TitlePoster from "./TitlePoster";

function TitleCard({ title }: { title: Title }) {
  return (
    <Card as={Link} to={`/titles/${title.id}`} className="h-100 text-decoration-none hover-lift">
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

export default TitleCard;

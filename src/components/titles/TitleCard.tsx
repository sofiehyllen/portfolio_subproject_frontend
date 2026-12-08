/**
 * TitleCard: one title as a poster card that links to its title page.
 * Built on react-bootstrap's Card; the whole card is the link.
 */
import { Card } from "react-bootstrap";
import { Link } from "react-router";
import type { Title } from "../../domain/models";
import "./TitleCard.css";

function TitleCard({ title }: { title: Title }) {
  return (
    <Card as={Link} to={`/titles/${title.id}`} className="title-card h-100 text-decoration-none">
      {title.posterUrl
        ? <Card.Img variant="top" src={title.posterUrl} alt="" loading="lazy" className="title-card-poster" />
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
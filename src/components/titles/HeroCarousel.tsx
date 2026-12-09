import { useEffect, useState } from "react";
import Carousel from "react-bootstrap/Carousel";
import { Link } from "react-router";
import { getHeroSlides, type HeroSlide } from "../../domain/services/titles";
import "./HeroCarousel.css";

export default function HeroCarousel() {
  const [slides, setSlides] = useState<HeroSlide[] | null>(null);

  useEffect(() => {
    let stale = false;
    getHeroSlides().then(s => { if (!stale) setSlides(s); }).catch(() => { if (!stale) setSlides([]); });
    return () => { stale = true; };
  }, []);

  if (!slides) return <div className="hero-placeholder" />;   // same height, no layout jump
  if (slides.length === 0) return null;

  return (
    <Carousel className="hero" interval={3000} fade>
      {slides.map(({ label, title, backdropUrl }) => (
        <Carousel.Item key={title.id}>
          <img className="d-block w-100 hero-img"
               src={backdropUrl ?? title.posterUrl ?? ""} alt={title.primaryTitle} />
          <Carousel.Caption className="text-start">
            <span className="badge bg-warning text-dark">{label}</span>
            <h2>{title.primaryTitle} <small>({title.startYear})</small></h2>
            <p>★ {title.rating} · {title.votes.toLocaleString()} votes</p>
            <Link to={`/titles/${title.id}`} className="btn btn-light">View</Link>
          </Carousel.Caption>
        </Carousel.Item>
      ))}
    </Carousel>
  );
}
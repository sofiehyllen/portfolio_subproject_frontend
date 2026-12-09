import { Link } from "react-router";
import TitlesList from "../components/titles/TitlesList";
import HeroCarousel from "../components/titles/HeroCarousel";

export default function HomePage() {
  return (
    <>
      <h1>Home</h1>
      <h2>This weeks top picks:</h2>
      <HeroCarousel />

      {/* Placeholder: test link to a title page */}
      <Link to="/titles/tt0068646">The Godfather</Link>
      <TitlesList />
      
    </>
  );
}

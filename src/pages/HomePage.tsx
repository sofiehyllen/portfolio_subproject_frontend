import { Link } from "react-router";
import TitlesList from "../components/titles/TitlesList";

export default function HomePage() {
  return (
    <>
      <h1>Home</h1>
      {/* Placeholder: test link to a title page */}
      <Link to="/titles/tt0068646">The Godfather</Link>
      <TitlesList />
    </>
  );
}

import { Link, useParams } from "react-router";

/** The single view of a movie, TV series or video game: /titles/:id */
export default function TitlePage() {
  const { id } = useParams();   // tconst, e.g. tt0068646

  // later: GET /api/titles/${id}, /api/titles/${id}/actors and /api/titles/${id}/similar

  return (
    <>
      <h1>Title {id}</h1>
      {/* Placeholder links, to show navigation from the title page */}
      <p>Similar title: <Link to="/titles/tt0071562">The Godfather Part II</Link></p>
      <p>Actor: <Link to="/persons/nm0000008">Marlon Brando</Link></p>
    </>
  );
}

import { Link, useParams } from "react-router";
import PersonPhoto from "../components/persons/PersonPhoto";
import BookmarkButton from "../components/bookmarks/BookmarkButton";

/** The single view of a person: /persons/:id */
export default function PersonPage() {
  const { id } = useParams();   // nconst, e.g. nm0000008
  if (!id) return "id not found";

  // later: GET /api/persons/${id}, /api/persons/${id}/titles,
  // /api/persons/${id}/co-players and /api/persons/${id}/words

  return (
    <>
      <h1>Person {id}</h1>
      <BookmarkButton key={id} kind="person" id={id} />
      {/* Placeholder links, to show navigation from the person page */}
      <p>Known for: <Link to="/titles/tt0068646">The Godfather</Link></p>
      <p>Co-player: <Link to="/persons/nm0000199">Al Pacino</Link></p>
      <PersonPhoto personId={id} name="actor name"/>
    </>
  );
}

import { useParams } from "react-router";
import type { TitleCategory } from "../domain/titleCategories";

/** Shared by /movies/genres/:genreId, /tvseries/genres/:genreId and /videogames/genres/:genreId. */
export default function GenrePage({ category }: { category: TitleCategory }) {
  // The API has no genre ids: the value is the genre name, e.g. "Drama"
  const { genreId } = useParams();

  // later: GET /api/titles?titleType=${category.titleType}&genre=${genreId}
  return <h1>{genreId} {category.label.toLowerCase()}</h1>;
}

import { useParams } from "react-router";
import type { TitleCategory } from "../domain/titleCategories";
import TitlesList from "../components/titles/TitlesList";

/** Shared by /movies/genres/:genreId, /tvseries/genres/:genreId and /videogames/genres/:genreId. */
export default function GenrePage({ category }: { category: TitleCategory }) {
  const { genreId } = useParams();
  return (
    <>
      <h1>{genreId} {category.label.toLowerCase()}</h1>
      <TitlesList titleType={category.titleType} genre={genreId} />
    </>
  );
}

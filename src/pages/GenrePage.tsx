import { useParams } from "react-router";
import type { TitleCategory } from "../domain/titleCategories";
import TitlesList from "../components/titles/TitlesList";

/** Shared by /movies/:genreId, /series/:genreId and /games/:genreId. */
export default function GenrePage({ category }: { category: TitleCategory }) {
  const { genreId } = useParams();
  return (
    <>
      <h1>{category.label} - {genreId}</h1>
      <TitlesList titleType={category.titleType} genre={genreId} />
    </>
  );
}

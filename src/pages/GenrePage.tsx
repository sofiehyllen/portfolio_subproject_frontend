import { useParams } from "react-router";
import type { TitleCategory } from "../domain/titleCategories";
import TitlesGrid from "../components/titles/TitlesGrid";

/** Shared by /movies/:genreId, /series/:genreId and /games/:genreId. */
export default function GenrePage({ category }: { category: TitleCategory }) {
  const { genreId } = useParams();
  return (
    <>
      <h1>{category.label}</h1>
      <h2 className="py-4" style={{ fontSize: "1.4rem" }}>{genreId}</h2>
      <TitlesGrid titleType={category.titleType} genre={genreId} />
    </>
  );
}

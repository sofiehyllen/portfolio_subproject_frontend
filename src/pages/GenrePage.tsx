import { useParams } from "react-router";
import { findGenre, type TitleCategory } from "../domain/titleCategories";
import TitlesGrid from "../components/titles/TitlesGrid";
import NotFoundPage from "./NotFoundPage";

/**
 * Shared by /movies/:genreId, /series/:genreId and /games/:genreId.
 * Only genres the category lists have a page; any other name in the URL
 * shows the not-found page instead of an empty list.
 */
export default function GenrePage({ category }: { category: TitleCategory }) {
  const { genreId } = useParams();
  const genre = findGenre(category, genreId); // e.g. "sci-fi" → "Sci-Fi"

  if (!genre) return <NotFoundPage />;

  return (
    <section>
      <h1>{category.label}</h1>
      <h2 className="py-4 fs-4">{genre}</h2>
      <TitlesGrid titleType={category.titleType} genre={genre} />
    </section>
  );
}
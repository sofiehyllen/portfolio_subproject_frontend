import type { TitleCategory } from "../domain/titleCategories";

/** Shared by /movies, /tvseries and /videogames. */
export default function BrowsePage({ category }: { category: TitleCategory }) {
  // later: GET /api/titles?titleType=${category.titleType}
  // and link each genre to /${category.path}/genres/<genre>
  return <h1>{category.label}</h1>;
}

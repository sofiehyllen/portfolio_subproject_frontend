import TitlesCardRow from "../components/titles/TitlesCardRow";
import PopularActorsCardRow from "../components/persons/PopularActorsCardRow";
import { TITLE_CATEGORIES } from "../domain/titleCategories";

/** Picks one item at random. */

export default function HomePage() {
  // Pick a random title type, then a random genre that fits it, once on mount,
  // so the heading, the titles and the "see all" link agree across re-renders.

  return (
    <>
      <h1>Home</h1>

      {/* One "most votes" row per title type; "See all" goes to its browse page */}
      {TITLE_CATEGORIES.map(c => (
        <TitlesCardRow
          key={c.path}
          heading={`Popular ${c.label.toLowerCase()}`}
          titleType={c.titleType}
          sort="votes"
          order="desc"
          limit={20}
          seeAllTo={`/${c.path}`}
          seeAllLabel={`Go to ${c.label.toLowerCase()}`}
        />
      ))}

      {/* Lead actors from the most-voted titles */}
      <PopularActorsCardRow />


    </>
  );
}

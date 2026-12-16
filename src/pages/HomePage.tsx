import TitlesCardRow from "../components/titles/TitlesCardRow";
import PopularActorsCardRow from "../components/persons/PopularActorsCardRow";
import { TITLE_CATEGORIES } from "../domain/titleCategories";

/** Picks one item at random. */

export default function HomePage() {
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
        />
      ))}

      {/* Lead actors from the most-voted titles */}
      <PopularActorsCardRow />


    </>
  );
}

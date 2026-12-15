import { useState } from "react";
import TitlesCardRow from "../components/titles/TitlesCardRow";
import PopularActorsCardRow from "../components/persons/PopularActorsCardRow";
import { TITLE_CATEGORIES } from "../domain/titleCategories";

/** Picks one item at random. */
function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export default function HomePage() {
  // Pick a random title type, then a random genre that fits it, once on mount,
  // so the heading, the titles and the "see all" link agree across re-renders.
  const [{ category, genre }] = useState(() => {
    const category = pickRandom(TITLE_CATEGORIES);
    return { category, genre: pickRandom(category.genres) };
  });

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

      <TitlesCardRow
        heading={`Dive into ${genre} in ${category.label.toLowerCase()}`}
        titleType={category.titleType}
        genre={genre}
        sort="rating"
        order="desc"
        seeAllTo={`/${category.path}/${genre}`}
      />

    </>
  );
}

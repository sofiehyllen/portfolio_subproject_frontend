import { useMemo } from "react";
import { Link } from "react-router";
import CardRow from "../components/common/CardRow";
import type { TitleCategory } from "../domain/titleCategories";
import TitlesCardRow from "../components/titles/TitlesCardRow";
import "./BrowsePage.css";

/** Shared by /movies, /series and /games. */
export default function BrowsePage({ category }: { category: TitleCategory }) {
  // Pick one random genre per category, so the heading, the titles and the
  // "see all" link agree, and it stays the same across re-renders.
  const randomGenre = useMemo(
    () => category.genres[Math.floor(Math.random() * category.genres.length)],
    [category],
  );

  return (
    <>
      <h1>{category.label}</h1>

      <CardRow
        heading="Genres"
        items={category.genres}
        getKey={genre => genre}
        renderItem={genre => (
          <Link to={`/${category.path}/${genre}`} className="genre-card">
            {genre}
          </Link>
        )}
      />
    {/* Titles with most votes */}
      <TitlesCardRow
      heading={`Most popular`}
      titleType={category.titleType}
      sort="votes"
      order="desc"
    />
    {/* Titles with newest releases */}
    <TitlesCardRow
      heading={`New Releases`}
      titleType={category.titleType}
      sort="year"
      order="desc"
      limit={20}
    />
    {/* Titles with highest ratings */}
        <TitlesCardRow
      heading={`Best rated ${category.label.toLowerCase()} of all time`}
      titleType={category.titleType}
      sort="rating"
      order="desc"
    />
    {/* A random genre is picked for this row, so the heading, the titles and the "see all" link agree, and it stays the same across re-renders. */}
        <TitlesCardRow
      heading={`Dive into ${randomGenre} ${category.label.toLowerCase()}`}
      titleType={category.titleType}
      genre={randomGenre}
      sort="rating"
      order="desc"
      seeAllTo={`/${category.path}/${randomGenre}`}
    />
    </>
  );
}
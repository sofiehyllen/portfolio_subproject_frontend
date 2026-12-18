/**
 * The three kinds of titles the site browses. Each maps a URL segment to the
 * `titleType` the API filters on (GET /api/titles?titleType=...), and lists
 * the genres worth showing for that kind.
 */
export interface TitleCategory {
  path:      string            // URL segment, e.g. "movies"
  label:     string            // shown in the UI, e.g. "Movies"
  itemLabel: string            // shown in the UI for a single title
  titleType: string            // API value, e.g. "movie"
  genres:    readonly string[] // genre names exactly as in the database
}

const MOVIES: TitleCategory = {
  path: "movies", label: "Movies", itemLabel: "Movie", titleType: "movie",
  genres: [
    "Action", "Adventure", "Animation", "Biography", "Comedy", "Crime",
    "Documentary", "Drama", "Family", "Fantasy", "History",
    "Horror", "Music", "Musical", "Mystery", "Romance", "Sci-Fi", "Sport",
    "Thriller", "War", "Western",
  ],
};

const TV_SERIES: TitleCategory = {
  path: "series", label: "Series", itemLabel: "TV Series", titleType: "tvSeries",
  genres: [
    "Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary",
    "Drama", "Family", "Fantasy", "Game-Show", "History", "Horror", "Mystery",
    "Reality-TV", "Romance", "Sci-Fi", "Talk-Show", "Thriller",
  ],
};

const VIDEO_GAMES: TitleCategory = {
  path: "games", label: "Games", itemLabel: "Video Game", titleType: "videoGame",
  genres: [
    "Action", "Adventure", "Comedy", "Crime", "Drama", "Family", "Fantasy",
    "Horror", "Mystery", "Sci-Fi", "Sport", "Thriller",
  ],
};

export const TITLE_CATEGORIES = [MOVIES, TV_SERIES, VIDEO_GAMES];

/**
 * Finds a genre of the category by name, ignoring case, e.g. from the URL.
 * @param category - The category whose genres to search.
 * @param name     - The genre name, e.g. `sci-fi`.
 * @returns The genre name as listed in the category (e.g. `Sci-Fi`), or
 *          `undefined` when the category does not list it.
 */
export function findGenre(category: TitleCategory, name: string | undefined): string | undefined {
  if (!name) return undefined;
  const wanted = name.toLowerCase();
  return category.genres.find(genre => genre.toLowerCase() === wanted);
}
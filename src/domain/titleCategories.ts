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

export const MOVIES: TitleCategory = {
  path: "movies", label: "Movies", itemLabel: "Movie", titleType: "movie",
  genres: [
    "Action", "Adventure", "Animation", "Biography", "Comedy", "Crime",
    "Documentary", "Drama", "Family", "Fantasy", "History",
    "Horror", "Music", "Musical", "Mystery", "Romance", "Sci-Fi", "Sport",
    "Thriller", "War", "Western",
  ],
};

export const TV_SERIES: TitleCategory = {
  path: "series", label: "Series", itemLabel: "TV Series", titleType: "tvSeries",
  genres: [
    "Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary",
    "Drama", "Family", "Fantasy", "Game-Show", "History", "Horror", "Mystery",
    "Reality-TV", "Romance", "Sci-Fi", "Talk-Show", "Thriller",
  ],
};

export const VIDEO_GAMES: TitleCategory = {
  path: "games", label: "Games", itemLabel: "Video Game", titleType: "videoGame",
  genres: [
    "Action", "Adventure", "Comedy", "Crime", "Drama", "Family", "Fantasy",
    "Horror", "Mystery", "Sci-Fi", "Sport", "Thriller",
  ],
};

export const TITLE_CATEGORIES = [MOVIES, TV_SERIES, VIDEO_GAMES];
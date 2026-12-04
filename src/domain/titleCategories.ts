/**
 * The three kinds of titles the site browses. Each maps a URL segment to the
 * `titleType` the API filters on (GET /api/titles?titleType=...).
 */
export interface TitleCategory {
  path:      string   // URL segment, e.g. "movies"
  label:     string   // shown in the UI, e.g. "Movies"
  titleType: string   // API value, e.g. "movie"
}

export const MOVIES:      TitleCategory = { path: "movies",     label: "Movies",      titleType: "movie" };
export const TV_SERIES:   TitleCategory = { path: "series",   label: "Series",   titleType: "tvSeries" };
export const VIDEO_GAMES: TitleCategory = { path: "games", label: "Games", titleType: "videoGame" };

export const TITLE_CATEGORIES = [MOVIES, TV_SERIES, VIDEO_GAMES];

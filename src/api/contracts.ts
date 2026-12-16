/**
 * Data Transfer Objects (DTOs): the API contract from the backend: request parameters and response bodies.
 */

// ── Titles ────────────────────────────────────────────────────────────────────

/**
 * A title as sent to clients: the Title fields, with `url` in place of `tconst`.
 * @property url - URL of the title.
 */
export interface TitleDto {
  url:            string;
  titleType:      string;
  primaryTitle:   string;
  originalTitle:  string | null;
  isAdult:        boolean;
  startYear:      number | null;
  endYear:        number | null;
  runtimeMinutes: number | null;
  awards:         string | null;
  posterUrl:      string | null;
  plot:           string | null;
  rating:         { average: number; votes: number } | null;
}


/**
 * A title in a search result as sent to clients.
 * @property url          - URL of the title.
 * @property primaryTitle - The title's main name.
 * @property startYear    - Release year, or `null`.
 */
export interface TitleSummaryDto {
  url:          string;
  primaryTitle: string;
  startYear:    number | null;
}


/**
 * One credit of a title as sent to clients.
 * @property person     - URL and name of the credited person.
 * @property category   - Credit category, e.g. `actor` or `director`.
 * @property job        - Job description, or `null`.
 * @property characters - Characters played; empty when none.
 */
export interface CreditDto {
  person:     { url: string; name: string };
  category:   string;
  job:        string | null;
  characters: string[];
}

/**
 * One title in full as sent to clients: the list fields plus genres and credits.
 * @property genres  - Genre names, alphabetical.
 * @property credits - Credits in billing order, each linking to the person.
 */
export interface TitleDetailDto extends TitleDto {
  genres:  string[];
  credits: CreditDto[];
}


/**
 * An actor of a title as sent to clients.
 * @property url        - URL of the person.
 * @property name       - The actor's name.
 * @property nameRating - The actor's name rating, or `null`.
 */
export interface ActorDto {
  url:        string;
  name:       string;
  nameRating: number | null;
}

/**
 * A similar movie as sent to clients: the TitleDto fields plus the match.
 * @property similarityScore - Higher means more shared genres.
 * @property commonGenres    - The shared genre names.
 */
export interface SimilarMovieDto extends TitleDto {
  similarityScore: number;
  commonGenres:    string[];
}



// ── Persons ───────────────────────────────────────────────────────────────────

/**
 * A person as sent to clients: the Person fields, with `url` in place of `nconst`.
 * @property url - URL of the person.
 */
export interface PersonDto {
  url:           string;
  primaryName:   string;
  birthYear:     number | null;
  deathYear:     number | null;
  avgNameRating: number | null;
  professions:   string[];
}


/**
 * One person in full as sent to clients: the list fields plus roles and known-for titles.
 * @property roles    - Distinct credit categories, alphabetical.
 * @property knownFor - Titles the person is known for, in full, alphabetical.
 */
export interface PersonDetailDto extends PersonDto {
  roles:    string[];
  knownFor: TitleDto[];
}


/**
 * One title credit of a person as sent to clients.
 * @property url          - URL of the title.
 * @property person       - URL of the person.
 * @property primaryTitle - Name of the title.
 * @property category     - Credit category, e.g. `actor` or `director`.
 * @property job          - Job description, or `null`.
 * @property characters   - Characters played; empty when none.
 */
export interface PersonTitleDto {
  url:          string;
  person:       string;
  primaryTitle: string;
  category:     string;
  job:          string | null;
  characters:   string[];
}


/**
 * A co-player as sent to clients.
 * @property url         - URL of the co-player.
 * @property primaryName - The co-player's name.
 * @property frequency   - How often the two appear together.
 */
export interface CoPlayerDto {
  url:         string;
  primaryName: string;
  frequency:   number;
}


/**
 * A word associated with a person's titles, as sent to clients.
 * @property word      - The word.
 * @property frequency - How often the word occurs.
 */
export interface PersonWordDto {
  word:      string;
  frequency: number;
}



// ── Users ─────────────────────────────────────────────────────────────────────

/**
 * A user's public profile. The password hash is never sent.
 * @property url - URL of the user.
 */
export interface UserDto {
  url:       string;
  firstName: string;
  lastName:  string;
  username:  string;
  email:     string;
  createdAt: string;
}

/**
 * The request body of `POST /api/users` (registration).
 * @property password - In plain text; the backend hashes it and never stores it.
 */
export interface NewUserDto {
  firstName: string;
  lastName:  string;
  username:  string;
  email:     string;
  password:  string;
}

/**
 * The request body of `PATCH /api/users/{uconst}`: only the fields to change,
 * at least one. The username cannot be changed, and the password has its own endpoint.
 */
export interface UserUpdateDto {
  firstName?: string;
  lastName?:  string;
  email?:     string;
}

/**
 * The request body of `PUT /api/users/{uconst}/password`.
 * @property currentPassword - Checked by the backend; wrong gives 403.
 * @property newPassword     - In plain text; must follow the password rules.
 */
export interface PasswordUpdateDto {
  currentPassword: string;
  newPassword:     string;
}

/**
 * The body of a successful login. The token itself is not here: it travels
 * in an HttpOnly cookie that scripts cannot read.
 * @property user - URL of the logged-in user.
 */
export interface LoginResponseDto {
  user: string;
}

// ── Ratings ───────────────────────────────────────────────────────────────────

/**
 * A user's rating of one title as sent to clients.
 * @property url       - URL of the rating itself.
 * @property title     - URL of the rated title.
 * @property rating    - The rating, 1–10.
 * @property createdAt - When the rating was first given.
 * @property updatedAt - When the rating last changed.
 */
export interface UserRatingDto {
  url:       string;
  title:     string;
  rating:    number;
  createdAt: string;
  updatedAt: string;
}


/**
 * One item in a user's rating history as sent to clients.
 * @property url          - URL of the rating itself.
 * @property title        - URL of the rated title.
 * @property primaryTitle - Name of the title.
 * @property rating       - The rating, 1–10.
 * @property lastChange   - When the rating last changed.
 */
export interface RatingHistoryDto {
  url:          string;
  title:        string;
  primaryTitle: string;
  rating:       number;
  lastChange:   string;
}


// ── Bookmarks ─────────────────────────────────────────────────────────────────

/**
 * A title bookmark as sent to clients.
 * @property url          - URL of the bookmark itself (use it to delete it).
 * @property title        - URL of the bookmarked title.
 * @property primaryTitle - Name of the title.
 * @property createdAt    - When the bookmark was created.
 */
export interface UserBookmarkTitleDto {
  url:          string;
  title:        string;
  primaryTitle: string;
  createdAt:    string;
}


/**
 * A person bookmark as sent to clients.
 * @property url         - URL of the bookmark itself (use it to delete it).
 * @property person      - URL of the bookmarked person.
 * @property primaryName - Name of the person.
 * @property createdAt   - When the bookmark was created.
 */
export interface UserBookmarkPersonDto {
  url:         string;
  person:      string;
  primaryName: string;
  createdAt:   string;
}


// ── Search history ────────────────────────────────────────────────────────────

/**
 * One search history entry as sent to clients.
 * @property url          - URL of the entry (use it to delete it).
 * @property searchString - The search as it was logged.
 * @property createdAt    - When the search was made.
 */
export interface UserSearchHistoryDto {
  url:          string;
  searchString: string;
  createdAt:    string;
}

// ── Paging ────────────────────────────────────────────────────────────────────

/**
 * The response body of every list endpoint.
 * @template T - The item type.
 * @property total  - Number of items across all pages.
 * @property limit  - Page size used.
 * @property offset - Number of items skipped before this page.
 * @property items  - The items on this page.
 * @property links  - URLs of the previous and next page; `null` at either end.
 */
export interface Paged<T> {
  total: number;
  limit: number;
  offset: number;
  items: T[];
  links: { prev: string | null; next: string | null };
}

/**
 * The query parameters every list endpoint accepts (see `pageOf()` in the backend).
 * @property limit  - Page size, 1–100. The backend falls back to 20 if invalid.
 * @property offset - Number of items to skip, >= 0.
 */
export interface PageRequest {
  limit?: number;
  offset?: number;
}

// ── Sorting and filtering ─────────────────────────────────────────────────────

/** Browsing parameters for `GET /api/titles` (no search). */
export interface TitleBrowseParams extends PageRequest {
  sort?: "title" | "year" | "rating" | "votes" | "runtime";
  order?: "asc" | "desc";
  genre?: string;      // case-insensitive; unknown gives an empty list
  titleType?: string;  // e.g. "movie", "tvSeries"
}


// ── Search ────────────────────────────────────────────────────────────────────

/** Parameters for the substring search `GET /api/titles?text=...`. */
export interface TitleSearchParams extends PageRequest {
  text: string;
}

/** What the text search can look for: titles, all persons, or actors only.
 * Also used at runtime, e.g. to check a value from the URL. */
export const SEARCH_TYPES = ["titles", "persons", "actors"] as const;
/** What a text search looks for: `titles`, `persons` or `actors`. */
export type SearchType = typeof SEARCH_TYPES[number];

/** Parameters for the name search `GET /api/persons?name=...`. */
export interface PersonSearchParams extends PageRequest {
  name: string;          // 1-100 characters
  actorsOnly?: boolean;  // the backend defaults to false
}

/** The keyword match modes of `GET /api/titles?keywords=...`. 
 * Also used at runtime, e.g. to check a value from the URL. */
export const KEYWORD_MATCHES = ["all", "any", "weighted"] as const;
/** How keywords are combined: `all`, `any` or `weighted`. */
export type KeywordMatch = typeof KEYWORD_MATCHES[number];

/** Parameters for the keyword search `GET /api/titles?keywords=...`. */
export interface TitleKeywordSearchParams extends PageRequest {
  keywords: string;      // comma separated: 1-10 words, each 1-50 characters
  match?: KeywordMatch;  // the backend defaults to "weighted"
}

/** The fields of the structured search `GET /api/titles?title=...&plot=...&character=...&person=...`.
 * Also used at runtime, e.g. to read them from the URL. */
export const STRUCTURED_FIELDS = ["title", "plot", "character", "person"] as const;
/** One field of the structured search. */
export type StructuredField = typeof STRUCTURED_FIELDS[number];
/** The text of each structured-search field; `""` means the field is not used. */
export type StructuredSearchFields = Record<StructuredField, string>;

/** Parameters for the structured search. At least one field must have text, each at most 100 characters.
 * Blank fields are ignored by the backend. */
export interface TitleStructuredSearchParams extends PageRequest, Partial<StructuredSearchFields> {}
/**
 * Domain models: the frontend's internal representation of data.
 *
 * These types describe the data the application works with, independently of
 * how the backend represents it. The backend's wire format (DTOs) lives in
 * `api/contracts.ts`; the mappers in `domain/mappers.ts` convert DTOs into the
 * models defined here.
 *
 * This file imports nothing. Components and pages use these types instead of
 * DTOs, so a change in the backend's representation does not reach the UI.
 *
 */

/**
 * The app's internal representation of a title, independent of how the
 * backend names or nests things.
 * @property id     - The tconst, used in routes like `/titles/:id`.
 * @property rating - Average rating (flattened from `rating.average`), or `null`.
 * @property votes  - Number of votes; `0` when the title has no rating.
 */
export interface Title {
  id: string;
  primaryTitle: string;
  originalTitle: string | null;
  titleType: string;
  startYear: number | null;
  endYear: number | null;
  runtimeMinutes: number | null;
  plot: string | null;
  posterUrl: string | null;
  rating: number | null;
  votes: number;
}

/**
 * One credit of a title: a person and what they did on it.
 * @property personId   - The nconst, used in routes like `/persons/:id`.
 * @property name       - The person's name.
 * @property category   - Credit category, e.g. `actor` or `director`.
 * @property job        - Job description, or `null`.
 * @property characters - Characters played; empty when none.
 */
export interface Credit {
  personId: string;
  name: string;
  category: string;
  job: string | null;
  characters: string[];
}

/**
 * One title in full, as shown on its title page.
 * @property awards  - Awards text from OMDb, or `null`.
 * @property genres  - Genre names, alphabetical.
 * @property credits - Credits in billing order.
 */
export interface TitleDetail extends Title {
  awards: string | null;
  genres: string[];
  credits: Credit[];
}

/**
 * One page of a list, in the form the UI needs for pagination.
 * @template T - The item type.
 * @property items       - The items on this page.
 * @property total       - Number of items across all pages.
 * @property offset      - Number of items skipped before this page.
 * @property limit       - Page size used.
 * @property hasPrevious - Whether there is a page before this one.
 * @property hasNext     - Whether there is a page after this one.
 */
export interface Page<T> {
  items: T[];
  total: number;
  offset: number;
  limit: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

/**
 * The app's internal representation of a user's public profile.
 * @property id        - The uconst, taken from the user's URI.
 * @property username  - The name the user logs in with.
 * @property firstName - The user's first name.
 * @property lastName  - The user's last name.
 * @property email     - The user's email address.
 * @property createdAt - When the account was created.
 */
export interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: Date;
}

/**
 * A title in a search result: only what a result list needs.
 * @property id - The tconst, used in routes like `/titles/:id`.
 */
export interface TitleSummary {
  id: string;
  primaryTitle: string;
  startYear: number | null;
}  

/**
 * What it takes to create an account: the sign-up form's fields.
 * @property password - In plain text; only ever sent to the backend.
 */
export interface NewUser {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

/**
 * Changes to a user's profile: only the fields that changed. The username
 * cannot be changed, and the password is changed with `PasswordChange`.
 */
export type UserUpdate = Partial<Pick<User, "firstName" | "lastName" | "email">>;

/**
 * What it takes to change the password.
 * @property currentPassword - The password the user has now, in plain text.
 * @property newPassword     - The new password, in plain text.
 */
export interface PasswordChange {
  currentPassword: string;
  newPassword: string;
}

/**
 * A movie that shares genres with another title: a `Title` plus the match.
 * @property similarityScore - Number of shared genres; higher means more similar.
 * @property commonGenres    - The shared genre names.
 */
export interface SimilarTitle extends Title {
  similarityScore: number;
  commonGenres: string[];
}

/**
 * An actor of a title, ranked by name rating.
 * @property id         - The nconst, used in routes like `/persons/:id`.
 * @property nameRating - The actor's name rating (1-D.7), or `null`.
 */
export interface Actor {
  id: string;
  name: string;
  nameRating: number | null;
}

/**
 * An actor found in the cast of one of the most-voted titles.
 * @property id       - The nconst, used in routes like `/persons/:id`.
 * @property name     - The actor's name.
 * @property knownFor - Name of the title the actor was found through.
 */
export interface LeadActor {
  id: string;
  name: string;
  knownFor: string;
}

/**
 * The app's internal representation of a person.
 * @property id          - The nconst, used in routes like `/persons/:id`.
 * @property name        - The person's name.
 * @property nameRating  - The person's name rating (1-D.7), or `null`.
 * @property professions - Profession names, alphabetical.
 */
export interface Person {
  id: string;
  name: string;
  birthYear: number | null;
  deathYear: number | null;
  nameRating: number | null;
  professions: string[];
}

/**
 * One person in full, as shown on their person page.
 * @property roles    - Distinct credit categories, alphabetical.
 * @property knownFor - Titles the person is known for, alphabetical.
 */
export interface PersonDetail extends Person {
  roles: string[];
  knownFor: Title[];
}

/**
 * One title credit of a person: a title and what the person did on it.
 * @property titleId    - The tconst, used in routes like `/titles/:id`.
 * @property category   - Credit category, e.g. `actor` or `director`.
 * @property job        - Job description, or `null`.
 * @property characters - Characters played; empty when none.
 */
export interface PersonCredit {
  titleId: string;
  primaryTitle: string;
  category: string;
  job: string | null;
  characters: string[];
}

/**
 * A person who shares titles with another person.
 * @property id        - The nconst, used in routes like `/persons/:id`.
 * @property frequency - Number of titles the two share.
 */
export interface CoPlayer {
  id: string;
  name: string;
  frequency: number;
}

/**
 * A word associated with a person's titles.
 * @property frequency - How often the word occurs.
 */
export interface PersonWord {
  word: string;
  frequency: number;
}

/**
 * A user's bookmark of a title or a person. Both kinds share this one shape,
 * so the UI can list them the same way.
 * @property kind      - What is bookmarked: `title` or `person`.
 * @property id        - The tconst or nconst of the bookmarked title or person,
 *                       used in routes like `/titles/:id` and to remove the bookmark.
 * @property name      - The title's primary title or the person's name.
 * @property createdAt - When the bookmark was created.
 */
export interface Bookmark {
  kind: "title" | "person";
  id: string;
  name: string;
  createdAt: Date;
}

/**
 * One search in a user's search history.
 * @property id        - The sconst, used to delete the entry.
 * @property search    - The search as the backend logged it.
 * @property createdAt - When the search was made.
 */
export interface SearchHistoryEntry {
  id: string;
  search: string;
  createdAt: Date;
}

/**
 * A word associated with the titles that match all the given words.
 * @property word  - The word.
 * @property count - How many of the matching titles the word is indexed for.
 */
export interface RelatedWord {
  word: string;
  count: number;
}

/**
 * A user's active rating of a title, as shown in the rating history.
 * @property id           - The tconst of the rated title, used in routes like
 *                          `/titles/:id` and to remove the rating.
 * @property primaryTitle - Name of the title.
 * @property rating       - The user's rating, 1–10.
 * @property lastChange   - When the rating was given or last changed.
 */
export interface Rating {
  id: string;
  primaryTitle: string;
  rating: number;
  lastChange: Date;
}

/**
 * The logged-in user's active rating of one title, as shown on the title page.
 * @property titleId   - The tconst of the rated title.
 * @property rating    - The user's rating, 1–10.
 * @property updatedAt - When the rating was given or last changed.
 */
export interface UserRating {
  titleId: string;
  rating: number;
  updatedAt: Date;
}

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

export interface Bookmark {
  kind: "title" | "person";
  id: string;
  name: string;
  createdAt: Date;
}

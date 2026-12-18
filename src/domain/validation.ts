/**
 * Validation rules for forms, copied from the backend's `validation.ts`.
 *
 * These are for feedback only: they let a form show what is wrong before it
 * is submitted. The backend checks every request again, so if these rules
 * drift from the backend's, the user just gets the backend's 400 instead.
 * Keep them in step with the backend when its rules change.
 */
import type { NewUser, PasswordChange, UserUpdate } from "./models";

/** Maximum length of a first or last name. */
const NAME_MAX = 50;
/** Maximum length of an email. */
const EMAIL_MAX = 256;
/** Minimum password length. */
export const PASSWORD_MIN = 8;
/** Maximum password length. */
export const PASSWORD_MAX = 128;
/** Lowest rating a user can give a title. Same as the backend. */
export const RATING_MIN = 1;
/** Highest rating a user can give a title. Same as the backend. */
export const RATING_MAX = 10;

/** Allowed usernames: 3–50 letters, digits, `_`, `.` or `-`. Same as the backend. */
const USERNAME = /^[A-Za-z0-9_.-]{3,50}$/;
/**
 * The backend's loose email check: something@something.something.
 * Stricter than `type="email"`, which also accepts `a@b`, and unlike it
 * accepts non-ASCII like `søren@post.dk`.
 */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Checks a first or last name. Like the backend, it trims it first.
 * @param value - The name typed so far.
 * @param label - How to name the field in the message, e.g. "first name".
 * @returns A message, or `undefined` when the name is valid.
 */
function validateName(value: string, label: string): string | undefined {
  const name = value.trim();
  if (!name) return `Please enter your ${label}.`;
  if (name.length > NAME_MAX) return `At most ${NAME_MAX} characters.`;
}

/**
 * Checks an email. Like the backend, it trims it first.
 * @param value - The email typed so far.
 * @returns A message, or `undefined` when the email is valid.
 */
function validateEmail(value: string): string | undefined {
  const email = value.trim();
  if (!email) return "Please enter your email.";
  if (email.length > EMAIL_MAX) return `At most ${EMAIL_MAX} characters.`;
  if (!EMAIL.test(email)) return "Please enter a valid email.";
}

/**
 * Checks a password against the backend's password rules.
 * @param password - The password typed so far.
 * @param username - The username typed so far; the password may not equal it, ignoring case.
 * @param currentPassword - When changing the password: the new one may not equal it.
 * @returns One message per broken rule; empty when the password is valid.
 */
function validatePassword(password: string, username: string, currentPassword?: string): string[] {
  const problems: string[] = [];
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX)
    problems.push(`${PASSWORD_MIN}–${PASSWORD_MAX} characters`);
  if (!/[a-z]/.test(password)) problems.push("a lower case letter");
  if (!/[A-Z]/.test(password)) problems.push("an upper case letter");
  if (!/[0-9]/.test(password)) problems.push("a number");
  if (!/[^A-Za-z0-9\s]/.test(password)) problems.push("a special character");

  // Like the backend: the username is trimmed, the password is not, and case is ignored
  const name = username.trim();
  if (name && password.toLowerCase() === name.toLowerCase())
    problems.push("not the same as the username");
  // Compared exactly, as the backend does
  if (currentPassword && password === currentPassword)
    problems.push("not the same as the current password");
  return problems;
}

/** A field of the sign-up form. */
export type NewUserField = keyof NewUser | "confirmPassword";
/** One message per invalid field; a field that is missing is valid. */
export type NewUserProblems = Partial<Record<NewUserField, string>>;

/**
 * Checks the sign-up form against the backend's rules for `POST /api/users`.
 * Like the backend, it trims names, username and email before checking them.
 * @param form - The values typed so far.
 * @param confirmPassword - The repeated password; must equal `form.password`.
 * @returns A message for each invalid field; empty when the form can be sent.
 */
export function validateNewUser(form: NewUser, confirmPassword: string): NewUserProblems {
  const problems: NewUserProblems = {
    firstName: validateName(form.firstName, "first name"),
    lastName: validateName(form.lastName, "last name"),
    email: validateEmail(form.email),
  };

  if (!USERNAME.test(form.username.trim()))
    problems.username = "3–50 characters: letters, digits, _ . or -";

  const password = validatePassword(form.password, form.username);
  if (password.length) problems.password = `Password needs: ${password.join(", ")}.`;

  if (!confirmPassword) problems.confirmPassword = "Please repeat your password.";
  else if (confirmPassword !== form.password) problems.confirmPassword = "Passwords do not match.";

  return withoutValid(problems);
}

/** One message per invalid field of the profile form; a field that is missing is valid. */
export type UserUpdateProblems = Partial<Record<keyof UserUpdate, string>>;

/**
 * Checks the profile form against the backend's rules for `PATCH /api/users/{uconst}`.
 * Checks every field, also the unchanged ones, since all of them are shown.
 * @param form - The values typed so far.
 * @returns A message for each invalid field; empty when the form can be sent.
 */
export function validateUserUpdate(form: Required<UserUpdate>): UserUpdateProblems {
  return withoutValid({
    firstName: validateName(form.firstName, "first name"),
    lastName: validateName(form.lastName, "last name"),
    email: validateEmail(form.email),
  });
}

/** A field of the change-password form. */
export type PasswordChangeField = keyof PasswordChange | "confirmPassword";
/** One message per invalid field; a field that is missing is valid. */
export type PasswordChangeProblems = Partial<Record<PasswordChangeField, string>>;

/**
 * Checks the change-password form against the backend's rules for
 * `PUT /api/users/{uconst}/password`.
 * @param change - The current and new password typed so far.
 * @param confirmPassword - The repeated new password; must equal `change.newPassword`.
 * @param username - The user's username; the new password may not equal it, ignoring case.
 * @returns A message for each invalid field; empty when the form can be sent.
 */
export function validatePasswordChange(
  change: PasswordChange,
  confirmPassword: string,
  username: string,
): PasswordChangeProblems {
  const problems: PasswordChangeProblems = {};

  if (!change.currentPassword) problems.currentPassword = "Please enter your current password.";

  const password = validatePassword(change.newPassword, username, change.currentPassword);
  if (password.length) problems.newPassword = `Password needs: ${password.join(", ")}.`;

  if (!confirmPassword) problems.confirmPassword = "Please repeat your new password.";
  else if (confirmPassword !== change.newPassword) problems.confirmPassword = "Passwords do not match.";

  return problems;
}

/** Drops the fields whose message is `undefined`, so an empty object means valid. */
function withoutValid<T extends Record<string, string | undefined>>(problems: T): Partial<T> {
  return Object.fromEntries(Object.entries(problems).filter(([, message]) => message)) as Partial<T>;
}

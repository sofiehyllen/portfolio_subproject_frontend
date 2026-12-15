/**
 * Validation rules for forms, copied from the backend's `validation.ts`.
 *
 * These are for feedback only: they let a form show what is wrong before it
 * is submitted. The backend checks every request again, so if these rules
 * drift from the backend's, the user just gets the backend's 400 instead.
 * Keep them in step with the backend when its rules change.
 */
import type { NewUser } from "./models";

/** Maximum length of a first or last name. */
export const NAME_MAX = 50;
/** Maximum length of an email. */
export const EMAIL_MAX = 256;
/** Minimum password length. */
export const PASSWORD_MIN = 8;
/** Maximum password length. */
export const PASSWORD_MAX = 128;

/**
 * Not blank: at least one character that is not a space. The backend trims names.
 * A string for an input's `pattern` attribute, which must match the whole value.
 */
export const NOT_BLANK_PATTERN = ".*\\S.*";
/**
 * The backend's loose email check: something@something.something.
 * Stricter than `type="email"`, which also accepts `a@b`, and unlike it
 * accepts non-ASCII like `søren@post.dk`.
 * A string for an input's `pattern` attribute, which must match the whole value.
 */
export const EMAIL_PATTERN = "[^\\s@]+@[^\\s@]+\\.[^\\s@]+";

/** Allowed usernames: 3–50 letters, digits, `_`, `.` or `-`. Same as the backend. */
const USERNAME = /^[A-Za-z0-9_.-]{3,50}$/;
/** `EMAIL_PATTERN` as a RegExp, anchored like the `pattern` attribute. */
const EMAIL = new RegExp(`^(?:${EMAIL_PATTERN})$`);

/**
 * Checks a password against the backend's password rules.
 * @param password - The password typed so far.
 * @param username - The username typed so far; the password may not equal it.
 * @param currentPassword - When changing the password: the new one may not equal it.
 * @returns One message per broken rule; empty when the password is valid.
 */
export function validatePassword(password: string, username: string, currentPassword?: string): string[] {
  const problems: string[] = [];
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX)
    problems.push(`${PASSWORD_MIN}–${PASSWORD_MAX} characters`);
  if (!/[a-z]/.test(password)) problems.push("a lower case letter");
  if (!/[A-Z]/.test(password)) problems.push("an upper case letter");
  if (!/[0-9]/.test(password)) problems.push("a number");
  if (!/[^A-Za-z0-9\s]/.test(password)) problems.push("a special character");

  // The backend trims the username but not the password before comparing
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
  const problems: NewUserProblems = {};

  const firstName = form.firstName.trim();
  if (!firstName) problems.firstName = "Please enter your first name.";
  else if (firstName.length > NAME_MAX) problems.firstName = `At most ${NAME_MAX} characters.`;

  const lastName = form.lastName.trim();
  if (!lastName) problems.lastName = "Please enter your last name.";
  else if (lastName.length > NAME_MAX) problems.lastName = `At most ${NAME_MAX} characters.`;

  if (!USERNAME.test(form.username.trim()))
    problems.username = "3–50 characters: letters, digits, _ . or -";

  const email = form.email.trim();
  if (!email) problems.email = "Please enter your email.";
  else if (email.length > EMAIL_MAX) problems.email = `At most ${EMAIL_MAX} characters.`;
  else if (!EMAIL.test(email)) problems.email = "Please enter a valid email.";

  const password = validatePassword(form.password, form.username);
  if (password.length) problems.password = `Password needs: ${password.join(", ")}.`;

  if (!confirmPassword) problems.confirmPassword = "Please repeat your password.";
  else if (confirmPassword !== form.password) problems.confirmPassword = "Passwords do not match.";

  return problems;
}

/**
 * Validation rules for forms, copied from the backend's `validation.ts`.
 *
 * These are for feedback only: they let a form show what is wrong before it
 * is submitted. The backend checks every request again, so if these rules
 * drift from the backend's, the user just gets the backend's 400 instead.
 * Keep them in step with the backend when its rules change.
 *
 * The `*_PATTERN` strings are for an input's `pattern` attribute, which must
 * match the whole value (no `^`/`$` needed).
 */

/** Maximum length of a first or last name. */
export const NAME_MAX = 50;
/** Not blank: at least one character that is not a space. The backend trims names. */
export const NOT_BLANK_PATTERN = ".*\\S.*";

/** Allowed usernames: 3–50 letters, digits, `_`, `.` or `-`. */
export const USERNAME_PATTERN = "[A-Za-z0-9_.\\-]{3,50}";

/** Maximum length of an email. */
export const EMAIL_MAX = 256;
/**
 * The backend's loose email check: something@something.something.
 * Stricter than `type="email"`, which also accepts `a@b`.
 */
export const EMAIL_PATTERN = "[^\\s@]+@[^\\s@]+\\.[^\\s@]+";

/** Minimum password length. */
export const PASSWORD_MIN = 8;
/** Maximum password length. */
export const PASSWORD_MAX = 128;

/**
 * Checks a password against the backend's password rules.
 * @param password - The password typed so far.
 * @param username - The username typed so far; the password may not equal it.
 * @param currentPassword - When changing the password: the new one may not equal it.
 * @returns One message per broken rule; empty when the password is valid.
 */
export function passwordProblems(password: string, username: string, currentPassword?: string): string[] {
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

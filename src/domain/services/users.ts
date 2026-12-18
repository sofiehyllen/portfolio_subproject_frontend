/**
 * User services: signing up, changing the logged-in user's profile and
 * password, and deleting the account. Logging in and out is in `auth.ts`.
 *
 * Only operations with rules, several backend calls or errors the user must
 * see get a service. Plain reads go straight to `api/` and are mapped with
 * `domain/mappers.ts` by the caller.
 *
 * The services turn the backend's error responses (status codes) into the
 * errors below, so the presentation layer never has to know what the
 * backend's answers look like.
 */
import { ApiError } from "@api/http";
import * as usersApi from "@api/users";
import { toNewUserDto, toPasswordUpdateDto, toUser, toUserUpdateDto } from "../mappers";
import type { NewUser, PasswordChange, User, UserUpdate } from "../models";
import { login } from "./auth";

// Messages for the user. The backend's own error messages are technical, so
// they are never shown; these are, so every form says the same thing.

/** The username is taken (sign-up). */
const USERNAME_TAKEN_MESSAGE = "This username is already taken. Please choose another.";
/** The email is taken (sign-up and profile). */
const EMAIL_TAKEN_MESSAGE = "An account with this email already exists.";
/** The backend refused a field the form had accepted. */
const FIELDS_REFUSED_MESSAGE = "Some of the fields were not accepted. Check them and try again.";
/** The backend refused a new password the form had accepted. */
const PASSWORD_REFUSED_MESSAGE = "The new password was not accepted. Check the password rules and try again.";
/** The current password is wrong (password change). */
const WRONG_CURRENT_PASSWORD_MESSAGE = "This is not your current password.";

/**
 * Thrown by `signup()` when the account was created but logging into it
 * failed. The user should log in by hand, not sign up again: the username
 * is taken now.
 */
export class AccountCreatedError extends Error {
  constructor() {
    super("Your account was created, but we could not log you in. Please log in.");
    this.name = "AccountCreatedError";
  }
}

/**
 * Thrown by `signup()` when the backend refuses the new account. The message
 * can be shown to the user. `field` is set when the username or email is taken.
 */
export class SignupError extends Error {
  field?: "username" | "email";

  constructor(message: string, field?: "username" | "email") {
    super(message);
    this.name = "SignupError";
    this.field = field;
  }
}

/**
 * Thrown by `updateProfile()` when the backend refuses the changes. The message
 * can be shown to the user. `field` is set when the email is taken.
 */
export class ProfileError extends Error {
  field?: "email";

  constructor(message: string, field?: "email") {
    super(message);
    this.name = "ProfileError";
    this.field = field;
  }
}

/**
 * Thrown by `changePassword()` when the backend refuses the new password. The
 * message can be shown to the user. `field` is set when the current password is wrong.
 */
export class PasswordChangeError extends Error {
  field?: "currentPassword";

  constructor(message: string, field?: "currentPassword") {
    super(message);
    this.name = "PasswordChangeError";
    this.field = field;
  }
}

/**
 * Creates an account and logs straight into it. Registration does not set the
 * login cookie, so this logs in with the same username and password after.
 * @param newUser - The sign-up form's fields.
 * @returns The new, logged-in user.
 * @throws {SignupError} When the fields are invalid or the username or email is taken.
 * @throws {AccountCreatedError} When the account was created but the login after it failed.
 */
export async function signup(newUser: NewUser): Promise<User> {
  try {
    await usersApi.register(toNewUserDto(newUser));
  } catch (err) {
    // 409: the backend's message says which field is taken ("Username already taken"
    // or "Email already taken"). It is only read here, never shown.
    if (err instanceof ApiError && err.status === 409) {
      if (/username/i.test(err.message)) throw new SignupError(USERNAME_TAKEN_MESSAGE, "username");
      if (/email/i.test(err.message)) throw new SignupError(EMAIL_TAKEN_MESSAGE, "email");
      throw new SignupError(FIELDS_REFUSED_MESSAGE);
    }
    // 400: a field broke the backend's rules. The form checks the same rules
    // first, so this only happens if the two drift apart.
    if (err instanceof ApiError && err.status === 400) throw new SignupError(FIELDS_REFUSED_MESSAGE);
    throw err;
  }
  try {
    return await login(newUser.username, newUser.password);
  } catch {
    throw new AccountCreatedError();
  }
}

/**
 * Changes the user's first name, last name and/or email.
 * @param id - The user's id.
 * @param changes - Only the fields that changed.
 * @returns The user as the backend stored it (names trimmed, email lowercased).
 * @throws {ProfileError} When the fields are invalid or the email is taken.
 */
export async function updateProfile(id: string, changes: UserUpdate): Promise<User> {
  try {
    return toUser(await usersApi.updateUser(id, toUserUpdateDto(changes)));
  } catch (err) {
    // 400: a field broke the backend's rules (the form checks them first). 409: the email is taken.
    if (err instanceof ApiError && err.status === 400) throw new ProfileError(FIELDS_REFUSED_MESSAGE);
    if (err instanceof ApiError && err.status === 409) throw new ProfileError(EMAIL_TAKEN_MESSAGE, "email");
    throw err;
  }
}

/**
 * Changes the user's password.
 * @param id - The user's id.
 * @param change - The current and the new password.
 * @throws {PasswordChangeError} When the new password breaks the rules or the current one is wrong.
 */
export async function changePassword(id: string, change: PasswordChange): Promise<void> {
  try {
    await usersApi.changePassword(id, toPasswordUpdateDto(change));
  } catch (err) {
    // 400: the new password broke the backend's rules (the form checks them first).
    // 403: the current password is wrong.
    if (err instanceof ApiError && err.status === 400) throw new PasswordChangeError(PASSWORD_REFUSED_MESSAGE);
    if (err instanceof ApiError && err.status === 403)
      throw new PasswordChangeError(WRONG_CURRENT_PASSWORD_MESSAGE, "currentPassword");
    throw err;
  }
}

/**
 * Deletes the user's account and everything that belongs to it. The backend
 * also clears the login cookie, so the user is logged out afterwards.
 * @param id - The user's id.
 * @throws {ApiError} When the request fails.
 */
export function deleteAccount(id: string): Promise<void> {
  return usersApi.deleteUser(id);
}
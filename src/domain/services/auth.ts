/**
 * Auth services: logging in, signing up and changing the logged-in account.
 *
 * Only operations with rules, several backend calls or errors the user must
 * see get a service. Plain reads go straight to `api/` and are mapped with
 * `domain/mappers.ts` by the caller.
 *
 * The services turn the backend's error responses (status codes) into the
 * errors below, so the presentation layer never has to know what the
 * backend's answers look like.
 */
import * as authApi from "@api/auth";
import { ApiError } from "@api/http";
import * as usersApi from "@api/users";
import { toNewUserDto, toPasswordUpdateDto, toUser, toUserUpdateDto } from "../mappers";
import type { NewUser, PasswordChange, User, UserUpdate } from "../models";

/** Thrown by `login()` when the username or password is wrong. */
export class LoginError extends Error {
  constructor() {
    super("Wrong username or password.");
    this.name = "LoginError";
  }
}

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
 * Logs in and returns the logged-in user. Two requests: the login sets the
 * cookie, and only the backend can then say who that cookie belongs to.
 * @param username - The username.
 * @param password - The password in plain text.
 * @returns The logged-in user.
 * @throws {LoginError} When the username or password is wrong.
 */
export async function login(username: string, password: string): Promise<User> {
  try {
    await authApi.login(username, password);
  } catch (err) {
    // 401: wrong username or password
    if (err instanceof ApiError && err.status === 401) throw new LoginError();
    throw err;
  }
  return toUser(await authApi.getMe());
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
    // 400: the broken field rules. 409: "Username already taken" or "Email already taken".
    if (err instanceof ApiError && (err.status === 400 || err.status === 409)) {
      const field = err.status !== 409 ? undefined
        : /username/i.test(err.message) ? "username"
        : /email/i.test(err.message) ? "email"
        : undefined;
      throw new SignupError(err.message, field);
    }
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
    // 400: the broken field rules. 409: "Email already taken".
    if (err instanceof ApiError && err.status === 400) throw new ProfileError(err.message);
    if (err instanceof ApiError && err.status === 409)
      throw new ProfileError("Another account already uses this email.", "email");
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
    // 400: the broken password rules. 403: the current password is wrong.
    if (err instanceof ApiError && err.status === 400) throw new PasswordChangeError(err.message);
    if (err instanceof ApiError && err.status === 403)
      throw new PasswordChangeError("This is not your current password.", "currentPassword");
    throw err;
  }
}

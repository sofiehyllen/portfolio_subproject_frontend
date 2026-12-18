/**
 * Auth services: finding out who is logged in, logging in and logging out.
 * Operations on the user's account (signing up, changing the profile or
 * password, deleting the account) are in `users.ts`.
 *
 * Only operations with rules, several backend calls or errors the user must
 * see get a service. Plain reads go straight to `api/` and are mapped with
 * `domain/mappers.ts` by the caller.
 *
 * The service turns the backend's error responses (status codes) into the
 * errors below, so the presentation layer never has to know what the
 * backend's answers look like.
 */
import * as authApi from "@api/auth";
import { ApiError } from "@api/http";
import { toUser } from "../mappers";
import type { User } from "../models";

/** Thrown by `login()` when the username or password is wrong or missing. */
export class LoginError extends Error {
  constructor() {
    super("Wrong username or password.");
    this.name = "LoginError";
  }
}

/**
 * Asks the backend who the login cookie belongs to.
 * @returns The logged-in user, or `null` when nobody is logged in (the
 *          backend answers 401: no cookie, or an expired one).
 * @throws {ApiError} When the request fails for any other reason, e.g. the
 *         backend cannot be reached. That does not tell whether anyone is
 *         logged in, so the caller decides what to show.
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    return toUser(await authApi.getMe());
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null; // nobody logged in
    throw err;
  }
}

/**
 * Logs in and returns the logged-in user. Two requests: the login sets the
 * cookie, and only the backend can then say who that cookie belongs to.
 * @param username - The username.
 * @param password - The password in plain text.
 * @returns The logged-in user.
 * @throws {LoginError} When the username or password is wrong or missing.
 * @throws {ApiError} When the request fails for any other reason, e.g. the
 *         backend cannot be reached.
 */
export async function login(username: string, password: string): Promise<User> {
  try {
    await authApi.login(username, password);
  } catch (err) {
    // 400: the username or password is missing (e.g. a username of only spaces,
    // which the form's `required` lets through). 401: wrong username or password.
    if (err instanceof ApiError && (err.status === 400 || err.status === 401)) throw new LoginError();
    throw err;
  }
  return toUser(await authApi.getMe());
}

/**
 * Logs out: the backend expires the login cookie.
 * @throws {ApiError} When the request fails.
 */
export function logout(): Promise<void> {
  return authApi.logout();
}
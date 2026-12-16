/**
 * Auth services: logging in. Operations on the user's account (signing up,
 * changing the profile or password) are in `users.ts`.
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

/** Thrown by `login()` when the username or password is wrong. */
export class LoginError extends Error {
  constructor() {
    super("Wrong username or password.");
    this.name = "LoginError";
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

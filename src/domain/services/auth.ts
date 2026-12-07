/**
 * Auth services: the auth operations that are more than a single request.
 *
 * Only operations with rules or several backend calls get a service. 
 * Plain reads go straight to `api/` and are mapped with `domain/mappers.ts` 
 * by the caller.
 */
import * as authApi from "@api/auth";
import { toUser } from "../mappers";
import type { User } from "../models";

/**
 * Logs in and returns the logged-in user. Two requests: the login sets the
 * cookie, and only the backend can then say who that cookie belongs to.
 * @param username - The username.
 * @param password - The password in plain text.
 * @returns The logged-in user.
 * @throws {ApiError} 401 on wrong username or password.
 */
export async function login(username: string, password: string): Promise<User> {
  await authApi.login(username, password);
  return toUser(await authApi.getMe());
}

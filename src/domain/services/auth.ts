/**
 * Auth services: the auth operations that are more than a single request.
 *
 * Only operations with rules or several backend calls get a service. 
 * Plain reads go straight to `api/` and are mapped with `domain/mappers.ts` 
 * by the caller.
 */
import * as authApi from "@api/auth";
import * as usersApi from "@api/users";
import { toNewUserDto, toUser } from "../mappers";
import type { NewUser, User } from "../models";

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

/**
 * Creates an account and logs straight into it. Registration does not set the
 * login cookie, so this logs in with the same username and password after.
 * @param newUser - The sign-up form's fields.
 * @returns The new, logged-in user.
 * @throws {ApiError} 400 on invalid fields, 409 when the username or email is taken.
 * @throws {AccountCreatedError} When the account was created but the login after it failed.
 */
export async function signup(newUser: NewUser): Promise<User> {
  await usersApi.register(toNewUserDto(newUser));
  try {
    return await login(newUser.username, newUser.password);
  } catch {
    throw new AccountCreatedError();
  }
}

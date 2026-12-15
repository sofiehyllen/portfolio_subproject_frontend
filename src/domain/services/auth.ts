/**
 * Auth services: the auth operations that are more than a single request.
 *
 * Only operations with rules or several backend calls get a service. 
 * Plain reads go straight to `api/` and are mapped with `domain/mappers.ts` 
 * by the caller.
 */
import * as authApi from "@api/auth";
import { ApiError } from "@api/http";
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

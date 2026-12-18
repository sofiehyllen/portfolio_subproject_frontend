/**
 * AuthProvider: finds out who is logged in and updates it on login, signup, logout and 401s.
 *
 * Part of the presentation layer. It wraps the whole app (in `main.tsx`) and
 * provides `AuthContext` to every page and component. Every operation goes
 * through `domain/services/auth.ts` or `domain/services/users.ts`.
 *
 * The JWT lives in an HttpOnly cookie that scripts cannot read, so the
 * provider asks the backend instead:
 * - On start, `getCurrentUser()` tells who the cookie belongs to. Until it
 *   answers, `user` is `undefined`, after that it is the user or `null`.
 * - `login()` logs in and then fetches the user.
 * - `signup()` creates the account and then logs straight into it.
 * - `updateProfile()` saves the changes and then updates the user.
 * - `logout()` and `deleteAccount()` clear the user once the backend has
 *   expired the cookie.
 * - Any other 401 from the backend (not a failed login) also clears the user,
 *   since it means the cookie is gone or expired.
 */
import { useEffect, useState, type ReactNode } from "react";
import { setUnauthorizedHandler } from "@api/http";
import type { NewUser, User, UserUpdate } from "../domain/models";
import * as authService from "../domain/services/auth";
import * as usersService from "../domain/services/users";
import { AuthContext } from "./AuthContext";

/** Asks the backend who is logged in and provides the answer to the whole app. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  // On start: register the 401 handler and ask who the cookie belongs to.
  // Runs once; the cleanup removes the handler if the provider unmounts.
  useEffect(() => {
    // Any 401 from the backend means the token is gone or expired.
    setUnauthorizedHandler(() => setUser(null));
    authService
      .getCurrentUser()
      .then(setUser)
      // The backend could not be reached, so nobody can be shown as logged in.
      // Pages show the error themselves when their own requests fail.
      .catch(() => setUser(null));
    return () => setUnauthorizedHandler(undefined);
  }, []);

  /**
   * Logs in and stores the user. On failure the user stays as it was.
   * @throws {LoginError} When the username or password is wrong.
   * @throws {ApiError} When the request fails for any other reason.
   */
  async function login(username: string, password: string) {
    setUser(await authService.login(username, password));
  }

  /**
   * Creates the account, logs into it and stores the user.
   * @throws {SignupError} When the fields are invalid or the username or email is taken.
   * @throws {AccountCreatedError} When the account was created but the login after it failed.
   */
  async function signup(newUser: NewUser) {
    setUser(await usersService.signup(newUser));
  }

  /**
   * Logs out. The user is cleared only once the backend has expired the
   * cookie, so a failed logout does not show the user as logged out.
   * @throws {ApiError} When the request fails.
   */
  async function logout() {
    await authService.logout();
    setUser(null);
  }

  /**
   * The logged-in user, for operations that need their id.
   * @throws {Error} When nobody is logged in, or it is not known yet.
   */
  function requireUser(): User {
    if (!user) throw new Error("Not logged in");
    return user;
  }

  /**
   * Saves changes to the logged-in user's profile and stores the updated user,
   * so the header and other components show the new values at once.
   * @returns The updated user.
   * @throws {ProfileError} When the fields are invalid or the email is taken.
   */
  async function updateProfile(changes: UserUpdate): Promise<User> {
    const updated = await usersService.updateProfile(requireUser().id, changes);
    setUser(updated);
    return updated;
  }

  /**
   * Deletes the logged-in user's account, then clears the user.
   * @throws {ApiError} When the request fails; the user stays logged in.
   */
  async function deleteAccount() {
    await usersService.deleteAccount(requireUser().id);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, updateProfile, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
}
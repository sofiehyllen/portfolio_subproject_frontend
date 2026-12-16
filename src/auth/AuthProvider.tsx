/**
 * AuthProvider: finds out who is logged in and updates it on login, signup, logout and 401s.
 *
 * Part of the presentation layer. It wraps the whole app (in `main.tsx`) and
 * provides `AuthContext` to every page and component.
 *
 * The JWT lives in an HttpOnly cookie that scripts cannot read, so the
 * provider asks the backend instead:
 * - On start, `GET /api/auth/me` tells who the cookie belongs to. Until it
 *   answers, `user` is `undefined`; after that it is the user or `null`.
 * - `login()` goes through `domain/services/auth.ts`, which logs in and
 *   then fetches the user.
 * - `signup()` goes through `domain/services/users.ts`, which creates
 *   the account and then logs straight into it.
 * - `updateProfile()` also goes through `users.ts`, and then updates the user.
 * - `logout()` asks the backend to expire the cookie and clears the user.
 * - Any other 401 from the backend (not a failed login) also clears the user,
 *   since it means the cookie is gone or expired.
 */
import { useEffect, useState, type ReactNode } from "react";
import * as authApi from "@api/auth";
import { setUnauthorizedHandler } from "@api/http";
import * as usersApi from "@api/users";
import { toUser } from "../domain/mappers";
import type { NewUser, User, UserUpdate } from "../domain/models";
import * as authService from "../domain/services/auth";
import * as usersService from "../domain/services/users";
import { AuthContext } from "./AuthContext";

/** Asks the backend who is logged in and provides the answer to the whole app. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    // Any 401 from the backend means the token is gone or expired.
    setUnauthorizedHandler(() => setUser(null));
    authApi
      .getMe()
      .then((dto) => setUser(toUser(dto)))
      .catch(() => setUser(null));
    return () => setUnauthorizedHandler(undefined);
  }, []);

  async function login(username: string, password: string) {
    setUser(await authService.login(username, password)); // throws LoginError on a wrong password
  }

  async function signup(newUser: NewUser) {
    // throws SignupError if refused, AccountCreatedError if only the login failed
    setUser(await usersService.signup(newUser));
  }

  async function logout() {
    await authApi.logout();
    setUser(null);
  }

  function requireUser(): User {
    if (!user) throw new Error("Not logged in");
    return user;
  }

  async function updateProfile(changes: UserUpdate): Promise<User> {
    // throws ProfileError if refused
    const updated = await usersService.updateProfile(requireUser().id, changes);
    setUser(updated); // the navbar and other pages see the new name/email at once
    return updated;
  }

  async function deleteAccount() {
    await usersApi.deleteUser(requireUser().id); // the backend clears the login cookie
    setUser(null); // RequireAuth then sends the user from /profile to /login
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, updateProfile, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

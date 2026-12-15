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
 * - `signup()` also goes through `domain/services/auth.ts`, which creates
 *   the account and then logs straight into it.
 * - `updateProfile()` and `changePassword()` go through the same services,
 *   which turn the backend's error responses into errors the pages can show.
 * - `logout()` asks the backend to expire the cookie and clears the user.
 * - Any other 401 from the backend (not a failed login) also clears the user,
 *   since it means the cookie is gone or expired.
 */
import { useEffect, useState, type ReactNode } from "react";
import * as authApi from "@api/auth";
import { setUnauthorizedHandler } from "@api/http";
import * as usersApi from "@api/users";
import { toUser } from "../domain/mappers";
import type { NewUser, PasswordChange, User, UserUpdate } from "../domain/models";
import * as authService from "../domain/services/auth";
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
    setUser(await authService.signup(newUser));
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
    const updated = await authService.updateProfile(requireUser().id, changes);
    setUser(updated); // the navbar and other pages see the new name/email at once
    return updated;
  }

  async function changePassword(change: PasswordChange) {
    // throws PasswordChangeError if refused
    await authService.changePassword(requireUser().id, change);
  }

  async function deleteAccount() {
    await usersApi.deleteUser(requireUser().id); // the backend clears the login cookie
    setUser(null); // RequireAuth then sends the user from /profile to /login
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, updateProfile, changePassword, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

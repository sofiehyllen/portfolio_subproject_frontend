/**
 * Auth context: who is logged in, shared with every component.
 *
 * Part of the presentation layer. It holds UI state only: the server checks
 * the token on every protected request, so this state decides what the user
 * sees, never what they may do.
 *
 * `user` has three states:
 * - `undefined` — not checked yet (the app has just started)
 * - `null`      — nobody is logged in
 * - a `User`    — the logged-in user, as a domain model (never a DTO)
 *
 * Components read the state with `useAuth()`. The state itself is created
 * and kept up to date by `AuthProvider.tsx`.
 *
 */
import { createContext, useContext } from "react";
import type { NewUser, PasswordChange, User, UserUpdate } from "../domain/models";

export interface AuthState {
  /** undefined = not checked yet, null = logged out. */
  user: User | null | undefined;
  login: (username: string, password: string) => Promise<void>;
  /** Creates an account and logs into it. */
  signup: (newUser: NewUser) => Promise<void>;
  logout: () => Promise<void>;
  /** Changes the logged-in user's profile and returns the updated user. */
  updateProfile: (changes: UserUpdate) => Promise<User>;
  /** Changes the logged-in user's password. */
  changePassword: (change: PasswordChange) => Promise<void>;
  /** Deletes the logged-in user's account and logs out. */
  deleteAccount: () => Promise<void>;
}

export const AuthContext = createContext<AuthState | undefined>(undefined);

/** Gives access to the logged-in user, login and logout. */
export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}

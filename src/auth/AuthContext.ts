import type { UserDto } from "@api/contracts";
import { createContext, useContext } from "react";

export interface AuthState {
  /** undefined = not checked yet, null = logged out. */
  user: UserDto | null | undefined;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthState | undefined>(undefined);

/** Gives access to the logged-in user, login and logout. */
export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
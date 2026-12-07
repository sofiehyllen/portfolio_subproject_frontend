import { useEffect, useState, type ReactNode } from "react";
import * as authApi from "../api/auth";
import { setUnauthorizedHandler } from "../api/http";
import { AuthContext } from "./AuthContext";
import type { UserDto } from "@api/contracts";

/** Asks the backend who is logged in and provides the answer to the whole app. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null | undefined>(undefined);

  useEffect(() => {
    // Any 401 from the backend means the token is gone or expired.
    setUnauthorizedHandler(() => setUser(null));
    authApi.getMe().then(setUser).catch(() => setUser(null));
    return () => setUnauthorizedHandler(undefined);
  }, []);

  async function login(username: string, password: string) {
    await authApi.login(username, password); // throws ApiError on 401
    setUser(await authApi.getMe());
  }

  async function logout() {
    await authApi.logout();
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}
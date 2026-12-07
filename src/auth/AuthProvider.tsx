import { useEffect, useState, type ReactNode } from "react";
import * as authApi from "@api/auth";
import { setUnauthorizedHandler } from "@api/http";
import { toUser } from "../domain/mappers";
import type { User } from "../domain/models";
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
    setUser(await authService.login(username, password)); // throws ApiError on 401
  }

  async function logout() {
    await authApi.logout();
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

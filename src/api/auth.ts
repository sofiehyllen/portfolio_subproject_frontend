import type { UserDto } from "./contracts";
import { request } from "./http";

/** Logs in; on success the browser stores the jwt cookie by itself. */
export function login(username: string, password: string): Promise<{ user: string }> {
  return request("/api/auth/token", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

/** Logs out; the backend expires the cookie. */
export function logout(): Promise<void> {
  return request("/api/auth/token", { method: "DELETE" });
}

/** Asks the backend who is logged in; throws ApiError(401) if nobody is. */
export function getMe(): Promise<UserDto> {
  return request("/api/auth/me");
}
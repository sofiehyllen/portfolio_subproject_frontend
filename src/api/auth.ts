/**
 * Auth endpoints: logging in and out, and asking who is logged in.
 *
 * The JWT travels in an HttpOnly cookie that the browser stores and sends by
 * itself, so no function here ever sees the token.
 */
import type { LoginResponseDto, UserDto } from "./contracts";
import { request } from "./http";

/**
 * Logs in. On success the browser stores the jwt cookie by itself.
 * @throws {ApiError} 401 on wrong username or password.
 */
export function login(username: string, password: string): Promise<LoginResponseDto> {
  return request<LoginResponseDto>("/api/auth/token", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

/** Logs out */
export function logout(): Promise<void> {
  return request<void>("/api/auth/token", { method: "DELETE" });
}

/**
 * Asks the backend who is logged in.
 * @throws {ApiError} 401 when nobody is logged in.
 */
export function getMe(): Promise<UserDto> {
  return request<UserDto>("/api/auth/me");
}

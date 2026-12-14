/**
 * User endpoints: the `/api/users` collection.
 */
import type { NewUserDto, PasswordUpdateDto, UserDto, UserUpdateDto } from "./contracts";
import { request } from "./http";

/**
 * Registers a new user. Does not log them in.
 * @returns The new user.
 * @throws {ApiError} 400 on missing or invalid fields, 409 when the username or email is taken.
 */
export function register(user: NewUserDto): Promise<UserDto> {
  return request<UserDto>("/api/users", {
    method: "POST",
    body: JSON.stringify(user),
  });
}

/**
 * Changes the fields sent of the user's own profile.
 * @param uconst  - The logged-in user's id.
 * @param changes - Only the fields to change; at least one.
 * @returns The updated user.
 * @throws {ApiError} 400 on invalid fields, 409 when the email is taken.
 */
export function updateUser(uconst: string, changes: UserUpdateDto): Promise<UserDto> {
  return request<UserDto>(`/api/users/${encodeURIComponent(uconst)}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

/**
 * Replaces the user's own password.
 * @param uconst - The logged-in user's id.
 * @throws {ApiError} 400 when the new password breaks the rules, 403 when the current one is wrong.
 */
export function changePassword(uconst: string, body: PasswordUpdateDto): Promise<void> {
  return request<void>(`/api/users/${encodeURIComponent(uconst)}/password`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

/**
 * Deletes the user's own account, with its ratings, bookmarks and search history.
 * The backend also clears the login cookie.
 * @param uconst - The logged-in user's id.
 * @throws {ApiError} 401 when not logged in, 403 for another user's account.
 */
export function deleteUser(uconst: string): Promise<void> {
  return request<void>(`/api/users/${encodeURIComponent(uconst)}`, { method: "DELETE" });
}

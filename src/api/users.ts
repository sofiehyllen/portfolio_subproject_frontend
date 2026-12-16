/**
 * User endpoints: the `/api/users` collection.
 */
import type { NewUserDto, UserDto } from "./contracts";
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

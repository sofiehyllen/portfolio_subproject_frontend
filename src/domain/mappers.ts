/**
 * Mappers: convert DTOs from the backend into domain models, and domain
 * models into request bodies for the backend.
 *
 * This is the only place where the backend's representation (`api/contracts.ts`)
 * and the frontend's representation (`domain/models.ts`) meet. If the backend
 * changes a field name or the shape of a response, only this file has to change.
 *
 * Mapping decisions:
 * - Resource URIs (e.g. `/api/titles/tt0111161`) become plain ids, so they can
 *   be used in frontend routes (`/titles/:id`).
 * - Nested values are flattened (e.g. `rating.average` becomes `rating`).
 * - Paging links become `hasPrevious` / `hasNext` flags.
 * 
 */

import type { NewUserDto, Paged, PasswordUpdateDto, TitleDto, UserBookmarkPersonDto, UserBookmarkTitleDto, UserDto, UserUpdateDto } from "@api/contracts";
import type { NewUser, Bookmark, Page, PasswordChange, Title, User, UserUpdate } from "./models";
import { idFromUri } from "./uri";

/**
 * Converts a title from the backend into a `Title`.
 * @param dto - The title as sent by the backend.
 * @returns The title, with a plain id and a flattened rating.
 */
export function toTitle(dto: TitleDto): Title {
  return {
    id: idFromUri(dto.url),
    primaryTitle: dto.primaryTitle,
    originalTitle: dto.originalTitle,
    titleType: dto.titleType,
    startYear: dto.startYear,
    endYear: dto.endYear,
    runtimeMinutes: dto.runtimeMinutes,
    plot: dto.plot,
    posterUrl: dto.posterUrl,
    rating: dto.rating?.average ?? null,
    votes: dto.rating?.votes ?? 0,
  };
}

/**
 * Converts a page from the backend into a `Page`. Works for any list, given a
 * mapper for one item.
 * @template D - The item type sent by the backend.
 * @template T - The item type the page should contain.
 * @param paged   - The page as sent by the backend.
 * @param mapItem - Converts one item, e.g. `toTitle`.
 * @returns The page, with mapped items and `hasPrevious` / `hasNext` flags.
 *
 */
export function toPage<D, T>(paged: Paged<D>, mapItem: (dto: D) => T): Page<T> {
  return {
    items: paged.items.map(mapItem),
    total: paged.total,
    offset: paged.offset,
    limit: paged.limit,
    hasPrevious: paged.links.prev !== null,
    hasNext: paged.links.next !== null,
  };
}

/**
 * Converts a user from the backend into a `User`.
 * @param dto - The user as sent by the backend.
 * @returns The user, with a plain id and `createdAt` as a `Date`.
 */
export function toUser(dto: UserDto): User {
  return {
    id: idFromUri(dto.url),
    username: dto.username,
    firstName: dto.firstName,
    lastName: dto.lastName,
    email: dto.email,
    createdAt: new Date(dto.createdAt),
  };
}

/**
 * The other way round: turns a new user into the body of `POST /api/users`.
 * The fields have the same names today, but the page should not rely on that.
 */
export function toNewUserDto(user: NewUser): NewUserDto {
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    email: user.email,
    password: user.password,
  };
}

/**
 * Turns profile changes into the body of `PATCH /api/users/{uconst}`.
 * Fields left out of `changes` stay out of the body, so the backend keeps them.
 */
export function toUserUpdateDto(changes: UserUpdate): UserUpdateDto {
  const dto: UserUpdateDto = {};
  if (changes.firstName !== undefined) dto.firstName = changes.firstName;
  if (changes.lastName !== undefined) dto.lastName = changes.lastName;
  if (changes.email !== undefined) dto.email = changes.email;
  return dto;
}

/** Turns a password change into the body of `PUT /api/users/{uconst}/password`. */
export function toPasswordUpdateDto(change: PasswordChange): PasswordUpdateDto {
  return {
    currentPassword: change.currentPassword,
    newPassword: change.newPassword,
  };
}

/**
 * Converts a title bookmark from the backend into a `Bookmark`.
 * @param dto - The bookmark as sent by the backend.
 * @returns The bookmark, with the title's plain id and `createdAt` as a `Date`.
 */
export function toTitleBookmark(dto: UserBookmarkTitleDto): Bookmark {
  return {
    kind: "title",
    id: idFromUri(dto.title),
    name: dto.primaryTitle,
    createdAt: new Date(dto.createdAt),
  };
}

/**
 * Converts a person bookmark from the backend into a `Bookmark`.
 * @param dto - The bookmark as sent by the backend.
 * @returns The bookmark, with the person's plain id and `createdAt` as a `Date`.
 */
export function toPersonBookmark(dto: UserBookmarkPersonDto): Bookmark {
  return {
    kind: "person",
    id: idFromUri(dto.person),
    name: dto.primaryName,
    createdAt: new Date(dto.createdAt),
  };
}

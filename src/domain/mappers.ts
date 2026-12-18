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
 * - Date strings become `Date` objects.
 * 
 */

import type {
  ActorDto, CoPlayerDto, NewUserDto, Paged, PasswordUpdateDto, PersonDetailDto, PersonDto,
  PersonTitleDto, PersonWordDto, RatingHistoryDto, RelatedWordDto, SimilarMovieDto, TitleDetailDto, TitleDto,
  TitleSummaryDto, UserBookmarkPersonDto, UserBookmarkTitleDto, UserDto, UserRatingDto, UserSearchHistoryDto, UserUpdateDto,
} from "@api/contracts";
import type {
  Actor, Bookmark, CoPlayer, NewUser, Page, PasswordChange, Person, PersonCredit, PersonDetail,
  PersonWord, Rating, RelatedWord, SearchHistoryEntry, SimilarTitle, Title, TitleDetail, TitleSummary, User, UserRating, UserUpdate,
} from "./models";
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
 * Converts a full title from the backend into a `TitleDetail`.
 * @param dto - The title with genres and credits, as sent by the backend.
 * @returns The title, with plain ids for the title and every credited person.
 */
export function toTitleDetail(dto: TitleDetailDto): TitleDetail {
  return {
    ...toTitle(dto),
    awards: dto.awards,
    genres: dto.genres,
    credits: dto.credits.map(credit => ({
      personId: idFromUri(credit.person.url),
      name: credit.person.name,
      category: credit.category,
      job: credit.job,
      characters: credit.characters,
    })),
  };
}

/**
 * Converts a title in a search result from the backend into a `TitleSummary`.
 * @param dto - The title as sent by the backend.
 * @returns The title, with a plain id.
 */
export function toTitleSummary(dto: TitleSummaryDto): TitleSummary {
  return {
    id: idFromUri(dto.url),
    primaryTitle: dto.primaryTitle,
    startYear: dto.startYear,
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
 * Converts a similar movie from the backend into a `SimilarTitle`.
 * @param dto - The similar movie as sent by the backend.
 * @returns The title with its plain id, plus the similarity fields.
 */
export function toSimilarTitle(dto: SimilarMovieDto): SimilarTitle {
  return {
    ...toTitle(dto),
    similarityScore: dto.similarityScore,
    commonGenres: dto.commonGenres,
  };
}

/**
 * Converts an actor from the backend into an `Actor`.
 * @param dto - The actor as sent by the backend.
 * @returns The actor, with the person's plain id (nconst) in place of the URL.
 */
export function toActor(dto: ActorDto): Actor {
  return { id: idFromUri(dto.url), name: dto.name, nameRating: dto.nameRating };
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

/**
 * Converts an entry in the user's rating history from the backend into a `Rating`.
 * @param dto - The rating as sent by the backend.
 * @returns The rating, with the title's plain id and `lastChange` as a `Date`.
 */
export function toRating(dto: RatingHistoryDto): Rating {
  return {
    id: idFromUri(dto.title),
    primaryTitle: dto.primaryTitle,
    rating: dto.rating,
    lastChange: new Date(dto.lastChange),
  };
}

/**
 * Converts the user's rating of one title from the backend into a `UserRating`.
 * @param dto - The rating as sent by the backend.
 * @returns The rating, with the title's plain id and `updatedAt` as a `Date`.
 */
export function toUserRating(dto: UserRatingDto): UserRating {
  return {
    titleId: idFromUri(dto.title),
    rating: dto.rating,
    updatedAt: new Date(dto.updatedAt),
  };
}

/**
 * Converts a person from the backend into a `Person`.
 * @param dto - The person as sent by the backend.
 * @returns The person, with a plain id and `name` in place of `primaryName`.
 */
export function toPerson(dto: PersonDto): Person {
  return {
    id: idFromUri(dto.url),
    name: dto.primaryName,
    birthYear: dto.birthYear,
    deathYear: dto.deathYear,
    nameRating: dto.avgNameRating,
    professions: dto.professions,
  };
}

/**
 * Converts a full person from the backend into a `PersonDetail`.
 * @param dto - The person with roles and known-for titles, as sent by the backend.
 * @returns The person, with the known-for titles mapped like any other title.
 */
export function toPersonDetail(dto: PersonDetailDto): PersonDetail {
  return {
    ...toPerson(dto),
    roles: dto.roles,
    knownFor: dto.knownFor.map(toTitle),
  };
}

/**
 * Converts a title credit of a person from the backend into a `PersonCredit`.
 * @param dto - The credit as sent by the backend.
 * @returns The credit, with the title's plain id (tconst) in place of the URL.
 */
export function toPersonCredit(dto: PersonTitleDto): PersonCredit {
  return {
    titleId: idFromUri(dto.url),
    primaryTitle: dto.primaryTitle,
    category: dto.category,
    job: dto.job,
    characters: dto.characters,
  };
}

/**
 * Converts a co-player from the backend into a `CoPlayer`.
 * @param dto - The co-player as sent by the backend.
 * @returns The co-player, with a plain id and `name` in place of `primaryName`.
 */
export function toCoPlayer(dto: CoPlayerDto): CoPlayer {
  return { id: idFromUri(dto.url), name: dto.primaryName, frequency: dto.frequency };
}

/**
 * Converts a person word from the backend into a `PersonWord`.
 * The fields have the same names today, but the UI should not rely on that.
 */
export function toPersonWord(dto: PersonWordDto): PersonWord {
  return { word: dto.word, frequency: dto.frequency };
}

/**
 * Converts a search history entry from the backend into a `SearchHistoryEntry`.
 * @param dto - The entry as sent by the backend.
 * @returns The entry, with a plain id and `createdAt` as a `Date`.
 */
export function toSearchHistoryEntry(dto: UserSearchHistoryDto): SearchHistoryEntry {
  return {
    id: idFromUri(dto.url),
    search: dto.searchString,
    createdAt: new Date(dto.createdAt),
  };
}

/**
 * Converts a related word from the backend into a `RelatedWord`.
 * The fields have the same names today, but the UI should not rely on that.
 * @param dto - The related word as sent by the backend.
 * @returns The word and how many matching titles it is indexed for.
 */
export function toRelatedWord(dto: RelatedWordDto): RelatedWord {
  return { word: dto.word, count: dto.count };
}
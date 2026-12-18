/**
 * Error messages: turns any error from a request into a message the user can
 * read.
 *
 * Part of the business logic layer. The data access layer (`api/http.ts`)
 * turns every failed request into an `ApiError`, whose message is technical
 * (e.g. the backend's "tconst must be a string starting with tt"). This file
 * decides what the user is told instead, so the presentation layer never
 * shows a status code or a backend message.
 *
 * Components do not call `toUserMessage()` themselves. They keep the caught
 * error in state and render it with `components/common/ErrorMessage.tsx`,
 * which calls it, so every error looks the same everywhere.
 *
 * Errors that a service has already turned into a message for the user (e.g.
 * `LoginError`, `SignupError` or `ProfileError` in `domain/services/`) carry
 * that message themselves. The forms show `err.message` for those, and
 * `ErrorMessage` for any other error.
 */
import { ApiError, NETWORK_ERROR } from "@api/http";

/** No response arrived: the network or the server is down. */
const NETWORK_MESSAGE =
  "We could not reach the server. Check your internet connection and try again.";

/** 400: the address or the input was not valid. */
const BAD_REQUEST_MESSAGE =
  "Something in your request was not valid. Check the address and try again.";

/** 404: the title, person or other resource does not exist. */
const NOT_FOUND_MESSAGE =
  "We could not find what you were looking for. The link may be wrong, or it may have been removed.";

/** 5xx, or a successful response that could not be read: the server's fault. */
const SERVER_MESSAGE =
  "Something went wrong on our side. Please try again later.";

/** Any other error, including errors that are not an `ApiError`. */
const FALLBACK_MESSAGE =
  "Something went wrong. Please try again.";

/**
 * Turns an error caught from a request into a message the user can read.
 * Used by `ErrorMessage`; components pass the error to that instead.
 * @param err - Whatever a `.catch()` or `catch` received; usually an `ApiError`.
 * @returns A message in plain language that suggests what the user can do.
 * @example
 *   // In a component: keep the error itself, not a text.
 *   getTitle(id)
 *     .then(dto => setTitle(toTitleDetail(dto)))
 *     .catch(err => setError(err));
 *
 *   if (error !== null) return <ErrorMessage error={error} />;
 */
export function toUserMessage(err: unknown): string {
  if (!(err instanceof ApiError)) return FALLBACK_MESSAGE;

  const { status } = err;
  if (status === NETWORK_ERROR) return NETWORK_MESSAGE;
  if (status === 400) return BAD_REQUEST_MESSAGE;
  if (status === 404) return NOT_FOUND_MESSAGE;
  // 2xx: `http.ts` only throws for a 2xx status when the body could not be read.
  if (status >= 500 || (status >= 200 && status < 300)) return SERVER_MESSAGE;
  return FALLBACK_MESSAGE;
}
/**
 * HTTP: the one way the frontend talks to the backend.
 *
 * Every module in `api/` sends its requests through `request()` instead of
 * calling `fetch` itself. This gives all requests the same behaviour: they go
 * to the backend, carry the login cookie, and have their responses and errors 
 * handled in the same way.
 *
 * A failed request is turned into an `ApiError` carrying the status code and
 * the backend's error message, so the layers above can react to it (e.g.
 * show a login page on 401) without knowing anything about HTTP responses.
 *
 */

const BASE_URL = import.meta.env.VITE_API_URL;

/**
 * Callback that runs whenever the backend answers 401. Set by AuthProvider,
 * so this file can tell React "the user is no longer logged in" without
 * importing anything from React.
 */
let onUnauthorized: (() => void) | undefined;

/** Registers a callback that runs whenever the backend answers 401. */
export function setUnauthorizedHandler(handler: (() => void) | undefined): void {
  onUnauthorized = handler;
}

/**
 * The error body the backend sends with a failed request. Every field is
 * optional, since a failure may come from a proxy or crash with no body at all.
 * @property status  - HTTP status code.
 * @property error   - Short error name, e.g. `Not Found`.
 * @property message - Human-readable explanation of what went wrong.
 */
export interface ErrorDto {
  status?: number;
  error?: string;
  message?: string;
}

/**
 * Thrown by `request()` when the backend answers with a non-2xx status.
 * @property status - HTTP status code of the response, e.g. `401` or `404`.
 */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "Api Error";
  }
}

/**
 * Sends a request to the backend and returns the parsed JSON response.
 *
 * The path is appended to `VITE_API_URL`, `Accept` is always set to JSON,
 * `Content-Type` is set to JSON when there is a body, and the login cookie is
 * sent along.
 *
 * @template T - The expected type of the response body.
 * @param path    - Path on the backend, e.g. `/api/titles`.
 * @param options - Passed on to `fetch`; `body` must already be a JSON string.
 * @returns The parsed response body, or `undefined` for `204 No Content`.
 * @throws {ApiError} When the response status is not 2xx.
 *
 */
export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body) headers.set("Content-Type", "application/json");

  const res = await fetch(BASE_URL + path, {
    ...options,
    headers,
    credentials: "include", // send and receive the jwt cookie cross-origin if exists
  });

  if (!res.ok) { // check if response code is 200-299
    if (res.status === 401 && path !== "/api/auth/token") onUnauthorized?.();
    const body: ErrorDto = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.message ?? res.statusText);
  }

  // 204 No Content: logout, bookmarks/ratings (PUT/DELETE), deletes
  if (res.status === 204) return undefined as T;

  return res.json() as Promise<T>;
}

/**
 * Builds a query string from an object, skipping `undefined` and `null` values.
 * @param params - E.g. `{ limit: 20, offset: 40, genre: undefined }`.
 * @returns E.g. `"?limit=20&offset=40"`, or `""` when nothing is left.
 */
export function toQueryString(params: object): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null) qs.set(k, String(v));
  const s = qs.toString();
  return s ? `?${s}` : "";
}
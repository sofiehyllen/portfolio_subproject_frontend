/**
 * HTTP: the one way the frontend talks to the backend.
 *
 * Every module in `api/` sends its requests through `request()` instead of
 * calling `fetch` itself. This gives all requests the same behaviour: they go
 * to the backend, carry the login cookie, and have their responses and errors 
 * handled in the same way.
 *
 * Every way a request can fail is turned into an `ApiError`, so the layers
 * above only ever have to catch one kind of error. They can react to its
 * status (e.g. show a login page on 401) without knowing anything about
 * HTTP responses. The four ways a request can fail, and their status:
 * 1. No response at all (network down, server down, CORS refused):
 *    `fetch` rejects. Status `NETWORK_ERROR` (0).
 * 2. A response with a status outside 200–299: its own status, with the
 *    backend's error message when the body has one.
 * 3. A successful response whose body is not valid JSON: its own (2xx)
 *    status, so the caller can tell it apart from 1 and 2.
 * 4. A body that is JSON but not what the endpoint promises: not checked;
 *    the body is only cast to the type the caller expects.
 *
 * `fetchOrThrow()` and `readJson()` handle 1 and 3. They are exported so
 * `tmdb.ts` handles its failures in the same way.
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
interface ErrorDto {
  status?: number;
  error?: string;
  message?: string;
}

/**
 * The status of an `ApiError` when no response arrived at all. Not a real
 * HTTP status: HTTP statuses start at 100.
 */
export const NETWORK_ERROR = 0;

/**
 * Thrown by `request()` when a request fails in any way (see the top of this file).
 * @property status - HTTP status code of the response, e.g. `401` or `404`;
 *                    `NETWORK_ERROR` (0) when no response arrived; a 2xx
 *                    status when the response body is not valid JSON.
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
 * Calls `fetch` and turns a request that gets no response into an `ApiError`.
 * `fetch` rejects (with a `TypeError`) only when no response arrives: the
 * network or server is down, or the browser refused the response (CORS).
 * A response with an error status still resolves.
 * @throws {ApiError} With status `NETWORK_ERROR` when no response arrives.
 */
export async function fetchOrThrow(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new ApiError(NETWORK_ERROR, "Could not reach the server.");
  }
}

/**
 * Parses the body of a successful response as JSON.
 * @throws {ApiError} With the response's status when the body is not valid JSON.
 */
export async function readJson<T>(res: Response): Promise<T> {
  try {
    return (await res.json()) as T;
  } catch {
    throw new ApiError(res.status, "The server sent a response that could not be read.");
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
 * @throws {ApiError} When the request fails in any way (see the top of this file).
 *
 */
export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body) headers.set("Content-Type", "application/json");

  const res = await fetchOrThrow(BASE_URL + path, {
    ...options,
    headers,
    credentials: "include", // send and receive the jwt cookie cross-origin if exists
  });

  if (!res.ok) { // check if response code is 200-299
    if (res.status === 401 && path !== "/api/auth/token") onUnauthorized?.();
    // The body may be missing, not JSON, or JSON without a message (e.g. from a proxy).
    const body: ErrorDto | null = await res.json().catch(() => null);
    // statusText is empty over HTTP/2, so fall back to the status code.
    const message = typeof body?.message === "string"
      ? body.message
      : res.statusText || `Request failed with status ${res.status}.`;
    throw new ApiError(res.status, message);
  }

  // 204 No Content: logout, adding a bookmark (PUT) and the DELETE endpoints
  if (res.status === 204) return undefined as T;

  return readJson<T>(res);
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
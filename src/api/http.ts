const BASE_URL = import.meta.env.VITE_API_URL;

export interface ErrorDto {
  status?: number;
  error?: string;
  message?: string;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "Api Error";
  }
}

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
    const body: ErrorDto = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.message ?? res.statusText);
  }

  // 204 No Content: logout, bookmarks/ratings (PUT/DELETE), deletes
  if (res.status === 204) return undefined as T;

  return res.json() as Promise<T>;
}
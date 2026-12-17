/**
 * RequireAuth: a guard for the routes that require login.
 *
 * Part of the presentation layer. In `App.tsx` it is a layout route inside
 * `<BrowserRouter>` that wraps the profile routes (`/profile`,
 * `/profile/ratings` and `/profile/bookmarks`). It reads the login state
 * with `useAuth()`:
 * - not checked yet: shows a loading text, so a page reload does not send
 *   a logged-in user to the login page before `/api/auth/me` has answered
 * - nobody logged in: redirects to `/login`, passing the current location
 *   in `state.from` so the login page can send the user back afterwards
 * - logged in: renders the protected page through `<Outlet />`
 *
 * The guard only decides what the user sees. The backend still checks the
 * token on every protected request and answers 401 if it is missing.
 *
 */
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../auth/AuthContext";

/** Wraps the routes that require login. */
export default function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();

  if (user === undefined) return <p>Loading…</p>; // still asking /api/auth/me
  if (user === null) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

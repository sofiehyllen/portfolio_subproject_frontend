import { Outlet } from "react-router";

/**
 * Wraps the routes that require login.
 *
 * TODO: once login works, check whether a user is logged in and otherwise
 * redirect to the login page:
 *
 *   if (!user) return <Navigate to="/login" replace />
 *
 * Until then it lets everyone through.
 */
export default function RequireAuth() {
  return <Outlet />;
}

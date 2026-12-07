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

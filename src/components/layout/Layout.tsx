import { Container } from "react-bootstrap";
import { Outlet, useLocation } from "react-router";
import Navigation from "../common/Navigation";

export default function Layout() {
  const { pathname } = useLocation();
  return (
    <>
      <Navigation />
      <Container as="main" className="py-4">
        {/* Keyed by path so each new URL mounts a fresh page. Otherwise React
            reuses e.g. BrowsePage between /movies and /tvseries, and its DOM
            (such as a CardRow's scroll position) carries over. */}
        <Outlet key={pathname} />
      </Container>
    </>
  );
}

import { Container } from "react-bootstrap";
import { Outlet, ScrollRestoration, useLocation } from "react-router";
import Navigation from "../common/Navigation";

export default function Layout() {
  const { pathname } = useLocation();
  return (
    <>
      <Navigation />
      <Container className="mt-4 mb-5" as="main">
        {/* Keyed by path so each new URL mounts a fresh page. Otherwise React
            reuses e.g. BrowsePage between /movies and /tvseries, and its DOM
            (such as a CardRow's scroll position) carries over. */}
        <Outlet key={pathname} />
      </Container>
      {/* Scrolls to the top on every new page, and back to where the user was
          on back/forward. In-page URL changes that should keep the scroll
          position (sorting, tabs) pass `preventScrollReset`. */}
      <ScrollRestoration />
    </>
  );
}

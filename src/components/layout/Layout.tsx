import { useEffect } from "react";
import { Container } from "react-bootstrap";
import { Outlet, useLocation, useNavigationType } from "react-router";
import Navigation from "../common/Navigation";

export default function Layout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  // Scroll to the top on every new page. Back/forward (POP) is left to the
  // browser, which restores where the user was. Only the path counts, so
  // in-page URL changes (sorting, tabs: only the query string) keep the scroll
  // position. 
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <>
      <Navigation />
      <Container className="mt-4 mb-5" as="main">
        {/* Keyed by path so each new URL mounts a fresh page. Otherwise React
            reuses e.g. BrowsePage between /movies and /tvseries, and its DOM
            (such as a CardRow's scroll position) carries over. */}
        <Outlet key={pathname} />
      </Container>
    </>
  );
}

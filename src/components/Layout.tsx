import { Link, NavLink, Outlet, useLocation } from "react-router";
import { Container, Nav, Navbar } from "react-bootstrap";
import { TITLE_CATEGORIES } from "../domain/titleCategories";

export default function Layout() {
  const { pathname } = useLocation();

  return (
    <>
      <Navbar>
        <Container>
          <Navbar.Brand as={Link} to="/">Homepage</Navbar.Brand>
          <Navbar.Toggle aria-controls="main-nav" />
          <Navbar.Collapse id="main-nav">
            <Nav className="me-auto">
              {TITLE_CATEGORIES.map((category) => (
                <Nav.Link key={category.path} as={NavLink} to={`/${category.path}`}>
                  {category.label}
                </Nav.Link>
              ))}
            </Nav>
            <Nav>
              <Nav.Link as={NavLink} to="/search">Search</Nav.Link>
              <Nav.Link as={NavLink} to="/profile/ratings">Ratings</Nav.Link>
              <Nav.Link as={NavLink} to="/profile/bookmarks">Bookmarks</Nav.Link>
              <Nav.Link as={NavLink} to="/profile" end>Profile</Nav.Link>
              <Nav.Link as={NavLink} to="/login">Log in</Nav.Link>
              <Nav.Link as={NavLink} to="/signup">Sign up</Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container as="main">
        {/* Keyed by path so each new URL mounts a fresh page. Otherwise React
            reuses e.g. BrowsePage between /movies and /tvseries, and its DOM
            (such as a CardRow's scroll position) carries over. */}
        <Outlet key={pathname} />
      </Container>
    </>
  );
}

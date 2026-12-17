import { Container, Nav, Navbar, NavDropdown } from "react-bootstrap";
import { TITLE_CATEGORIES } from "../../domain/titleCategories";
import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../../auth/AuthContext";
import { CgProfile } from "react-icons/cg";
import { HiSearch } from "react-icons/hi";
import { BiMoviePlay } from "react-icons/bi";
import { useState } from "react";
import ErrorMessage from "./ErrorMessage";
import "./Navigation.css";

export default function Navigation() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  /** Set when logging out fails; the user is then still logged in. */
  const [error, setError] = useState<unknown>(null);

  const closeMenu = () => setExpanded(false);

  /**
   * Logs out and goes to the front page. If the backend could not be reached,
   * the login cookie was not expired, so the user stays logged in and the
   * error is shown below the navbar.
   */
  async function handleLogout() {
    setError(null);
    try {
      await logout();
      navigate("/");
    } catch (err) {
      setError(err);
    }
  }

  return (
    <>
      <Navbar expand="lg" expanded={expanded} onToggle={setExpanded}>
        <Container>
          <Navbar.Brand className="d-flex align-items-center gap-1" as={Link} to="/" onClick={closeMenu}>
            <BiMoviePlay size={24} />
            Brandname
          </Navbar.Brand>

          {/* Always visible: outside the collapse. On large screens
              order-lg-last moves it to the right of the categories. */}
          <Nav className="nav-actions flex-row align-items-center gap-3 ms-auto order-lg-last">
            <Nav.Link as={NavLink} to="/search" onClick={closeMenu}>
              <HiSearch size={20} />
              <span className="visually-hidden">Search</span>
            </Nav.Link>

            {user && (
              <NavDropdown 
                title={<CgProfile size={20}/>} 
                id="profile-dropdown" 
                align="end"
                onToggle={(show) => show && closeMenu()}
              >
                <NavDropdown.Item as={NavLink} to="/profile" end>Profile</NavDropdown.Item>
                <NavDropdown.Item as={NavLink} to="/profile/ratings">Ratings</NavDropdown.Item>
                <NavDropdown.Item as={NavLink} to="/profile/bookmarks">Bookmarks</NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>Log out</NavDropdown.Item>
              </NavDropdown>
            )}

            {/* While user is undefined (still checking), show nothing,
                so the links do not flicker. */}
            {user === null && (
              <Nav.Link as={NavLink} to="/login" onClick={closeMenu}>Log in</Nav.Link>
            )}
          </Nav>

          <Navbar.Toggle aria-controls="main-nav" className="ms-3" />

          {/* Only the categories go in the burger menu. */}
          <Navbar.Collapse id="main-nav">
            <Nav className="nav-categories me-auto">
              {TITLE_CATEGORIES.map((category) => (
                <Nav.Link key={category.path} as={NavLink} to={`/${category.path}`} onClick={closeMenu}>
                  {category.label}
                </Nav.Link>
              ))}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Below the navbar, so it is seen on whatever page the user is on */}
      {error !== null && (
        <Container className="mt-3">
          <ErrorMessage error={error} className="mb-0" />
        </Container>
      )}
    </>
  );
}
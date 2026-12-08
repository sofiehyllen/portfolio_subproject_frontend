import { Container, Nav, Navbar, NavDropdown } from "react-bootstrap";
import { TITLE_CATEGORIES } from "../../domain/titleCategories";
import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../../auth/AuthContext";
import { CgProfile } from "react-icons/cg";
import { HiSearch } from "react-icons/hi";
import { BiMoviePlay } from "react-icons/bi";
import "./Navigation.css";
import { useState } from "react";

export default function Navigation() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const closeMenu = () => setExpanded(false);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <Navbar expand="lg" collapseOnSelect expanded={expanded} onToggle={setExpanded}>
      <Container>
        <Navbar.Brand className="d-flex align-items-center gap-1" as={Link} to="/" onClick={closeMenu}>
          <BiMoviePlay size={24}/>
            Brandname
          </Navbar.Brand>

        {/* Always visible: outside the collapse. On large screens
            order-lg-last moves it to the right of the categories. */}
        <Nav className="nav-actions flex-row align-items-center gap-3 ms-auto order-lg-last">
          <Nav.Link as={NavLink} to="/search" eventKey="search"><HiSearch size={20}/></Nav.Link>

          {user && (
            <NavDropdown 
              title={<CgProfile size={20}/>} 
              id="profile-dropdown" 
              align="end"
              onToggle={(show) => show && closeMenu()}
            >
              <NavDropdown.Item as={NavLink} to="/profile" eventKey="profile" end>Profile</NavDropdown.Item>
              <NavDropdown.Item as={NavLink} to="/profile/ratings" eventKey="ratings">Ratings</NavDropdown.Item>
              <NavDropdown.Item as={NavLink} to="/profile/bookmarks" eventKey="bookmarks">Bookmarks</NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={handleLogout} eventKey="logout">Log out</NavDropdown.Item>
            </NavDropdown>
          )}

          {/* While user is undefined (still checking), show nothing,
              so the links do not flicker. */}
          {user === null && (
            <Nav.Link as={NavLink} to="/login" eventKey="login">Log in</Nav.Link>
          )}
        </Nav>

        <Navbar.Toggle aria-controls="main-nav" className="ms-3" />

        {/* Only the categories go in the burger menu. */}
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            {TITLE_CATEGORIES.map((category) => (
              <Nav.Link key={category.path} as={NavLink} to={`/${category.path}`} eventKey={category.label}>
                {category.label}
              </Nav.Link>
            ))}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
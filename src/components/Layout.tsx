import { Link, NavLink, Outlet, useSearchParams } from 'react-router'
import { Container, Nav, Navbar } from 'react-bootstrap'
import { TITLE_CATEGORIES } from '../domain/titleCategories'
import TitleModal from './TitleModal'
import PersonModal from './PersonModal'
import { withoutModal } from './modalParams'

export default function Layout() {
  // ?title=<tconst> or ?person=<nconst> on any page opens a modal on top of it
  const [searchParams, setSearchParams] = useSearchParams()
  const titleId = searchParams.get('title')
  const personId = searchParams.get('person')

  const closeModal = () => {
    setSearchParams(withoutModal(searchParams), { replace: true })
  }

  return (
    <>
      <Navbar bg="dark" data-bs-theme="dark" expand="md">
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

      <Container as="main" className="py-4">
        <Outlet />
      </Container>

      {titleId && <TitleModal id={titleId} onClose={closeModal} />}
      {personId && <PersonModal id={personId} onClose={closeModal} />}
    </>
  )
}

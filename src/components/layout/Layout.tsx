import { Outlet } from "react-router";
import { Container } from "react-bootstrap";
import Navigation from "../common/Navigation";

export default function Layout() {
  return (
    <>
      <Navigation />
      <Container as="main">
        <Outlet />
      </Container>
    </>
  );
}

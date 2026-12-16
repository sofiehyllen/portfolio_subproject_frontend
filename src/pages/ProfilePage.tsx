import Col from "react-bootstrap/Col";
import Row from "react-bootstrap/Row";
import { useAuth } from "../auth/AuthContext";
import FormLayout from "../components/forms/FormLayout";
import DeleteAccount from "../components/profile/DeleteAccount";
import DetailsForm from "../components/profile/DetailsForm";
import PasswordForm from "../components/profile/PasswordForm";

/**
 * The logged-in user's profile. The API lets a user change their first name,
 * last name and email (PATCH) and their password (PUT, its own endpoint).
 * The username cannot be changed, so it is shown but not editable.
 */
export default function ProfilePage() {
  const { user } = useAuth();
  // RequireAuth only renders this page for a logged-in user, but the user can
  // turn null on a 401 before the guard redirects
  if (!user) return null;

  return (
    <FormLayout title="Profile" wide>
      {/* Side by side from lg up; stacked on smaller screens */}
      <Row className="gx-5">
        <Col lg={6}>
          <DetailsForm user={user} />
        </Col>
        <Col lg={6}>
          <PasswordForm username={user.username} />
        </Col>
      </Row>
      <DeleteAccount />
    </FormLayout>
  );
}

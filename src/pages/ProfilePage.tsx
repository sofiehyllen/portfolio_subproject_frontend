import { useRef, useState, type SubmitEvent } from "react";
import Alert from "react-bootstrap/Alert";
import Button from "react-bootstrap/Button";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import Row from "react-bootstrap/Row";
import Spinner from "react-bootstrap/Spinner";
import { ApiError } from "@api/http";
import { useAuth } from "../auth/AuthContext";
import FormLayout from "../components/forms/FormLayout";
import DeleteAccount from "../components/profile/DeleteAccount";
import PasswordForm from "../components/profile/PasswordForm";
import type { User, UserUpdate } from "../domain/models";
import { validateUserUpdate } from "../domain/validation";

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

/** First name, last name and email. Sends only the fields that changed. */
function DetailsForm({ user }: { user: User }) {
  const { updateProfile } = useAuth();

  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [email, setEmail] = useState(user.email);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // Errors are only shown after the first submit, so the form doesn't start out red
  const [validated, setValidated] = useState(false);
  // Set when the backend answers 409; cleared as soon as the email is edited
  const [emailTaken, setEmailTaken] = useState(false);

  // Only used to put the cursor in the email field when the backend says it is taken
  const emailRef = useRef<HTMLInputElement>(null);

  // Derived from state on every render: one message per invalid field
  const problems = validateUserUpdate({ firstName, lastName, email });
  if (emailTaken) problems.email = "Another account already uses this email.";

  // Compare the way the backend stores the values: names trimmed, email lowercased
  const changes: UserUpdate = {};
  if (firstName.trim() !== user.firstName) changes.firstName = firstName;
  if (lastName.trim() !== user.lastName) changes.lastName = lastName;
  if (email.toLowerCase() !== user.email) changes.email = email;
  const dirty = Object.keys(changes).length > 0;

  /** Every edit hides the "saved" message, which no longer describes the form. */
  function edited() {
    setSaved(false);
  }

  function reset() {
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setEmail(user.email);
    setEmailTaken(false);
    setValidated(false);
    setError(null);
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setValidated(true);
    if (Object.keys(problems).length > 0 || !dirty) return;

    setError(null);
    setSubmitting(true);
    try {
      const updated = await updateProfile(changes);
      // Show the values as the backend stored them (trimmed, email lowercased)
      setFirstName(updated.firstName);
      setLastName(updated.lastName);
      setEmail(updated.email);
      setValidated(false);
      setSaved(true);
    } catch (err) {
      // 409: "Email already taken". Show it under the email field.
      if (err instanceof ApiError && err.status === 409) {
        setEmailTaken(true);
        emailRef.current?.focus();
        return;
      }
      // 400: the backend's list of broken rules
      setError(
        err instanceof ApiError && err.status === 400
          ? err.message
          : "Could not save your profile. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 className="h4 mb-3">Your details</h2>

      {saved && <Alert variant="success">Your profile was updated.</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {/* noValidate: the browser doesn't check anything; validateUserUpdate() does.
          `required` stays on the inputs only so screen readers announce it. */}
      <Form noValidate onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="profileUsername">
          <Form.Label>Username</Form.Label>
          <Form.Control type="text" value={user.username} readOnly disabled />
          <Form.Text muted>Your username cannot be changed.</Form.Text>
        </Form.Group>

        <Row className="mb-3">
          <Form.Group as={Col} controlId="profileFirstName">
            <Form.Label>First name</Form.Label>
            <Form.Control
              type="text"
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                edited();
              }}
              isInvalid={validated && !!problems.firstName}
              isValid={validated && !problems.firstName}
              required
            />
            <Form.Control.Feedback type="invalid">{problems.firstName}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group as={Col} controlId="profileLastName">
            <Form.Label>Last name</Form.Label>
            <Form.Control
              type="text"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                edited();
              }}
              isInvalid={validated && !!problems.lastName}
              isValid={validated && !problems.lastName}
              required
            />
            <Form.Control.Feedback type="invalid">{problems.lastName}</Form.Control.Feedback>
          </Form.Group>
        </Row>

        <Form.Group className="mb-4" controlId="profileEmail">
          <Form.Label>Email</Form.Label>
          <Form.Control
            ref={emailRef}
            // Not type="email": see SignupPage
            type="text"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value.trim()); // emails have no spaces; catches pasted ones
              setEmailTaken(false); // the new email may be free
              edited();
            }}
            isInvalid={validated && !!problems.email}
            isValid={validated && !problems.email}
            required
          />
          <Form.Control.Feedback type="invalid">{problems.email}</Form.Control.Feedback>
        </Form.Group>

        <Row className="g-2">
          <Col>
            <Button variant="outline-secondary" className="w-100" onClick={reset} disabled={!dirty || submitting}>
              Cancel
            </Button>
          </Col>
          <Col>
            <Button variant="primary" type="submit" className="w-100" disabled={!dirty || submitting}>
              {submitting ? <Spinner size="sm" animation="border" /> : "Save changes"}
            </Button>
          </Col>
        </Row>
      </Form>
    </>
  );
}

import { useRef, useState, type SubmitEvent } from "react";
import Alert from "react-bootstrap/Alert";
import Button from "react-bootstrap/Button";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import Row from "react-bootstrap/Row";
import Spinner from "react-bootstrap/Spinner";
import { useAuth } from "../../auth/AuthContext";
import type { User, UserUpdate } from "../../domain/models";
import { ProfileError } from "../../domain/services/users";
import { validateUserUpdate } from "../../domain/validation";
import ErrorMessage from "../common/ErrorMessage";

/** The fields of the form: every field a user can change. */
type DetailsFields = Required<UserUpdate>;

/** Picks the form's fields from a user. */
function toFields({ firstName, lastName, email }: User): DetailsFields {
  return { firstName, lastName, email };
}

/** First name, last name and email. Sends only the fields that changed. */
export default function DetailsForm({ user }: { user: User }) {
  const { updateProfile } = useAuth();
  const [form, setForm] = useState<DetailsFields>(toFields(user));
  /** A `ProfileError` shows its own message; any other error is shown with `ErrorMessage`. */
  const [error, setError] = useState<unknown>(null);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // Errors are only shown after the first submit, so the form doesn't start out red
  const [validated, setValidated] = useState(false);
  // Set when the backend says the email is taken; cleared as soon as the email is edited
  const [emailTaken, setEmailTaken] = useState<string | null>(null);

  // Only used to put the cursor in the email field when the backend says it is taken
  const emailRef = useRef<HTMLInputElement>(null);

  // Derived from state on every render: one message per invalid field
  const problems = validateUserUpdate(form);
  if (emailTaken) problems.email = emailTaken;

  // Compare the way the backend stores the values: names trimmed, email lowercased
  const changes: UserUpdate = {};
  if (form.firstName.trim() !== user.firstName) changes.firstName = form.firstName;
  if (form.lastName.trim() !== user.lastName) changes.lastName = form.lastName;
  if (form.email.toLowerCase() !== user.email) changes.email = form.email;
  const dirty = Object.keys(changes).length > 0;

  function update(field: keyof DetailsFields, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    if (field === "email") setEmailTaken(null); // the new email may be free
    setSaved(false); // the "saved" message no longer describes the form
  }

  function reset() {
    setForm(toFields(user));
    setEmailTaken(null);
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
      setForm(toFields(updated));
      setValidated(false);
      setSaved(true);
    } catch (err) {
      // Email taken: show it under the email field and put the cursor there
      if (err instanceof ProfileError && err.field === "email") {
        setEmailTaken(err.message);
        emailRef.current?.focus();
        return;
      }
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h2 className="h4 mb-3">Your details</h2>

      {saved && <Alert variant="success">Your profile was updated.</Alert>}
      {error instanceof ProfileError && <Alert variant="danger">{error.message}</Alert>}
      {error !== null && !(error instanceof ProfileError) && <ErrorMessage error={error} />}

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
              value={form.firstName}
              onChange={(e) => update("firstName", e.target.value)}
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
              value={form.lastName}
              onChange={(e) => update("lastName", e.target.value)}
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
            value={form.email}
            // Emails have no spaces; trim() catches pasted ones
            onChange={(e) => update("email", e.target.value.trim())}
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
    </div>
  );
}
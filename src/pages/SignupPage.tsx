import { useRef, useState, type SubmitEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import Alert from "react-bootstrap/Alert";
import Button from "react-bootstrap/Button";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import Row from "react-bootstrap/Row";
import Spinner from "react-bootstrap/Spinner";
import { useAuth } from "../auth/AuthContext";
import FormLayout from "../components/forms/FormLayout";
import ErrorMessage from "../components/common/ErrorMessage";
import type { NewUser } from "../domain/models";
import { AccountCreatedError, SignupError } from "../domain/services/users";
import { PASSWORD_MAX, PASSWORD_MIN, validateNewUser } from "../domain/validation";

const EMPTY_FORM: NewUser = { firstName: "", lastName: "", username: "", email: "", password: "" };

export default function SignupPage() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<NewUser>(EMPTY_FORM);
  const [confirmPassword, setConfirmPassword] = useState("");
  /** A `SignupError` shows its own message; any other error is shown with `ErrorMessage`. */
  const [error, setError] = useState<unknown>(null);
  const [submitting, setSubmitting] = useState(false);
  // Errors are only shown after the first submit, so the form doesn't start out red
  const [validated, setValidated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // Set when signup says the username or email is taken; cleared as soon as that field is edited
  const [taken, setTaken] = useState<"username" | "email" | null>(null);

  // Only used to put the cursor in the field the backend says is taken
  const usernameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  // Derived from state on every render: one message per invalid field
  const problems = validateNewUser(form, confirmPassword);
  if (taken === "username") problems.username = "This username is already taken. Please choose another.";
  if (taken === "email") problems.email = "An account with this email already exists.";

  // Already logged in, or sign-up just succeeded: go to the home page
  if (user) return <Navigate to="/" replace />;

  function update(field: keyof NewUser, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    if (field === taken) setTaken(null); // the new value may be free
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setValidated(true); // show the feedback messages
    if (Object.keys(problems).length > 0) return;

    setError(null);
    setSubmitting(true);
    try {
      await signup(form); // sets user → redirects
    } catch (err) {
      // The account exists but the login after it failed: signing up again would
      // only give "Username already taken", so send them to log in instead
      if (err instanceof AccountCreatedError) {
        navigate("/login", { state: { message: err.message } });
        return;
      }
      // Username or email taken: show it under that field and put the cursor
      // there, so the user changes just that one value
      if (err instanceof SignupError && err.field) {
        setTaken(err.field);
        (err.field === "email" ? emailRef : usernameRef).current?.focus();
        return;
      }
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormLayout
      title="Sign up"
      footer={<>Already have an account? <Link to="/login">Log in</Link></>}
    >
      {error instanceof SignupError && <Alert variant="danger">{error.message}</Alert>}
      {error !== null && !(error instanceof SignupError) && <ErrorMessage error={error} />}

      {/* noValidate: the browser doesn't check anything; validateNewUser() does.
          `required` stays on the inputs only so screen readers announce it. */}
      <Form noValidate onSubmit={handleSubmit}>
        <Row className="mb-3">
          <Form.Group as={Col} controlId="signupFirstName">
            <Form.Label>First name</Form.Label>
            <Form.Control
              type="text"
              autoComplete="given-name"
              value={form.firstName}
              onChange={(e) => update("firstName", e.target.value)}
              isInvalid={validated && !!problems.firstName}
              isValid={validated && !problems.firstName}
              required
              autoFocus
            />
            <Form.Control.Feedback type="invalid">{problems.firstName}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group as={Col} controlId="signupLastName">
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

        <Form.Group className="mb-3" controlId="signupUsername">
          <Form.Label>Username</Form.Label>
          <Form.Control
            ref={usernameRef}
            type="text"
            placeholder="Choose a username"
            autoComplete="username"
            value={form.username}
            onChange={(e) => update("username", e.target.value)}
            isInvalid={validated && !!problems.username}
            isValid={validated && !problems.username}
            required
          />
          <Form.Control.Feedback type="invalid">{problems.username}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3" controlId="signupEmail">
          <Form.Label>Email</Form.Label>
          <Form.Control
            ref={emailRef}
            // Not type="email": the browser's check rejects non-ASCII like søren@post.dk,
            // which the backend accepts. inputMode still gives mobile users the email keyboard.
            type="text"
            inputMode="email"
            placeholder="name@example.com"
            autoComplete="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value.trim())} // emails have no spaces; catches pasted ones
            isInvalid={validated && !!problems.email}
            isValid={validated && !problems.email}
            required
          />
          <Form.Control.Feedback type="invalid">{problems.email}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3" controlId="signupPassword">
          <Form.Label>Password</Form.Label>
          {/* hasValidation keeps the rounded corners right when the feedback below is shown */}
          <InputGroup hasValidation>
            <Form.Control
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              isInvalid={validated && !!problems.password}
              isValid={validated && !problems.password}
              required
            />
            <Button
              variant="outline-secondary"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </Button>
            {/* Must be the last child of the InputGroup */}
            <Form.Control.Feedback type="invalid">{problems.password}</Form.Control.Feedback>
          </InputGroup>
          {!(validated && problems.password) && (
            <Form.Text muted>
              {PASSWORD_MIN}–{PASSWORD_MAX} characters with upper and lower case letters, a number and a special character.
            </Form.Text>
          )}
        </Form.Group>

        <Form.Group className="mb-4" controlId="signupConfirmPassword">
          <Form.Label>Confirm password</Form.Label>
          <Form.Control
            type={showPassword ? "text" : "password"}
            placeholder="Repeat password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            isInvalid={validated && !!problems.confirmPassword}
            isValid={validated && !problems.confirmPassword}
            required
          />
          <Form.Control.Feedback type="invalid">{problems.confirmPassword}</Form.Control.Feedback>
        </Form.Group>

        <Button variant="primary" type="submit" className="w-100" disabled={submitting}>
          {submitting ? <Spinner size="sm" animation="border" /> : "Create account"}
        </Button>
      </Form>
    </FormLayout>
  );
}
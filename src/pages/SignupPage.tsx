import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import Alert from "react-bootstrap/Alert";
import Button from "react-bootstrap/Button";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import Row from "react-bootstrap/Row";
import Spinner from "react-bootstrap/Spinner";
import { ApiError } from "@api/http";
import { useAuth } from "../auth/AuthContext";
import FormLayout from "../components/forms/FormLayout";
import { AccountCreatedError } from "../domain/services/auth";
import {
  EMAIL_MAX,
  EMAIL_PATTERN,
  NAME_MAX,
  NOT_BLANK_PATTERN,
  PASSWORD_MAX,
  PASSWORD_MIN,
  USERNAME_PATTERN,
  passwordProblems,
} from "../domain/validation";

export default function SignupPage() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [validated, setValidated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // Set when the backend answers 409; cleared as soon as that field is edited
  const [taken, setTaken] = useState<"username" | "email" | null>(null);

  const usernameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const problems = passwordProblems(password, username);
  const passwordsMatch = password === confirmPassword;

  // These rules can't be written as HTML attributes, so mark the inputs invalid
  // by hand. checkValidity() and Bootstrap's styling then see them.
  useEffect(() => {
    usernameRef.current?.setCustomValidity(taken === "username" ? "Username already taken" : "");
    emailRef.current?.setCustomValidity(taken === "email" ? "Email already taken" : "");
    passwordRef.current?.setCustomValidity(problems.length ? "Password breaks the rules" : "");
    confirmRef.current?.setCustomValidity(passwordsMatch ? "" : "Passwords do not match");
  }, [taken, problems.length, passwordsMatch]);

  // Already logged in, or sign-up just succeeded: go to the home page
  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    // Turn on the red/green styling and the feedback messages
    setValidated(true);
    if (!e.currentTarget.checkValidity()) return;

    setError(null);
    setSubmitting(true);
    try {
      await signup({ firstName, lastName, username, email, password }); // sets user → redirects
    } catch (err) {
      // The account exists but the login after it failed: signing up again would
      // only give "Username already taken", so send them to log in instead
      if (err instanceof AccountCreatedError) {
        navigate("/login", { state: { message: err.message } });
        return;
      }
      // 409: "Username already taken" or "Email already taken". Show it under that
      // field and put the cursor there, so the user changes just that one value.
      if (err instanceof ApiError && err.status === 409) {
        const field = /username/i.test(err.message) ? "username"
          : /email/i.test(err.message) ? "email"
          : null;
        if (field) {
          setTaken(field);
          (field === "email" ? emailRef : usernameRef).current?.focus();
          return;
        }
      }
      // 400: the backend's list of broken rules; an unknown 409 also lands here
      setError(
        err instanceof ApiError && (err.status === 400 || err.status === 409)
          ? err.message
          : "Could not create your account. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormLayout
      title="Sign up"
      footer={<>Already have an account? <Link to="/login">Log in</Link></>}
    >
      {error && <Alert variant="danger">{error}</Alert>}

      {/* noValidate: skip the browser's popups and show Bootstrap's feedback instead */}
      <Form noValidate validated={validated} onSubmit={handleSubmit}>
        <Row className="mb-3">
          <Form.Group as={Col} controlId="signupFirstName">
            <Form.Label>First name</Form.Label>
            <Form.Control
              type="text"
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              maxLength={NAME_MAX}
              pattern={NOT_BLANK_PATTERN}
              required
              autoFocus
            />
            <Form.Control.Feedback type="invalid">Please enter your first name.</Form.Control.Feedback>
          </Form.Group>

          <Form.Group as={Col} controlId="signupLastName">
            <Form.Label>Last name</Form.Label>
            <Form.Control
              type="text"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              maxLength={NAME_MAX}
              pattern={NOT_BLANK_PATTERN}
              required
            />
            <Form.Control.Feedback type="invalid">Please enter your last name.</Form.Control.Feedback>
          </Form.Group>
        </Row>

        <Form.Group className="mb-3" controlId="signupUsername">
          <Form.Label>Username</Form.Label>
          <Form.Control
            ref={usernameRef}
            type="text"
            placeholder="Choose a username"
            autoComplete="username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (taken === "username") setTaken(null); // the new name may be free
            }}
            pattern={USERNAME_PATTERN}
            required
          />
          <Form.Control.Feedback type="invalid">
            {taken === "username"
              ? "This username is already taken. Please choose another."
              : "3–50 characters: letters, digits, _ . or -"}
          </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3" controlId="signupEmail">
          <Form.Label>Email</Form.Label>
          <Form.Control
            ref={emailRef}
            // Not type="email": the browser's check rejects non-ASCII like søren@post.dk,
            // which the backend accepts. EMAIL_PATTERN is the backend's rule;
            // inputMode still gives mobile users the email keyboard.
            type="text"
            inputMode="email"
            placeholder="name@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value.trim()); // emails have no spaces; catches pasted ones
              if (taken === "email") setTaken(null); // the new email may be free
            }}
            maxLength={EMAIL_MAX}
            pattern={EMAIL_PATTERN}
            required
          />
          <Form.Control.Feedback type="invalid">
            {taken === "email"
              ? "An account with this email already exists."
              : "Please enter a valid email."}
          </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3" controlId="signupPassword">
          <Form.Label>Password</Form.Label>
          {/* hasValidation keeps the rounded corners right when the feedback below is shown */}
          <InputGroup hasValidation>
            <Form.Control
              ref={passwordRef}
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            <Form.Control.Feedback type="invalid">
              Password needs: {problems.join(", ")}.
            </Form.Control.Feedback>
          </InputGroup>
          {!validated && (
            <Form.Text muted>
              {PASSWORD_MIN}–{PASSWORD_MAX} characters with upper and lower case letters, a number and a special character.
            </Form.Text>
          )}
        </Form.Group>

        <Form.Group className="mb-4" controlId="signupConfirmPassword">
          <Form.Label>Confirm password</Form.Label>
          <Form.Control
            ref={confirmRef}
            type={showPassword ? "text" : "password"}
            placeholder="Repeat password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <Form.Control.Feedback type="invalid">
            {confirmPassword ? "Passwords do not match." : "Please repeat your password."}
          </Form.Control.Feedback>
        </Form.Group>

        <Button variant="primary" type="submit" className="w-100" disabled={submitting}>
          {submitting ? <Spinner size="sm" animation="border" /> : "Create account"}
        </Button>
      </Form>
    </FormLayout>
  );
}

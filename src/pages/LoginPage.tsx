import { useState, type SubmitEvent } from "react";
import { Link, Navigate, useLocation } from "react-router";
import Alert from "react-bootstrap/Alert";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import Spinner from "react-bootstrap/Spinner";
import { useAuth } from "../auth/AuthContext";
import FormLayout from "../components/forms/FormLayout";
import ErrorMessage from "../components/common/ErrorMessage";
import { LoginError } from "../domain/services/auth";

export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  // RequireAuth puts the page the user tried to open in state.from
  const from = location.state?.from ?? "/";
  // SignupPage puts a message in state.message when the account was created but not logged in
  const message: string | undefined = location.state?.message;

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  /** A `LoginError` shows its own message; any other error is shown with `ErrorMessage`. */
  const [error, setError] = useState<unknown>(null);
  const [submitting, setSubmitting] = useState(false);
  const [validated, setValidated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Already logged in, or login just succeeded: go back where they came from
  if (user) return <Navigate to={from} replace />;

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    // Turn on the red/green styling and the feedback messages
    setValidated(true);
    if (!e.currentTarget.checkValidity()) return;

    setError(null);
    setSubmitting(true);
    try {
      await login(username, password); // sets user → the line above redirects
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormLayout 
      title="Log in"
      footer={<>No account? <Link to="/signup">Sign up</Link></>}
    >
      {message && error === null && <Alert variant="info">{message}</Alert>}
      {error instanceof LoginError && <Alert variant="danger">{error.message}</Alert>}
      {error !== null && !(error instanceof LoginError) && <ErrorMessage error={error} />}

      {/* noValidate: skip the browser's popups and show Bootstrap's feedback instead */}
      <Form noValidate validated={validated} onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="loginUsername">
          <Form.Label>Username</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoFocus
          />
          <Form.Control.Feedback type="invalid">Please enter your username.</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3" controlId="loginPassword">
          <Form.Label>Password</Form.Label>
          {/* hasValidation keeps the rounded corners right when the feedback below is shown */}
          <InputGroup hasValidation>
            <Form.Control
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              autoComplete="current-password"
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
            <Form.Control.Feedback type="invalid">Please enter your password.</Form.Control.Feedback>
          </InputGroup>
        </Form.Group>

        <Button variant="primary" type="submit" className="w-100" disabled={submitting}>
          {submitting ? <Spinner size="sm" animation="border" /> : "Log in"}
        </Button>
      </Form>
    </FormLayout>
  );
}
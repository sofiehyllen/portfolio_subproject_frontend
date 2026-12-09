import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router";
import Alert from "react-bootstrap/Alert";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import Spinner from "react-bootstrap/Spinner";
import { ApiError } from "@api/http";
import { useAuth } from "../auth/AuthContext";
import "../components/forms/Form.css";

export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  // RequireAuth puts the page the user tried to open in state.from
  const from = location.state?.from ?? "/";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [validated, setValidated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Already logged in, or login just succeeded: go back where they came from
  if (user) return <Navigate to={from} replace />;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Turn on the red/green styling and the feedback messages
    setValidated(true);
    if (!e.currentTarget.checkValidity()) return;

    setError(null);
    setSubmitting(true);
    try {
      await login(username, password); // sets user → the line above redirects
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "Wrong username or password."
          : "Could not log in. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="Form">
      <h1 className="Form-title">Log in</h1>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* noValidate: skip the browser's popups and show Bootstrap's feedback instead */}
      <Form noValidate validated={validated} onSubmit={handleSubmit}>
        <Form.Group className="Form-field" controlId="loginUsername">
          <Form.Label className="Form-label">Username</Form.Label>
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

        <Form.Group className="Form-field" controlId="loginPassword">
          <Form.Label className="Form-label">Password</Form.Label>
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

        <Button variant="primary" type="submit" className="Form-submit" disabled={submitting}>
          {submitting ? <Spinner size="sm" animation="border" /> : "Log in"}
        </Button>
      </Form>

      <p className="Form-footer">
        No account? <Link to="/signup">Sign up</Link>
      </p>
    </div>
  );
}

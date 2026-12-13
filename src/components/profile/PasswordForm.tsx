import { useEffect, useRef, useState, type SubmitEvent } from "react";
import Alert from "react-bootstrap/Alert";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import Spinner from "react-bootstrap/Spinner";
import { ApiError } from "@api/http";
import { useAuth } from "../../auth/AuthContext";
import { PASSWORD_MAX, PASSWORD_MIN, passwordProblems } from "../../domain/validation";

/** Current password, new password and a repeat of it. */
export default function PasswordForm({ username }: { username: string }) {
  const { changePassword } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [validated, setValidated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // Set when the backend answers 403; cleared as soon as the current password is edited
  const [wrongCurrent, setWrongCurrent] = useState(false);

  const currentRef = useRef<HTMLInputElement>(null);
  const newRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const problems = passwordProblems(newPassword, username, currentPassword);
  const passwordsMatch = newPassword === confirmPassword;

  // These rules can't be written as HTML attributes, so mark the inputs invalid
  // by hand. checkValidity() and Bootstrap's styling then see them.
  useEffect(() => {
    currentRef.current?.setCustomValidity(wrongCurrent ? "Wrong password" : "");
    newRef.current?.setCustomValidity(problems.length ? "Password breaks the rules" : "");
    confirmRef.current?.setCustomValidity(passwordsMatch ? "" : "Passwords do not match");
  }, [wrongCurrent, problems.length, passwordsMatch]);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setValidated(true);
    if (!e.currentTarget.checkValidity()) return;

    setError(null);
    setSubmitting(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setValidated(false);
      setSaved(true);
    } catch (err) {
      // 403: the current password is wrong. Show it under that field.
      if (err instanceof ApiError && err.status === 403) {
        setWrongCurrent(true);
        currentRef.current?.focus();
        return;
      }
      // 400: the backend's list of broken rules
      setError(
        err instanceof ApiError && err.status === 400
          ? err.message
          : "Could not change your password. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Space above when stacked under the details form; none when side by side */}
      <h2 className="h4 mt-5 mt-lg-0 mb-3">Change password</h2>

      {saved && <Alert variant="success">Your password was changed.</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Form noValidate validated={validated} onSubmit={handleSubmit}>
        {/* Lets password managers know which account the new password belongs to */}
        <input type="text" autoComplete="username" value={username} readOnly hidden />

        <Form.Group className="mb-3" controlId="profileCurrentPassword">
          <Form.Label>Current password</Form.Label>
          {/* hasValidation keeps the rounded corners right when the feedback below is shown */}
          <InputGroup hasValidation>
            <Form.Control
              ref={currentRef}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                setWrongCurrent(false);
                setSaved(false);
              }}
              required
            />
            <Button
              variant="outline-secondary"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide passwords" : "Show passwords"}
            >
              {showPassword ? "Hide" : "Show"}
            </Button>
            {/* Must be the last child of the InputGroup */}
            <Form.Control.Feedback type="invalid">
              {wrongCurrent ? "This is not your current password." : "Please enter your current password."}
            </Form.Control.Feedback>
          </InputGroup>
        </Form.Group>

        <Form.Group className="mb-3" controlId="profileNewPassword">
          <Form.Label>New password</Form.Label>
          <Form.Control
            ref={newRef}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setSaved(false);
            }}
            required
          />
          <Form.Control.Feedback type="invalid">
            Password needs: {problems.join(", ")}.
          </Form.Control.Feedback>
          {!validated && (
            <Form.Text muted>
              {PASSWORD_MIN}–{PASSWORD_MAX} characters with upper and lower case letters, a number and a special character.
            </Form.Text>
          )}
        </Form.Group>

        <Form.Group className="mb-4" controlId="profileConfirmPassword">
          <Form.Label>Confirm new password</Form.Label>
          <Form.Control
            ref={confirmRef}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setSaved(false);
            }}
            required
          />
          <Form.Control.Feedback type="invalid">
            {confirmPassword ? "Passwords do not match." : "Please repeat your new password."}
          </Form.Control.Feedback>
        </Form.Group>

        <Button variant="primary" type="submit" className="w-100" disabled={submitting}>
          {submitting ? <Spinner size="sm" animation="border" /> : "Change password"}
        </Button>
      </Form>
    </>
  );
}

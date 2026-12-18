import { useRef, useState, type SubmitEvent } from "react";
import Alert from "react-bootstrap/Alert";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import Spinner from "react-bootstrap/Spinner";
import type { User } from "../../domain/models";
import { changePassword, PasswordChangeError } from "../../domain/services/users";
import { PASSWORD_MAX, PASSWORD_MIN, validatePasswordChange } from "../../domain/validation";
import ErrorMessage from "../common/ErrorMessage";

/** Current password, new password and a repeat of it. */
export default function PasswordForm({ user }: { user: User }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  /** A `PasswordChangeError` shows its own message; any other error is shown with `ErrorMessage`. */
  const [error, setError] = useState<unknown>(null);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // Errors are only shown after the first submit, so the form doesn't start out red
  const [validated, setValidated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // Set when the backend says the current password is wrong; cleared as soon as it is edited
  const [wrongCurrent, setWrongCurrent] = useState<string | null>(null);

  // Only used to put the cursor in the current password when the backend says it is wrong
  const currentRef = useRef<HTMLInputElement>(null);

  // Derived from state on every render: one message per invalid field
  const problems = validatePasswordChange({ currentPassword, newPassword }, confirmPassword, user.username);
  if (wrongCurrent) problems.currentPassword = wrongCurrent;

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setValidated(true);
    if (Object.keys(problems).length > 0) return;

    setError(null);
    setSubmitting(true);
    try {
      await changePassword(user.id, { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setValidated(false);
      setSaved(true);
    } catch (err) {
      // Wrong current password: show it under that field and put the cursor there
      if (err instanceof PasswordChangeError && err.field === "currentPassword") {
        setWrongCurrent(err.message);
        currentRef.current?.focus();
        return;
      }
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h2 className="h4 mt-5 mt-lg-0 mb-3">Change password</h2>

      {saved && <Alert variant="success">Your password was changed.</Alert>}
      {error instanceof PasswordChangeError && <Alert variant="danger">{error.message}</Alert>}
      {error !== null && !(error instanceof PasswordChangeError) && <ErrorMessage error={error} />}

      {/* noValidate: the browser doesn't check anything; validatePasswordChange() does.
          `required` stays on the inputs only so screen readers announce it. */}
      <Form noValidate onSubmit={handleSubmit}>
        {/* Lets password managers know which account the new password belongs to */}
        <input type="text" autoComplete="username" value={user.username} readOnly hidden />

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
                setWrongCurrent(null);
                setSaved(false);
              }}
              isInvalid={validated && !!problems.currentPassword}
              isValid={validated && !problems.currentPassword}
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
            <Form.Control.Feedback type="invalid">{problems.currentPassword}</Form.Control.Feedback>
          </InputGroup>
        </Form.Group>

        <Form.Group className="mb-3" controlId="profileNewPassword">
          <Form.Label>New password</Form.Label>
          <Form.Control
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setSaved(false);
            }}
            isInvalid={validated && !!problems.newPassword}
            isValid={validated && !problems.newPassword}
            required
          />
          <Form.Control.Feedback type="invalid">{problems.newPassword}</Form.Control.Feedback>
          {!(validated && problems.newPassword) && (
            <Form.Text muted>
              {PASSWORD_MIN}–{PASSWORD_MAX} characters with upper and lower case letters, a number and a special character.
            </Form.Text>
          )}
        </Form.Group>

        <Form.Group className="mb-4" controlId="profileConfirmPassword">
          <Form.Label>Confirm new password</Form.Label>
          <Form.Control
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setSaved(false);
            }}
            isInvalid={validated && !!problems.confirmPassword}
            isValid={validated && !problems.confirmPassword}
            required
          />
          <Form.Control.Feedback type="invalid">{problems.confirmPassword}</Form.Control.Feedback>
        </Form.Group>

        <Button variant="primary" type="submit" className="w-100" disabled={submitting}>
          {submitting ? <Spinner size="sm" animation="border" /> : "Change password"}
        </Button>
      </Form>
    </div>
  );
}
/**
 * ErrorMessage: the one way lists and pages tell the user that something
 * could not be loaded or done.
 *
 * Part of the presentation layer. It takes the error itself, not a text, and
 * turns it into a message with `toUserMessage()` from `domain/errorMessages.ts`.
 * So no component can show a status code or a backend message by mistake, and
 * every error looks the same everywhere.
 */
import { Alert } from "react-bootstrap";
import { toUserMessage } from "../../domain/errorMessages";

interface ErrorMessageProps {
  /** The error caught from a request, e.g. in `.catch(err => setError(err))`. */
  error: unknown;
  /** Extra classes on the alert, e.g. `mt-4`. */
  className?: string;
}

/** Shows the error as a red Bootstrap alert in plain language. */
export default function ErrorMessage({ error, className }: ErrorMessageProps) {
  // Alert has role="alert", so screen readers announce the message at once.
  return (
    <Alert variant="danger" className={className}>
      {toUserMessage(error)}
    </Alert>
  );
}
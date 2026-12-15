import { STRUCTURED_FIELDS, type StructuredField, type StructuredSearchFields } from "@api/contracts";
import { useState, type SubmitEvent } from "react";
import { Button, Col, Form, Row } from "react-bootstrap";

/** Same limit as the backend's structured-search fields. */
const MAX_LENGTH = 100;

/** Label and placeholder for each field, in the order they are shown. */
const FIELD_TEXT: Record<StructuredField, { label: string; placeholder: string }> = {
  title:     { label: "Title",     placeholder: "e.g. alien" },
  plot:      { label: "Plot",      placeholder: "e.g. spaceship" },
  character: { label: "Character", placeholder: "e.g. ripley" },
  person:    { label: "Person",    placeholder: "e.g. weaver" },
};

interface StructuredSearchProps {
  fields: StructuredSearchFields;
  /** Called with the trimmed fields; blank fields are `""` */
  onSearch: (fields: StructuredSearchFields) => void;
}

/**
 * Four fields (title, plot, character, person) and a button. A title must
 * match every field that is filled in. Handles the form event itself and
 * reports only the fields.
 */
export default function StructuredSearch({ fields, onSearch }: StructuredSearchProps) {
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const search: StructuredSearchFields = { title: "", plot: "", character: "", person: "" };
    for (const field of STRUCTURED_FIELDS) search[field] = String(data.get(field) ?? "").trim();

    // Same rule as the backend: at least one field must have text.
    if (STRUCTURED_FIELDS.every(field => search[field] === "")) {
      setError("Fill in at least one field.");
      return;
    }
    setError(null);
    onSearch(search);
  }

  return (
    <Form aria-label="Structured search" onSubmit={handleSubmit} className="mb-4">
      <Row className="g-2 align-items-end">
        {STRUCTURED_FIELDS.map(field => (
          <Col key={field} sm={6} lg={3}>
            <Form.Label htmlFor={`search-${field}`} className="small mb-1">{FIELD_TEXT[field].label}</Form.Label>
            <Form.Control
              id={`search-${field}`}
              name={field}
              type="search"
              defaultValue={fields[field]}
              maxLength={MAX_LENGTH}
              isInvalid={error !== null}
              placeholder={FIELD_TEXT[field].placeholder}
            />
          </Col>
        ))}
        <Col xs="auto">
          <Button type="submit" variant="primary">Search</Button>
        </Col>
      </Row>
      {error !== null && <Form.Control.Feedback type="invalid" className="d-block">{error}</Form.Control.Feedback>}
    </Form>
  );
}
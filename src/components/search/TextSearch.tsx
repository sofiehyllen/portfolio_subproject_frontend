import type { SubmitEvent } from "react";
import { Button, Col, Form, InputGroup, Row } from "react-bootstrap";

/** Same limit as the backend's `text` parameter. */
const MAX_LENGTH = 100;

interface TextSearchProps {
  q: string;
  onSearch: (text: string) => void;
}

/**
 * The search field for text search.
 */
export default function TextSearch({q, onSearch}: TextSearchProps) {
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    if (text !== "") onSearch(text);
  }

  return (
    <Row className="mb-4">
      <Col md={8} lg={7}>
        <Form aria-label="Text search" onSubmit={handleSubmit}>
          <Form.Label htmlFor="search-q" visuallyHidden>Search titles</Form.Label>
          <InputGroup>
            <Form.Control
              key={q}
              id="search-q"
              name="q"
              type="search"
              defaultValue={q}
              maxLength={MAX_LENGTH}
              placeholder="Search titles and plots"
            />
            <Button type="submit" variant="primary">Search</Button>
          </InputGroup>
        </Form>
      </Col>
    </Row>
  )
}
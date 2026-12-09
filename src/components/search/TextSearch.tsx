import type { SubmitEvent } from "react";
import { Button, Col, Form, InputGroup, Row } from "react-bootstrap";

interface TextSearchProps {
  onSubmit: (e: SubmitEvent<HTMLFormElement>) => void;
  q: string;
}
export default function TextSearch({onSubmit, q}: TextSearchProps) {
  /** Same limit as the backend's `text` parameter. */
  const MAX_LENGTH = 100;

  return (
    <div>
      <Row className="mb-4">
        <Col md={8} lg={6}>
          <Form role="search" onSubmit={onSubmit} className="mb-4">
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
    </div>
  )
}
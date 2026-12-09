import { type SubmitEvent } from "react";
import { useSearchParams } from "react-router";
import TitlesList from "../components/titles/TitlesList";
import Form from 'react-bootstrap/Form';
import { Button, Col, InputGroup, Row } from "react-bootstrap";

/** Same limit as the backend's `text` parameter. */
const MAX_LENGTH = 100;

/**
 * Simple search over titles. The search text lives in the URL
 * (`/search?q=alien`) with the q parameter.
 */
export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q")?.trim() ?? "";

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    if (text !== "") setSearchParams({ q: text }); // replaces all params, so a new search starts on page 1
  }

  return (
    <div>
      <h1 className="my-4">Search</h1>
      <Row className="mb-4">
        <Col md={8} lg={6}>
          <Form role="search" onSubmit={handleSubmit} className="mb-4">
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
      {q !== "" && <TitlesList key={q} text={q} />}
    </div>
  );
}
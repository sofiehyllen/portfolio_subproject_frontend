import { type SubmitEvent } from "react";
import { useSearchParams } from "react-router";
import TitlesList from "../components/titles/TitlesList";
import Form from 'react-bootstrap/Form';
import { Button, Col, InputGroup, Row } from "react-bootstrap";

/** Same limit as the backend's `text` parameter. */
const MAX_LENGTH = 100;

/**
 * Simple substring search over titles. The search text lives in the URL
 * (`/search?q=alien`), the page number too (`&page=2`).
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
            {/* Hidden label: read by screen readers, the placeholder shows the purpose */}
            <Form.Label htmlFor="search-q" visuallyHidden>Search titles</Form.Label>
            <InputGroup>
              {/* key resets the field when q changes from outside, e.g. the back button */}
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
      {/* key starts the list over for each new search, so old results never show under a new q */}
      {q !== "" && <TitlesList key={q} text={q} />}
    </div>
  );
}
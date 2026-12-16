import type { SearchType } from "@api/contracts";
import type { SubmitEvent } from "react";
import { Button, Col, Form, InputGroup, Row } from "react-bootstrap";

/** Same limit as the backend's `text` and `name` parameters. */
const MAX_LENGTH = 100;

/** What can be searched for, in the order shown in the select. */
const TYPE_OPTIONS: { value: SearchType; label: string }[] = [
  { value: "titles",  label: "Titles" },
  { value: "persons", label: "Persons" },
  { value: "actors",  label: "Actors only" },
];

interface TextSearchProps {
  q: string;
  type: SearchType;
  /** Called with the trimmed text and what to search for */
  onSearch: (text: string, type: SearchType) => void;
}

/**
 * The search field for text search, with a select for what to search for:
 * titles, persons or actors only.
 */
export default function TextSearch({ q, type, onSearch }: TextSearchProps) {
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = String(data.get("q") ?? "").trim();
    const searchType = String(data.get("type")) as SearchType; // the select only offers valid types
    if (text !== "") onSearch(text, searchType);
  }

  return (
    <Row className="mb-4">
      <Col md={8} lg={7}>
        <Form aria-label="Text search" onSubmit={handleSubmit}>
          <Form.Label htmlFor="search-q" visuallyHidden>Search by text</Form.Label>
          <InputGroup>
            <Form.Control
              id="search-q"
              name="q"
              type="search"
              defaultValue={q}
              maxLength={MAX_LENGTH}
              placeholder="e.g. time travel or Johnny Depp"
            />
            <Form.Select name="type" defaultValue={type} aria-label="What to search for" style={{ maxWidth: 170 }}>
              {TYPE_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </Form.Select>
            <Button type="submit" variant="primary">Search</Button>
          </InputGroup>
        </Form>
      </Col>
    </Row>
  )
}
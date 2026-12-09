import type { KeywordMatch } from "@api/contracts";
import type { SubmitEvent } from "react";
import { Button, Col, Form, InputGroup, Row } from "react-bootstrap";

/** The match modes offered in the select, in this order. */
const MATCH_OPTIONS: { value: KeywordMatch; label: string }[] = [
  { value: "weighted", label: "Best match" },
  { value: "any",      label: "Any keyword" },
  { value: "all",      label: "All keywords" },
];

interface KeywordSearchProps {
  keywords: string[];
  match: KeywordMatch;
  /** Called with the cleaned keywords and the chosen mode */
  onSearch: (keywords: string[], match: KeywordMatch) => void;
}

/**
 * A keyword field with a match-mode select and a button. Keywords may be
 * separated by spaces or commas. Handles the form event itself and reports
 * only the keywords and the mode.
 */
export default function KeywordSearch({ keywords, match, onSearch }: KeywordSearchProps) {
  // Identifies the search shown, so the fields reset when it changes from outside (e.g. the back button).
  const shown = `${keywords.join(",")}|${match}`;

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    // Split on commas and whitespace, and drop the empty pieces this leaves.
    const words = String(data.get("keywords") ?? "").split(/[\s,]+/).filter(word => word !== "");
    const mode = String(data.get("match")) as KeywordMatch; // the select only offers valid modes
    if (words.length > 0) onSearch(words, mode);
  }
  return (
    <Row className="mb-4">
      <Col md={10} lg={7}>
        <Form aria-label="Keyword search" onSubmit={handleSubmit}>
          <Form.Label htmlFor="search-keywords" visuallyHidden>Search by keywords</Form.Label>
          <InputGroup key={shown}>
            <Form.Control
              id="search-keywords"
              name="keywords"
              type="search"
              defaultValue={keywords.join(" ")}
              placeholder="Keywords, e.g. space war"
            />
            <Form.Select name="match" defaultValue={match} aria-label="How to match the keywords" style={{ maxWidth: 170 }}>
              {MATCH_OPTIONS.map(option => (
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
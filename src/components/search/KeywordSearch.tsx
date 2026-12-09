import type { KeywordMatch } from "@api/contracts";
import { useState, type SubmitEvent } from "react";
import { Button, Col, Form, InputGroup, Row } from "react-bootstrap";

/** Same limits as the backend's `keywords` parameter. */
const MAX_KEYWORDS = 10;
const MAX_KEYWORD_LENGTH = 50;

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
 * Checks the keywords against the backend's limits.
 * @returns A message for the user, or `null` when the keywords are fine.
 */
function keywordError(words: string[]): string | null {
  if (words.length > MAX_KEYWORDS) return `Use at most ${MAX_KEYWORDS} keywords.`;
  if (words.some(word => word.length > MAX_KEYWORD_LENGTH)) return `Each keyword can be at most ${MAX_KEYWORD_LENGTH} characters.`;
  return null;
}

/**
 * A keyword field with a match-mode select and a button. Keywords may be
 * separated by spaces or commas. Handles the form event itself and reports
 * only the keywords and the mode.
 */
export default function KeywordSearch({ keywords, match, onSearch }: KeywordSearchProps) {
  const [error, setError] = useState<string | null>(null);
  // Identifies the search shown, so the fields reset when it changes from outside (e.g. the back button).
  const shown = `${keywords.join(",")}|${match}`;

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    // Split on commas and whitespace, and drop the empty pieces this leaves.
    const words = String(data.get("keywords") ?? "").split(/[\s,]+/).filter(word => word !== "");
    const mode = String(data.get("match")) as KeywordMatch; // the select only offers valid modes
    if (words.length === 0) return;

    const message = keywordError(words);
    setError(message);
    if (message === null) onSearch(words, mode);
  }

  return (
    <Row className="mb-4">
      <Col md={10} lg={7}>
        <Form aria-label="Keyword search" onSubmit={handleSubmit}>
          <Form.Label htmlFor="search-keywords" visuallyHidden>Search by keywords</Form.Label>
          <InputGroup key={shown} hasValidation>
            <Form.Control
              id="search-keywords"
              name="keywords"
              type="search"
              defaultValue={keywords.join(" ")}
              isInvalid={error !== null}
              placeholder="Keywords, e.g. space war"
            />
            <Form.Select name="match" defaultValue={match} aria-label="How to match the keywords" style={{ maxWidth: 170 }}>
              {MATCH_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </Form.Select>
            <Button type="submit" variant="primary">Search</Button>
            <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
          </InputGroup>
        </Form>
      </Col>
    </Row>
  )
}
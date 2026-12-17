/**
 * PersonWords: the words most associated with a person's titles, from
 * GET /api/persons/{id}/words (person_words).
 *
 * Fetching the words is a plain read with no rules, so the component calls
 * api/persons.ts directly and maps the result to domain models.
 */
import { useEffect, useState } from "react";
import { Badge } from "react-bootstrap";
import { getPersonWords } from "@api/persons";
import { toPersonWord } from "../../domain/mappers";
import type { PersonWord } from "../../domain/models";
import ErrorMessage from "../common/ErrorMessage";

interface PersonWordsProps {
  personId: string;
  limit?: number;
}

/**
 * Shows the words as pills, sized by frequency. Renders nothing while loading
 * or when the person has no words, since the section is only extra detail.
 * Shows the error message if loading fails.
 */
export default function PersonWords({ personId, limit = 20 }: PersonWordsProps) {
  const [words, setWords] = useState<PersonWord[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    // Ignore a response that arrives after the component was unmounted.
    let stale = false;
    getPersonWords(personId, { limit })
      .then(dto => { if (!stale) setWords(dto.items.map(toPersonWord)); })
      .catch(err => { if (!stale) setError(err); });
    return () => { stale = true; };
  }, [personId, limit]);

  if (error === null && (!words || words.length === 0)) return null;

  return (
    <section className="mt-4" aria-label="Associated words">
      <h2 className="h6 text-body-secondary">Associated words</h2>
      {error !== null && <ErrorMessage error={error} />}
      {error === null && words && 
      <div className="d-flex flex-wrap align-items-center gap-2">
        {words.map(w => (
          <Badge key={w.word} pill bg="body-secondary" className="border fw-normal fs-6 text-body" title={`${w.frequency} occurrences`}>
            {w.word}
          </Badge>
        ))}
      </div>}
    </section>
  );
}
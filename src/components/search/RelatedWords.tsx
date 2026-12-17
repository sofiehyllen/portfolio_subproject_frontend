/**
 * RelatedWords: the words most associated with the titles that match all the
 * search words, from GET /api/related-words (word_to_word_querying).
 * A plain read with no rules, so it calls api/words.ts directly.
 */
import { useEffect, useState } from "react";
import { Button } from "react-bootstrap";
import { getRelatedWords } from "@api/words";
import { toRelatedWord } from "../../domain/mappers";
import type { RelatedWord } from "../../domain/models";
import ErrorMessage from "../common/ErrorMessage";

interface RelatedWordsProps {
  words: string[];
  /** Called with a word the user clicks, to add it to the search. */
  onPick: (word: string) => void;
}

export default function RelatedWords({ words, onPick }: RelatedWordsProps) {
  const [related, setRelated] = useState<RelatedWord[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  // The array is new on every render, so the effect depends on the joined string.
  const joined = words.join(",");

  /** Fetches the related words when the search words change. */
  useEffect(() => {
    getRelatedWords(joined.split(","))
      .then(dto => { setRelated(dto.items.map(toRelatedWord)); setError(null); })
      .catch(err => setError(err));
  }, [joined]);

  if (error !== null) {
    return (
      <section className="my-3" aria-label="Related words">
        <ErrorMessage error={error} />
      </section>
    );
  }
  if (!related || related.length === 0) return null;

  return (
    <section className="my-3" aria-label="Related words">
      <h2 className="h6 text-body-secondary fw-normal">Titles with all your words also often mention:</h2>
      <div className="d-flex flex-wrap gap-2">
        {related.map(w => (
          <Button key={w.word} size="sm" variant="outline-secondary" className="rounded-pill"
                  title={`In ${w.count} matching title(s)`} onClick={() => onPick(w.word)}>
            + {w.word}
          </Button>
        ))}
      </div>
    </section>
  );
}
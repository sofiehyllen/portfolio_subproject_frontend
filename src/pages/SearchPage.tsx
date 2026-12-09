import { type SubmitEvent } from "react";
import { useSearchParams } from "react-router";
import TitlesList from "../components/titles/TitlesList";
import TextSearch from "../components/search/TextSearch";
import { KEYWORD_MATCHES, type KeywordMatch } from "@api/contracts";
import KeywordSearch from "../components/search/KeywordSearch";

/** Checks that a value from the URL is a match mode the backend accepts. */
function isKeywordMatch(value: string | null): value is KeywordMatch {
  return KEYWORD_MATCHES.some(mode => mode === value);
}

/**
 * Search over titles, by text or by keywords. The search lives in the URL:
 * `/search?q=alien` for a text search, `/search?keywords=space,war&match=all`
 * for a keyword search. A new search replaces the other, so only one is active.
 */
export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q")?.trim() ?? "";

  // Empty pieces from e.g. "space,,war" are dropped; an empty list means no keyword search.
  const keywords = (searchParams.get("keywords") ?? "").split(",").filter(word => word !== "");
  // An unknown or missing mode falls back to the backend's default.
  const rawMatch = searchParams.get("match");
  const match: KeywordMatch = isKeywordMatch(rawMatch) ? rawMatch : "weighted";

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    if (text !== "") setSearchParams({ q: text }); // replaces all params, so a new search starts on page 1
  }

  function handleKeywordSearch(words: string[], mode: KeywordMatch) {
    setSearchParams({ keywords: words.join(","), match: mode }); // replaces q and page too
  }

  return (
    <div>
      <h1 className="my-4">Search</h1>
      <TextSearch onSubmit={handleSubmit} q={q} />
      <KeywordSearch keywords={keywords} match={match} onSearch={handleKeywordSearch} />

      {/* key starts the list over for each new search, so old results never show under a new one */}
      {keywords.length > 0
        ? <TitlesList key={`keywords:${keywords.join(",")}:${match}`} keywords={keywords} match={match} />
        : q !== "" && <TitlesList key={`text:${q}`} text={q} />}
    </div>
  );
}
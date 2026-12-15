import { useSearchParams } from "react-router";
import TitlesList from "../components/titles/TitlesList";
import TextSearch from "../components/search/TextSearch";
import { KEYWORD_MATCHES, STRUCTURED_FIELDS, type KeywordMatch, type StructuredSearchFields } from "@api/contracts";
import KeywordSearch from "../components/search/KeywordSearch";
import StructuredSearch from "../components/search/StructuredSearch";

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

  // Missing fields become ""; all four blank means no structured search.
  const structured: StructuredSearchFields = { title: "", plot: "", character: "", person: "" };
  for (const field of STRUCTURED_FIELDS) structured[field] = searchParams.get(field)?.trim() ?? "";
  const hasStructured = STRUCTURED_FIELDS.some(field => structured[field] !== "");

  function handleTextSearch(text: string) {
    setSearchParams({ q: text }); // replaces all params, so a new search starts on page 1
  }

  function handleKeywordSearch(words: string[], mode: KeywordMatch) {
    setSearchParams({ keywords: words.join(","), match: mode }); // replaces q and page too
  }

  function handleStructuredSearch(fields: StructuredSearchFields) {
    // Only filled-in fields go in the URL. Replaces the other searches and page too
    setSearchParams(Object.entries(fields).filter(([, value]) => value !== ""));
  }

  return (
    <div>
      <h1 className="my-4">Search</h1>
      <TextSearch onSearch={handleTextSearch} q={q} />
      {/* key starts the form over whenever the URL changes, so fields and error message follow the current search */}
      <KeywordSearch key={searchParams.toString()} keywords={keywords} match={match} onSearch={handleKeywordSearch} />
      <StructuredSearch key={`structured:${searchParams.toString()}`} fields={structured} onSearch={handleStructuredSearch} />

      {/* key starts the list over for each new search, so old results never show under a new one */}
      {keywords.length > 0
        ? <TitlesList key={`keywords:${keywords.join(",")}:${match}`} keywords={keywords} match={match} />
        : hasStructured
          ? <TitlesList key={`structured:${STRUCTURED_FIELDS.map(field => structured[field]).join("|")}`} structured={structured} />
          : q !== "" && <TitlesList key={`text:${q}`} text={q} />}
    </div>
  );
}
import { Tab, Tabs } from "react-bootstrap";
import { useSearchParams } from "react-router";
import TitlesList from "../components/titles/TitlesList";
import TextSearch from "../components/search/TextSearch";
import { KEYWORD_MATCHES, STRUCTURED_FIELDS, type KeywordMatch, type StructuredSearchFields } from "@api/contracts";
import KeywordSearch from "../components/search/KeywordSearch";
import StructuredSearch from "../components/search/StructuredSearch";

/** The tabs of the search page; "text" is the default and is left out of the URL. */
const SEARCH_TABS = ["text", "keywords", "structured"] as const;
type SearchTab = typeof SEARCH_TABS[number];

/** Checks that a value from the URL is one of the tabs. */
function isSearchTab(value: string | null): value is SearchTab {
  return SEARCH_TABS.some(tab => tab === value);
}

/** Checks that a value from the URL is a match mode the backend accepts. */
function isKeywordMatch(value: string | null): value is KeywordMatch {
  return KEYWORD_MATCHES.some(mode => mode === value);
}

/**
 * Search over titles, with one tab per kind of search. The tab and the search
 * live in the URL: `/search?q=alien` for a text search,
 * `/search?tab=keywords&keywords=space,war&match=all` for a keyword search,
 * `/search?tab=structured&title=alien&person=weaver` for a structured search.
 * Each tab reads only its own parameters, so only one search is active.
 */
export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab");
  const tab: SearchTab = isSearchTab(rawTab) ? rawTab : "text";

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

  function selectTab(key: string | null) {
    if (key === tab || !isSearchTab(key)) return;
    // A new tab starts empty: the old search and page are dropped
    setSearchParams(key === "text" ? {} : { tab: key });
  }

  function handleTextSearch(text: string) {
    setSearchParams({ q: text }); // replaces all params, so a new search starts on page 1
  }

  function handleKeywordSearch(words: string[], mode: KeywordMatch) {
    setSearchParams({ tab: "keywords", keywords: words.join(","), match: mode }); // replaces q and page too
  }

  function handleStructuredSearch(fields: StructuredSearchFields) {
    // Only filled-in fields go in the URL; replaces the other searches and page too
    const filled = Object.entries(fields).filter(([, value]) => value !== "");
    setSearchParams([["tab", "structured"], ...filled]);
  }

  return (
    <div>
      <h1 className="my-4">Search</h1>

      {/* unmountOnExit: only the open tab is rendered, so a hidden tab never fetches.
          key on each form starts it over whenever the URL changes, so fields and error message follow the current search.
          key on each list starts it over for each new search, so old results never show under a new one. */}
      <Tabs activeKey={tab} onSelect={selectTab} unmountOnExit className="mb-4">
        <Tab eventKey="text" title="Text">
          <TextSearch onSearch={handleTextSearch} q={q} />
          {q !== "" && <TitlesList key={`text:${q}`} text={q} />}
        </Tab>
        <Tab eventKey="keywords" title="Keywords">
          <KeywordSearch key={searchParams.toString()} keywords={keywords} match={match} onSearch={handleKeywordSearch} />
          {keywords.length > 0 && (
            <TitlesList key={`keywords:${keywords.join(",")}:${match}`} keywords={keywords} match={match} />
          )}
        </Tab>
        <Tab eventKey="structured" title="Structured">
          <StructuredSearch key={searchParams.toString()} fields={structured} onSearch={handleStructuredSearch} />
          {hasStructured && (
            <TitlesList key={`structured:${STRUCTURED_FIELDS.map(field => structured[field]).join("|")}`} structured={structured} />
          )}
        </Tab>
      </Tabs>
    </div>
  );
}
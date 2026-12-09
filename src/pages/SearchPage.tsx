import { type SubmitEvent } from "react";
import { useSearchParams } from "react-router";
import TitlesList from "../components/titles/TitlesList";
import TextSearch from "../components/search/TextSearch";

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
      <TextSearch onSubmit={handleSubmit} q={q}/>
      {q !== "" && <TitlesList key={q} text={q} />}
    </div>
  );
}
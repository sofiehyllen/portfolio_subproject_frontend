import { useSearchParams } from "react-router";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q");   // /search?q=alien → "alien"

  // later: search titles and persons with q
  return <h1>Search{q ? `: ${q}` : ""}</h1>;
}

import { useEffect, useState } from "react";
import { getTitles } from "../../api/titles";
import type { TitleSummaryDto } from "../../api/contracts";

function TitlesList() {
  const [titles, setTitles] = useState<TitleSummaryDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTitles()
      .then(page => setTitles(page.items))
      .catch(err => setError(err.message));
  }, []);

  if (error) return <p>{error}</p>;

  return (
    <ul>
      {titles.map(t => (
        <li key={t.url}>{t.primaryTitle} ({t.startYear})</li>
      ))}
    </ul>
  );
}

export default TitlesList;
import { useEffect, useState } from "react";
import type { Title } from "../../domain/models";
import { listTitles } from "../../domain/services/titles";

function TitlesList() {
  const [titles, setTitles] = useState<Title[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listTitles()
      .then(page => setTitles(page.items))
      .catch(err => setError(err.message));
  }, []);

  if (error) return <p>{error}</p>;

  return (
    <ul>
      {titles.map(t => (
        <li key={t.id}>{t.primaryTitle} ({t.startYear})</li>
      ))}
    </ul>
  );
}

export default TitlesList;
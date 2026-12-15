/**
 * TitlePoster: a title's poster, with fallbacks when it is missing.
 *
 * The poster comes from the backend's `posterUrl`. When that is missing or
 * fails to load, it asks TMDB for one.
 * When TMDB has none either, a grey placeholder with the title's name is shown.
 *
 * Used by TitleCard and TitlePage, so both show the same poster.
 */
import { useEffect, useState } from "react";
import type { Title } from "../../domain/models";
import { getTitlePosterUrl } from "../../domain/services/titles";
import "./TitlePoster.css";

interface TitlePosterProps {
  title: Title;
  className?: string;
}

function TitlePoster({ title, className = "" }: TitlePosterProps) {
  // Set when the backend's poster URL turns out to be dead.
  const [backendFailed, setBackendFailed] = useState(false);
  // The poster found on TMDB, once looked up (null: none, or not looked up yet).
  const [tmdbUrl, setTmdbUrl] = useState<string | null>(null);

  const backendPoster = title.posterUrl !== null && !backendFailed;
  const src = backendPoster ? title.posterUrl : tmdbUrl;

  // Ask TMDB only when the backend's poster is missing or broken.
  useEffect(() => {
    if (backendPoster) return;
    getTitlePosterUrl(title.id, title.titleType)
      .then(setTmdbUrl)
      .catch(console.error);
  }, [backendPoster, title.id, title.titleType]);

  if (!src) {
    return (
      <div className={`title-poster d-flex align-items-center justify-content-center text-center p-2 small bg-body-secondary text-body-secondary ${className}`}>
        {title.primaryTitle}
      </div>
    );
  }

  return (
    <img src={src} alt={`Poster for ${title.primaryTitle}`} loading="lazy"
         className={`title-poster object-fit-cover ${className}`}
         // A dead backend URL falls back to TMDB; a dead TMDB URL to the placeholder.
         onError={() => (backendPoster ? setBackendFailed(true) : setTmdbUrl(null))} />
  );
}

export default TitlePoster;
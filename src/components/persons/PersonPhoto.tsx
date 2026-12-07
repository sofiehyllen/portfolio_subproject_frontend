import { useEffect, useState } from "react";
import { Image } from "react-bootstrap";
import { getPersonPhotoUrl } from "../../domain/services/persons";

interface PersonPhotoProps {
  personId: string;
  name: string;
}

/** Shows a person's picture from TMDB, or a placeholder when there is none. */
export function PersonPhoto({ personId, name }: PersonPhotoProps) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false; // set when personId changes or the component unmounts

    async function load() {
      try {
        const photo = await getPersonPhotoUrl(personId);
        if (!ignore) setUrl(photo);
      } catch (err) {
        console.error(err);
        if (!ignore) setUrl(null);
      }
    }
    load();

    return () => { ignore = true; };
  }, [personId]);

  if (!url) return <div className="person-photo-placeholder" aria-label={`No picture of ${name}`} />;
  return <Image src={url} alt={name} rounded fluid />;
}
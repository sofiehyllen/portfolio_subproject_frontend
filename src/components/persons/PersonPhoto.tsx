/**
 * PersonPhoto: a person's picture as a circle, or a grey placeholder with a
 * person icon while it loads or when there is no picture.
 *
 * The backend has no pictures of persons, so the photo comes from TMDB. The
 * component gets the URL from `domain/services/persons.ts`, which does the
 * TMDB lookup and caches it per person, so the same person shown in several
 * places costs only one lookup.
 *
 */
import { useEffect, useState } from "react";
import { Image } from "react-bootstrap";
import { getPersonPhotoUrl } from "../../domain/services/persons";
import "./PersonPhoto.css"
import { GoPerson } from "react-icons/go";

interface PersonPhotoProps {
  personId: string;
  name: string;
}

/** Shows a person's picture from TMDB, or a placeholder when there is none. */
export default function PersonPhoto({ personId, name }: PersonPhotoProps) {
  // URL of the picture; null while loading or when TMDB has none.
  const [url, setUrl] = useState<string | null>(null);

  // Look up the picture once per person. The service caches the result, so a
  // person shown in several places only costs one round of TMDB requests.
  useEffect(() => {
    getPersonPhotoUrl(personId)
      .then(setUrl)
      .catch(err => {
        // A failed lookup only means no picture: log it and keep the placeholder.
        console.error(err);
        setUrl(null);
      });
  }, [personId]);

  // A circle needs a square box (ratio-1x1); the 2:3 portrait would otherwise be an ellipse.
  return (
    <div className="ratio ratio-1x1">
      {url ? (
        <Image src={url} alt={name} fluid loading="lazy" roundedCircle
               className="object-fit-cover person-photo-crop-top" />
      ) : (
        <div className="person-photo-placeholder rounded-circle d-flex align-items-center justify-content-center"
             role="img" aria-label={`No picture of ${name}`}>
          <GoPerson className="person-photo-icon" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

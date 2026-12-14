/**
 * PersonCard: one person as a round photo with their name and role below,
 * linking to their person page.
 *
 * The photo comes from TMDB through PersonPhoto, which shows a grey
 * placeholder while it loads or when TMDB has no picture.
 */
import { Link } from "react-router";
import { PersonPhoto } from "./PersonPhoto";

interface PersonCardProps {
  personId: string;
  name: string;
  role?: string;
}

export default function PersonCard({ personId, name, role }: PersonCardProps) {
  return (
    <Link to={`/persons/${personId}`} className="d-flex flex-column align-items-center text-center text-reset text-decoration-none">
      <div className="w-100 mb-2">
        <PersonPhoto personId={personId} name={name} />
      </div>
      <span className="fw-semibold text-truncate w-100" title={name}>{name}</span>
      {role && <span className="small text-body-secondary text-truncate w-100" title={role}>{role}</span>}
    </Link>
  );
}

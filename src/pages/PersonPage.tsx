/**
 * PersonPage: the single view of a person: /persons/:id
 */
import { useEffect, useState } from "react";
import { Badge, Col, Row, Spinner } from "react-bootstrap";
import { useParams } from "react-router";
import { FaStar } from "react-icons/fa";
import { getPerson } from "@api/persons";
import { toPersonDetail } from "../domain/mappers";
import type { PersonDetail } from "../domain/models";
import PersonPhoto from "../components/persons/PersonPhoto";
import CoPlayersCardRow from "../components/persons/CoPlayersCardRow";
import CardRow from "../components/common/CardRow";
import TitleCard from "../components/titles/TitleCard";
import PersonWords from "../components/persons/PersonWords";
import { formatCategory } from "../domain/formatting";
import BookmarkButton from "../components/bookmarks/BookmarkButton";
import ErrorMessage from "../components/common/ErrorMessage";
import PersonCreditsTable from "../components/persons/PersonCreditsTable";

/** Formats the life span as e.g. `1940–2024` or `Born 1940`. */
function formatLifeSpan(birth: number | null, death: number | null): string | null {
  if (death) return `${birth ?? "?"}–${death}`;
  return birth ? `Born ${birth}` : null;
}

/**
 * Shows one person. Shows a spinner while loading and the error message
 * instead if loading fails.
 */
export default function PersonPage() {
  const { id } = useParams(); // nconst, e.g. nm0000008
  const [person, setPerson] = useState<PersonDetail | null>(null);
  const [error, setError] = useState<unknown>(null);

  // Fetch the person again whenever the id in the URL changes, e.g. after
  // clicking a co-player.
  useEffect(() => {
    if (!id) return;
    getPerson(id)
      .then(dto => { setPerson(toPersonDetail(dto)); setError(null); })
      .catch(err => setError(err));
  }, [id]);

  if (error !== null) return <ErrorMessage error={error} className="mt-4" />;
  if (!person) return <Spinner animation="border" role="status" className="mt-4" />;

  // The line under the heading, e.g. `1940–2024 · Actor, Producer`; missing facts are left out.
  const facts = [
    formatLifeSpan(person.birthYear, person.deathYear),
    person.professions.map(formatCategory).join(", "),
  ].filter(Boolean);

  return (
    <article className="person-page text-start py-4">
      <Row className="g-4">
        {/* Photo from TMDB, or a placeholder when there is none */}
        <Col xs={6} sm={4} md={3} className="mx-auto mx-sm-0">
          <PersonPhoto key={person.id} personId={person.id} name={person.name} />
        </Col>

        <Col sm={8} md={9}>
          <h1 className="mb-1">{person.name}</h1>
          {facts.length > 0 && <p className="text-body-secondary">{facts.join(" · ")}</p>}

          {person.nameRating !== null && (
            <p className="fs-5">
              <span className="text-warning"><FaStar size={32} className="pb-2" /></span>
              <strong> {person.nameRating.toFixed(1)}</strong>
              <span className="text-body-secondary">/10</span>
            </p>
          )}
          
          <BookmarkButton key={`bookmark-${person.id}`} kind="person" id={person.id} />

          {/* The credit categories the person appears under, e.g. Actor, Director */}
          {person.roles.length > 0 && (
            <dl className="mt-4 mb-0">
              <div className="d-flex gap-3 py-2 border-top align-items-center">
                <dt className="single-page-label">Credited as</dt>
                <dd className="d-flex flex-wrap gap-2 mb-0">
                  {person.roles.map(role => (
                    <Badge key={role} pill bg="secondary">{formatCategory(role)}</Badge>
                  ))}
                </dd>
              </div>
            </dl>
          )}

          <PersonWords key={`words-${person.id}`} personId={person.id} />
        </Col>
      </Row>
      <CardRow
        key={`known-${person.id}`}
        heading="Known for"
        items={person.knownFor}
        emptyText="No known-for titles."
        getKey={t => t.id}
        renderItem={t => <TitleCard title={t} />}
      />
      <CoPlayersCardRow key={`co-${person.id}`} personId={person.id}/>
      <PersonCreditsTable key={`credits-${person.id}`} personId={person.id} />
    </article>
  );
}
/**
 * PersonPage: the single view of a person: /persons/:id
 *
 * Fetching one person is a plain read with no rules, so like TitlePage it
 * calls api/persons.ts directly and maps the result to a domain model. The
 * sections below the header fetch their own data (words, known-for titles,
 * co-players and filmography), so each can load and fail on its own.
 */
import { useEffect, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import { useParams } from "react-router";
import { FaStar } from "react-icons/fa";
import { getPerson } from "@api/persons";
import { toPersonDetail } from "../domain/mappers";
import type { PersonDetail } from "../domain/models";
import PersonPhoto from "../components/persons/PersonPhoto";
import "./SinglePage.css";

/**
 * Shows one person: photo, life span, professions, name rating, credited
 * roles and associated words, with known-for titles, co-players and the
 * filmography below. Shows a spinner while loading and the error message
 * instead if loading fails.
 */
export default function PersonPage() {
  const { id } = useParams(); // nconst, e.g. nm0000008
  const [person, setPerson] = useState<PersonDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch the person again whenever the id in the URL changes, e.g. after
  // clicking a co-player.
  useEffect(() => {
    if (!id) return;
    let stale = false;
    getPerson(id)
      .then(dto => { if (!stale) { setPerson(toPersonDetail(dto)); setError(null); } })
      .catch(err => { if (!stale) setError(err.message); });
    return () => { stale = true; };
  }, [id]);

  if (error) return <p className="mt-4">{error}</p>;
  if (!person) return <Spinner animation="border" role="status" className="mt-4" />;

  return (
    <article className="person-page text-start py-4">
      <Row className="g-4">
        {/* Photo from TMDB, or a placeholder when there is none */}
        <Col xs={6} sm={4} md={3} className="mx-auto mx-sm-0">
          <PersonPhoto key={person.id} personId={person.id} name={person.name} />
        </Col>

        <Col sm={8} md={9}>
          <h1 className="mb-1">{person.name}</h1>

          {person.nameRating !== null && (
            <p className="fs-5">
              <span className="text-warning"><FaStar size={32} className="pb-2" /></span>
              <strong> {person.nameRating.toFixed(1)}</strong>
              <span className="text-body-secondary">/10</span>
            </p>
          )}
        </Col>
      </Row>
    </article>
  );
}
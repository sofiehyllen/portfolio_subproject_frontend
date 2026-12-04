import { Modal } from 'react-bootstrap'
import TitleLink from './TitleLink'
import PersonLink from './PersonLink'

interface PersonModalProps {
  id:      string        // nconst, e.g. nm0000008
  onClose: () => void
}

/**
 * The single view of a person, shown on top of whatever page is open.
 * Layout renders it when the URL has ?person=<id>.
 */
export default function PersonModal({ id, onClose }: PersonModalProps) {
  // later: GET /api/persons/${id}, /api/persons/${id}/titles,
  // /api/persons/${id}/co-players and /api/persons/${id}/words

  return (
    <Modal show onHide={onClose} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>Person {id}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {/* Placeholder links, to show how navigation from the modal works */}
        <p>
          Known for: <TitleLink id="tt0068646">The Godfather</TitleLink>
          {' '}(opens the title modal)
        </p>
        <p>
          Co-player: <PersonLink id="nm0000199">Al Pacino</PersonLink>
          {' '}(opens in this modal)
        </p>
      </Modal.Body>
    </Modal>
  )
}

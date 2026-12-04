import { Modal } from 'react-bootstrap'
import TitleLink from './TitleLink'
import PersonLink from './PersonLink'

interface TitleModalProps {
  id:      string        // tconst, e.g. tt0068646
  onClose: () => void
}

/**
 * The single view of a movie, TV series or video game, shown on top of
 * whatever page is open. Layout renders it when the URL has ?title=<id>.
 */
export default function TitleModal({ id, onClose }: TitleModalProps) {
  // later: GET /api/titles/${id}, /api/titles/${id}/actors and /api/titles/${id}/similar

  return (
    <Modal show onHide={onClose} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>Title {id}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {/* Placeholder links, to show how navigation from the modal works */}
        <p>
          Similar title: <TitleLink id="tt0071562">The Godfather Part II</TitleLink>
          {' '}(opens in this modal)
        </p>
        <p>
          Actor: <PersonLink id="nm0000008">Marlon Brando</PersonLink>
          {' '}(opens the person modal)
        </p>
      </Modal.Body>
    </Modal>
  )
}

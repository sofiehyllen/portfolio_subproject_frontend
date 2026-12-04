import { Link, useSearchParams, type LinkProps } from 'react-router'
import { withModal } from './modalParams'

type PersonLinkProps = Omit<LinkProps, 'to'> & {
  id: string   // nconst, e.g. nm0000008
}

/**
 * A link that opens a person in the modal on top of the current page,
 * by adding ?person=<id> to the current URL. The page's own query parameters
 * are kept.
 *
 *   <PersonLink id="nm0000008">Marlon Brando</PersonLink>
 */
export default function PersonLink({ id, ...rest }: PersonLinkProps) {
  const [searchParams] = useSearchParams()
  return <Link to={{ search: `?${withModal(searchParams, 'person', id)}` }} {...rest} />
}

import { Link, useSearchParams, type LinkProps } from 'react-router'
import { withModal } from './modalParams'

type TitleLinkProps = Omit<LinkProps, 'to'> & {
  id: string   // tconst, e.g. tt0068646
}

/**
 * A link that opens a title in the modal on top of the current page,
 * by adding ?title=<id> to the current URL. The page's own query parameters
 * (e.g. ?q=alien on the search page) are kept.
 *
 *   <TitleLink id="tt0068646">The Godfather</TitleLink>
 */
export default function TitleLink({ id, ...rest }: TitleLinkProps) {
  const [searchParams] = useSearchParams()
  return <Link to={{ search: `?${withModal(searchParams, 'title', id)}` }} {...rest} />
}

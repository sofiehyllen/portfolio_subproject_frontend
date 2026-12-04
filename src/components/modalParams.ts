/**
 * Titles and persons open as modals on top of the current page, through a
 * query parameter: ?title=<tconst> or ?person=<nconst>. Only one modal is
 * open at a time, so opening one removes the other.
 */
export type ModalKind = 'title' | 'person'

const MODAL_KINDS: ModalKind[] = ['title', 'person']

/** The current query parameters, with the given modal open (and no other). */
export function withModal(searchParams: URLSearchParams, kind: ModalKind, id: string): URLSearchParams {
  const params = withoutModal(searchParams)
  params.set(kind, id)
  return params
}

/** The current query parameters, with every modal closed. */
export function withoutModal(searchParams: URLSearchParams): URLSearchParams {
  const params = new URLSearchParams(searchParams)
  MODAL_KINDS.forEach((kind) => params.delete(kind))
  return params
}

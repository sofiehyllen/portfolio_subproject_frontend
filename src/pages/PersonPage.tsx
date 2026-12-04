import { useParams } from 'react-router'

export default function PersonPage() {
  const { id } = useParams()   // nconst, e.g. nm0000158
  return <h1>Person {id}</h1>
}

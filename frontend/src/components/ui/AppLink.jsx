import { Link } from 'react-router-dom'

export default function AppLink({ href, ...rest }) {
  if (href.startsWith('/')) return <Link to={href} {...rest} />
  return <a href={href} {...rest} />
}

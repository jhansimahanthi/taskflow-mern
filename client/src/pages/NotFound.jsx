import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="not-found">
      <span>404</span>
      <h1>We can’t find that page.</h1>
      <p>The page may have moved or the link may be incorrect.</p>
      <Link to="/" className="button button-primary">Back to dashboard</Link>
    </div>
  )
}

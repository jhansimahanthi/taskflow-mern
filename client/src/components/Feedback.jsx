import { AlertCircle, LoaderCircle } from 'lucide-react'

export function Loading({ label = 'Loading your workspace…' }) {
  return (
    <div className="feedback" role="status">
      <LoaderCircle className="spin" size={23} />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <AlertCircle size={23} />
      <div><strong>We couldn’t load this data</strong><p>{message}</p></div>
      {onRetry && <button className="button button-secondary" type="button" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-mark">TF</div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  )
}

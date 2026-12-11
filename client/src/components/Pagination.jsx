import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.pages <= 1) return null
  const { page, pages, total, limit } = pagination
  const firstItem = (page - 1) * limit + 1
  const lastItem = Math.min(page * limit, total)

  return (
    <div className="pagination">
      <span>Showing <strong>{firstItem}–{lastItem}</strong> of <strong>{total}</strong></span>
      <div className="pagination-actions">
        <button className="button button-secondary button-small" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><ChevronLeft size={15} />Previous</button>
        <span className="page-count">Page {page} of {pages}</span>
        <button className="button button-secondary button-small" disabled={page >= pages} onClick={() => onPageChange(page + 1)}>Next<ChevronRight size={15} /></button>
      </div>
    </div>
  )
}

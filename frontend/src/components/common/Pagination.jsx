import { ChevronLeft, ChevronRight } from 'lucide-react'
import './pagination.css'

export default function Pagination({ currentPage, totalPages, onPageChange, label = 'Phân trang' }) {
  if (totalPages <= 1) return null

  const pages = Array.from(new Set([
    1,
    ...Array.from({ length: 5 }, (_, index) => currentPage + index - 2)
      .filter((page) => page > 1 && page < totalPages),
    totalPages,
  ])).sort((left, right) => left - right)

  return (
    <nav className="pagination" aria-label={label}>
      <button type="button" className="pagination__arrow" aria-label="Trang trước" disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>
        <ChevronLeft size={18} strokeWidth={1.5} aria-hidden="true" />
      </button>
      {pages.map((page, index) => (
        <span className="pagination__item" key={page}>
          {index > 0 && page - pages[index - 1] > 1 && <span className="pagination__ellipsis" aria-hidden="true">…</span>}
          <button type="button" aria-label={`Trang ${page}`} aria-current={page === currentPage ? 'page' : undefined} onClick={() => onPageChange(page)}>
            {page}
          </button>
        </span>
      ))}
      <button type="button" className="pagination__arrow" aria-label="Trang sau" disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}>
        <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </nav>
  )
}

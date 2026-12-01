import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { currentPage, totalPages, hasPreviousPage, hasNextPage, totalNotes } =
    pagination;

  const getPageNumbers = () => {
    const pages = [];
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, currentPage + 2);
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <nav className="pagination" aria-label="Notes pagination">
      <span className="pagination-summary">
        Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> (
        {totalNotes} {totalNotes === 1 ? "note" : "notes"})
      </span>

      <div className="pagination-controls">
        <button
          type="button"
          className="page-btn"
          disabled={!hasPreviousPage}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeft size={16} />
          <span>Previous</span>
        </button>

        <div className="page-numbers">
          {getPageNumbers().map((num) => (
            <button
              key={num}
              type="button"
              className={`page-num-btn ${num === currentPage ? "active" : ""}`}
              onClick={() => onPageChange(num)}
            >
              {num}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="page-btn"
          disabled={!hasNextPage}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <span>Next</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}

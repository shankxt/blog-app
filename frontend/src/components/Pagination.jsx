export default function Pagination({ pagination, onPageChange, itemLabel = "items" }) {
  if (!pagination) return null;
  const { currentPage, totalPages, totalItems, hasPrevPage, hasNextPage, isOutOfRange } =
    pagination;

  if (totalItems === 0 && currentPage === 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-hairline pt-6 sm:flex-row sm:items-center"
    >
      <div className="font-mono text-xs text-muted">
        {totalPages > 0 ? (
          <>
            Page <span className="font-medium text-ink">{currentPage}</span> of{" "}
            <span className="font-medium text-ink">{totalPages}</span> ·{" "}
            <span>
              {totalItems} {itemLabel}
            </span>
          </>
        ) : (
          <span>Page {currentPage} · 0 {itemLabel}</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {isOutOfRange && (
          <button
            type="button"
            onClick={() => onPageChange(1)}
            className="min-h-[44px] border border-accent bg-surface px-4 py-2 text-sm font-medium text-accent hover:bg-accent hover:text-white"
          >
            Return to Page 1
          </button>
        )}
        <button
          type="button"
          disabled={!hasPrevPage}
          aria-disabled={!hasPrevPage}
          onClick={() => hasPrevPage && onPageChange(currentPage - 1)}
          className="min-h-[44px] border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
        >
          ← Previous
        </button>
        <button
          type="button"
          disabled={!hasNextPage}
          aria-disabled={!hasNextPage}
          onClick={() => hasNextPage && onPageChange(currentPage + 1)}
          className="min-h-[44px] border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next →
        </button>
      </div>
    </nav>
  );
}

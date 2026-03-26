import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
}

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
}: PaginationProps) {
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);
  const progressPercent = totalPages > 0 ? (currentPage / totalPages) * 100 : 0;

  const getPageNumbers = (): (number | '...')[] => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 4) pages.push('...');
      const start = Math.max(2, currentPage - 2);
      const end = Math.min(totalPages - 1, currentPage + 2);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 3) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  if (totalItems === 0) return null;

  return (
    <div className="px-6 py-4 bg-surface/30 backdrop-blur-sm border-t border-border flex flex-col md:flex-row items-center justify-between gap-4 relative">
      {/* Subtle Progress Track at the bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-border overflow-hidden">
        <div 
          className="h-full bg-primary-500/50 transition-all duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Info Section - Pill Style */}
      <div className="flex items-center gap-2">
        <div className="h-9 px-4 rounded-full bg-card border border-border shadow-sm flex items-center gap-2.5">
          <span className="text-[11px] font-medium text-muted uppercase tracking-wider">Results</span>
          <div className="flex items-center gap-1">
            <span className="text-sm font-bold text-heading">{startItem}</span>
            <span className="text-xs text-muted">—</span>
            <span className="text-sm font-bold text-heading">{endItem}</span>
          </div>
          <span className="w-1 h-1 rounded-full bg-border" />
          <span className="text-sm font-medium text-subtle">of {totalItems}</span>
        </div>

        {onPageSizeChange && (
          <div className="h-9 px-3 rounded-full bg-card border border-border shadow-sm flex items-center gap-2">
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="bg-transparent text-xs font-bold text-heading focus:outline-none cursor-pointer pr-1"
            >
              {pageSizeOptions.map((s) => (
                <option key={s} value={s}>{s} / page</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Navigation Section - Centered Unique Pill */}
      {totalPages > 1 && (
        <div className="flex items-center p-1 bg-card border border-border rounded-full shadow-sm">
          {/* Prev Buttons */}
          <div className="flex items-center mr-1">
            <button
              onClick={() => onPageChange(1)}
              disabled={currentPage === 1}
              className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-primary-600 hover:bg-primary-500/5 disabled:opacity-20 disabled:cursor-not-allowed transition-all cursor-pointer"
              title="First Page"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-primary-600 hover:bg-primary-500/5 disabled:opacity-20 disabled:cursor-not-allowed transition-all cursor-pointer"
              title="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Page Numbers */}
          <div className="flex items-center px-1 border-x border-border/50 gap-1">
            {getPageNumbers().map((page, i) =>
              page === '...' ? (
                <div key={`dots-${i}`} className="w-8 flex items-center justify-center">
                  <span className="text-muted tracking-widest text-[10px]">•••</span>
                </div>
              ) : (
                <button
                  key={page}
                  onClick={() => onPageChange(page)}
                  className={`relative w-8 h-8 rounded-full text-xs font-bold transition-all duration-300 cursor-pointer overflow-hidden group ${
                    page === currentPage
                      ? 'text-white bg-primary-600 shadow-lg shadow-primary-600/30'
                      : 'text-subtle hover:text-primary-600 hover:bg-primary-500/10'
                  }`}
                >
                  <span className="relative z-10">{page}</span>
                  {page === currentPage && (
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary-700/50 to-transparent" />
                  )}
                </button>
              )
            )}
          </div>

          {/* Next Buttons */}
          <div className="flex items-center ml-1">
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-primary-600 hover:bg-primary-500/5 disabled:opacity-20 disabled:cursor-not-allowed transition-all cursor-pointer"
              title="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onPageChange(totalPages)}
              disabled={currentPage === totalPages}
              className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-primary-600 hover:bg-primary-500/5 disabled:opacity-20 disabled:cursor-not-allowed transition-all cursor-pointer"
              title="Last Page"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Page Jump (Optional unique touch) */}
      <div className="hidden lg:flex items-center gap-2 text-[11px] font-medium text-muted uppercase tracking-wider">
        <span>Page</span>
        <span className="text-sm font-bold text-heading">{currentPage}</span>
        <span>of</span>
        <span className="text-sm font-bold text-heading">{totalPages}</span>
      </div>
    </div>
  );
}

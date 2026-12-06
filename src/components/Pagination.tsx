import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PaginationMeta } from '../types';

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  limitOptions?: number[];
  dark?: boolean;
}

export const Pagination: React.FC<PaginationProps> = ({
  pagination,
  onPageChange,
  onLimitChange,
  limitOptions = [12, 24, 36],
  dark = false,
}) => {
  const { lang, t } = useApp();
  const { page, limit, total, totalPages } = pagination;

  if (total === 0) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);

  const buildPages = (): Array<number | 'ellipsis'> => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const items: Array<number | 'ellipsis'> = [1];
    const windowStart = Math.max(2, page - 1);
    const windowEnd = Math.min(totalPages - 1, page + 1);
    if (windowStart > 2) items.push('ellipsis');
    for (let p = windowStart; p <= windowEnd; p += 1) items.push(p);
    if (windowEnd < totalPages - 1) items.push('ellipsis');
    items.push(totalPages);
    return items;
  };

  const handleSelectPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    onPageChange(nextPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const PrevIcon = lang === 'ar' ? ChevronRight : ChevronLeft;
  const NextIcon = lang === 'ar' ? ChevronLeft : ChevronRight;

  return (
    <div
      className={`mt-10 pt-6 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        dark ? 'border-zinc-800 text-zinc-400' : 'border-zinc-200 text-zinc-600'
      }`}
    >
      <div className="flex items-center gap-4 text-xs tabular-nums">
        <span>
          {t.pagination.showing} <strong className={dark ? 'text-white' : 'text-[#111113]'}>{start}–{end}</strong>{' '}
          {t.pagination.of} <strong className={dark ? 'text-white' : 'text-[#111113]'}>{total}</strong>
        </span>

        {onLimitChange && (
          <label className="inline-flex items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider">{t.pagination.perPage}</span>
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className={`px-2 py-1 text-xs border focus:outline-none ${
                dark
                  ? 'bg-zinc-900 border-zinc-700 text-white'
                  : 'bg-white border-zinc-300 text-[#111113]'
              }`}
            >
              {limitOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => handleSelectPage(page - 1)}
            className={`px-3 py-2 text-xs font-semibold uppercase tracking-wider border inline-flex items-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              dark
                ? 'border-zinc-700 text-zinc-200 hover:border-white'
                : 'border-zinc-300 text-[#111113] hover:border-[#111113]'
            }`}
          >
            <PrevIcon className="w-3.5 h-3.5" />
            <span>{t.pagination.previous}</span>
          </button>

          {buildPages().map((item, idx) =>
            item === 'ellipsis' ? (
              <span key={`e-${idx}`} className="px-2 text-xs text-zinc-400">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => handleSelectPage(item)}
                aria-current={item === page ? 'page' : undefined}
                className={`min-w-[36px] h-[34px] px-2 text-xs font-semibold tabular-nums border transition-colors ${
                  item === page
                    ? dark
                      ? 'bg-white text-[#111113] border-white'
                      : 'bg-[#111113] text-white border-[#111113]'
                    : dark
                    ? 'border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white'
                    : 'border-zinc-200 text-zinc-700 hover:border-zinc-400'
                }`}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => handleSelectPage(page + 1)}
            className={`px-3 py-2 text-xs font-semibold uppercase tracking-wider border inline-flex items-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              dark
                ? 'border-zinc-700 text-zinc-200 hover:border-white'
                : 'border-zinc-300 text-[#111113] hover:border-[#111113]'
            }`}
          >
            <span>{t.pagination.next}</span>
            <NextIcon className="w-3.5 h-3.5" />
          </button>
        </nav>
      )}
    </div>
  );
};

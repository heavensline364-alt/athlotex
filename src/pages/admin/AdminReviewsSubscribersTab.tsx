import React, { useCallback, useEffect, useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { Pagination } from '../../components/Pagination';
import { apiRequest } from '../../lib/api';
import type { AdminReview, NewsletterSubscriber, PaginationMeta } from '../../types';

export const AdminReviewsSubscribersTab: React.FC<{
  showToast: (msg: string, type?: 'info' | 'error') => void;
}> = ({ showToast }) => {
  const [section, setSection] = useState<'reviews' | 'subscribers'>('reviews');

  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [revPagination, setRevPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [revPage, setRevPage] = useState(1);
  const [revSearch, setRevSearch] = useState('');

  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [subPagination, setSubPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [subPage, setSubPage] = useState(1);
  const [subSearch, setSubSearch] = useState('');

  const loadReviews = useCallback(async () => {
    try {
      const params = new URLSearchParams({ page: String(revPage), limit: '12' });
      if (revSearch.trim()) params.set('search', revSearch.trim());
      const res = await apiRequest<{ reviews: AdminReview[]; pagination: PaginationMeta }>(
        `/api/admin/reviews?${params.toString()}`
      );
      setReviews(res.reviews);
      if (res.pagination) setRevPagination(res.pagination);
    } catch {
      // ignore
    }
  }, [revPage, revSearch]);

  const loadSubscribers = useCallback(async () => {
    try {
      const params = new URLSearchParams({ page: String(subPage), limit: '15' });
      if (subSearch.trim()) params.set('search', subSearch.trim());
      const res = await apiRequest<{
        subscribers: NewsletterSubscriber[];
        pagination: PaginationMeta;
      }>(`/api/admin/subscribers?${params.toString()}`);
      setSubscribers(res.subscribers);
      if (res.pagination) setSubPagination(res.pagination);
    } catch {
      // ignore
    }
  }, [subPage, subSearch]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    loadSubscribers();
  }, [loadSubscribers]);

  const deleteReview = async (id: number) => {
    try {
      await apiRequest(`/api/admin/reviews/${id}`, { method: 'DELETE' });
      showToast('Review deleted.');
      await loadReviews();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete review', 'error');
    }
  };

  return (
    <div className="space-y-6 text-xs">
      <div className="flex items-center gap-2 border-b border-zinc-200 pb-3">
        <button
          type="button"
          onClick={() => setSection('reviews')}
          className={`px-4 py-2 font-bold uppercase tracking-wider border ${
            section === 'reviews'
              ? 'bg-[#111113] text-white border-[#111113]'
              : 'bg-white text-zinc-700 border-zinc-300'
          }`}
        >
          Customer Reviews ({revPagination.total})
        </button>
        <button
          type="button"
          onClick={() => setSection('subscribers')}
          className={`px-4 py-2 font-bold uppercase tracking-wider border ${
            section === 'subscribers'
              ? 'bg-[#111113] text-white border-[#111113]'
              : 'bg-white text-zinc-700 border-zinc-300'
          }`}
        >
          Newsletter Subscribers ({subPagination.total})
        </button>
      </div>

      {section === 'reviews' && (
        <div className="space-y-4">
          <input
            type="search"
            placeholder="Search reviews by author, product, SKU..."
            value={revSearch}
            onChange={(e) => {
              setRevSearch(e.target.value);
              setRevPage(1);
            }}
            className="px-3.5 py-2 bg-white border border-zinc-300 w-72"
          />

          <div className="bg-white border border-zinc-200 overflow-x-auto">
            <table className="w-full text-start tabular-nums">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase">
                <tr>
                  <th className="p-3.5 text-start">Product</th>
                  <th className="p-3.5 text-start">Author</th>
                  <th className="p-3.5 text-start">Rating</th>
                  <th className="p-3.5 text-start">Comment</th>
                  <th className="p-3.5 text-start">Date</th>
                  <th className="p-3.5 text-end">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {reviews.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-10 text-center text-zinc-500">
                      No product reviews found.
                    </td>
                  </tr>
                ) : (
                  reviews.map((r) => (
                    <tr key={r.id}>
                      <td className="p-3.5">
                        <p className="font-semibold text-[#111113]">
                          {r.product_name_en || `#${r.product_id}`}
                        </p>
                        <p className="font-mono text-zinc-400">{r.product_sku || ''}</p>
                      </td>
                      <td className="p-3.5 font-semibold">{r.author_name}</td>
                      <td className="p-3.5">
                        <span className="inline-flex items-center gap-1 font-bold">
                          <Star className="w-3.5 h-3.5 fill-[#111113] text-[#111113]" />
                          {r.rating}/5
                        </span>
                      </td>
                      <td className="p-3.5 max-w-md">
                        {r.title && <p className="font-semibold">{r.title}</p>}
                        <p className="text-zinc-600">{r.comment}</p>
                      </td>
                      <td className="p-3.5 text-zinc-500">{r.created_at.slice(0, 10)}</td>
                      <td className="p-3.5 text-end">
                        <button
                          type="button"
                          onClick={() => deleteReview(r.id)}
                          className="p-1.5 border border-zinc-200 hover:border-[#9B1C31] hover:text-[#9B1C31]"
                          title="Delete Review"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination pagination={revPagination} onPageChange={(p) => setRevPage(p)} />
        </div>
      )}

      {section === 'subscribers' && (
        <div className="space-y-4">
          <input
            type="search"
            placeholder="Search subscriber email..."
            value={subSearch}
            onChange={(e) => {
              setSubSearch(e.target.value);
              setSubPage(1);
            }}
            className="px-3.5 py-2 bg-white border border-zinc-300 w-72"
          />

          <div className="bg-white border border-zinc-200 overflow-x-auto">
            <table className="w-full text-start tabular-nums">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase">
                <tr>
                  <th className="p-3.5 text-start">Email Address</th>
                  <th className="p-3.5 text-start">Language</th>
                  <th className="p-3.5 text-start">Subscribed On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {subscribers.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="p-10 text-center text-zinc-500">
                      No newsletter subscribers yet.
                    </td>
                  </tr>
                ) : (
                  subscribers.map((s) => (
                    <tr key={s.id}>
                      <td className="p-3.5 font-mono font-semibold text-[#111113]">{s.email}</td>
                      <td className="p-3.5 uppercase">{s.language}</td>
                      <td className="p-3.5 text-zinc-500">{s.created_at}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination pagination={subPagination} onPageChange={(p) => setSubPage(p)} />
        </div>
      )}
    </div>
  );
};

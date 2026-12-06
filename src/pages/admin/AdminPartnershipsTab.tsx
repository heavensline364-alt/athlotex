import React, { useCallback, useEffect, useState } from 'react';
import { Download, Eye, Trash2, X } from 'lucide-react';
import { Pagination } from '../../components/Pagination';
import { apiRequest } from '../../lib/api';
import type { GymPartnership, PaginationMeta } from '../../types';

interface AdminPartnershipsTabProps {
  showToast: (msg: string, type?: 'info' | 'error') => void;
}

export const AdminPartnershipsTab: React.FC<AdminPartnershipsTabProps> = ({ showToast }) => {
  const [partnerships, setPartnerships] = useState<GymPartnership[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<GymPartnership | null>(null);
  const [notesDraft, setNotesDraft] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '12',
      });
      if (search.trim()) params.set('search', search.trim());
      if (typeFilter !== 'All') params.set('type', typeFilter);
      if (statusFilter !== 'All') params.set('status', statusFilter);

      const res = await apiRequest<{
        partnerships: GymPartnership[];
        pagination: PaginationMeta;
      }>(`/api/admin/partnerships?${params.toString()}`);
      setPartnerships(res.partnerships);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to fetch gym partnerships', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter, statusFilter, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusUpdate = async (
    id: number,
    status: GymPartnership['status'],
    internalNotes?: string
  ) => {
    try {
      const res = await apiRequest<{ partnership: GymPartnership }>(
        `/api/admin/partnerships/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify({ status, internalNotes }),
        }
      );
      showToast(`Partnership marked as ${status}.`);
      if (selected && selected.id === id) {
        setSelected(res.partnership);
      }
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiRequest(`/api/admin/partnerships/${id}`, { method: 'DELETE' });
      showToast('Partnership submission deleted.');
      if (selected?.id === id) setSelected(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const partnershipTypes = [
    'All',
    'Gym Partnership',
    'Fitness Community Collaboration',
    'Trainer & Athlete Partnership',
    'Retail & Distribution Partnership',
  ];

  const statuses: Array<'All' | GymPartnership['status']> = [
    'All',
    'Pending',
    'Contacted',
    'Approved',
    'Rejected',
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search gym name, contact, email, location..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="px-3.5 py-2 text-xs bg-white border border-zinc-300 w-72"
          />
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs bg-white border border-zinc-300"
          >
            {partnershipTypes.map((pt) => (
              <option key={pt} value={pt}>
                {pt === 'All' ? 'All Partnership Types' : pt}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs bg-white border border-zinc-300"
          >
            {statuses.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All Statuses' : st}
              </option>
            ))}
          </select>
        </div>

        <a
          href="/api/admin/partnerships/export"
          className="px-4 py-2 bg-white border border-zinc-300 text-xs font-semibold inline-flex items-center gap-2 hover:border-[#111113]"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Partnerships CSV</span>
        </a>
      </div>

      <div className="bg-white border border-zinc-200 overflow-x-auto">
        <table className="w-full text-xs text-start tabular-nums">
          <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase">
            <tr>
              <th className="p-3.5 text-start">Gym / Organization</th>
              <th className="p-3.5 text-start">Contact Person</th>
              <th className="p-3.5 text-start">Location</th>
              <th className="p-3.5 text-start">Type</th>
              <th className="p-3.5 text-start">Status</th>
              <th className="p-3.5 text-start">Submitted</th>
              <th className="p-3.5 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-zinc-400">
                  Loading partnership applications...
                </td>
              </tr>
            ) : partnerships.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-10 text-center text-zinc-500">
                  No gym partnership applications found.
                </td>
              </tr>
            ) : (
              partnerships.map((p) => (
                <tr key={p.id} className="hover:bg-zinc-50">
                  <td className="p-3.5">
                    <p className="font-bold text-[#111113]">{p.gym_name}</p>
                    <p className="text-zinc-500">{p.estimated_members || 'Members N/A'}</p>
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold">{p.contact_person}</p>
                    <p className="text-zinc-500">{p.business_email}</p>
                  </td>
                  <td className="p-3.5 text-zinc-600">{p.gym_location}</td>
                  <td className="p-3.5 text-zinc-700">{p.partnership_type}</td>
                  <td className="p-3.5">
                    <select
                      value={p.status}
                      onChange={(e) =>
                        handleStatusUpdate(p.id, e.target.value as GymPartnership['status'])
                      }
                      className="px-2 py-1 border border-zinc-300 bg-white text-xs font-semibold"
                    >
                      {(['Pending', 'Contacted', 'Approved', 'Rejected'] as const).map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3.5 text-zinc-500">{p.created_at.slice(0, 10)}</td>
                  <td className="p-3.5 text-end">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(p);
                          setNotesDraft(p.internal_notes || '');
                        }}
                        className="p-1.5 border border-zinc-200 hover:border-[#111113]"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 border border-zinc-200 hover:border-[#9B1C31] hover:text-[#9B1C31]"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination pagination={pagination} onPageChange={(next) => setPage(next)} />

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border border-zinc-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 text-xs">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
              <div>
                <p className="font-mono text-zinc-500 uppercase">{selected.partnership_type}</p>
                <h3 className="text-lg font-bold text-[#111113] mt-0.5">{selected.gym_name}</h3>
              </div>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="font-bold uppercase text-zinc-500">Contact Details</p>
                <p>
                  <strong>Name:</strong> {selected.contact_person}
                </p>
                <p>
                  <strong>Email:</strong> {selected.business_email}
                </p>
                <p>
                  <strong>Phone:</strong> {selected.phone}
                </p>
                <p>
                  <strong>WhatsApp:</strong> {selected.whatsapp}
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-bold uppercase text-zinc-500">Facility & Social</p>
                <p>
                  <strong>Location:</strong> {selected.gym_location}
                </p>
                <p>
                  <strong>Members:</strong> {selected.estimated_members || '-'}
                </p>
                <p>
                  <strong>Instagram:</strong> {selected.instagram_url || '-'}
                </p>
                <p>
                  <strong>Facebook:</strong> {selected.facebook_url || '-'}
                </p>
              </div>
            </div>

            <div className="p-4 bg-[#FAFAFA] border border-zinc-200 space-y-1">
              <p className="font-bold uppercase text-zinc-500">Application Message</p>
              <p className="text-zinc-700 leading-relaxed whitespace-pre-wrap">{selected.message}</p>
            </div>

            <div className="space-y-2 pt-2 border-t border-zinc-200">
              <label className="block font-bold uppercase text-zinc-600">
                Internal Admin Notes
              </label>
              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Add follow-up notes, wholesale quotes, or meeting dates..."
                className="w-full px-3 py-2 border border-zinc-300"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap gap-2">
                  {(['Contacted', 'Approved', 'Rejected'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusUpdate(selected.id, st, notesDraft)}
                      className={`px-3.5 py-2 font-bold uppercase tracking-wider border ${
                        selected.status === st
                          ? 'bg-[#111113] text-white border-[#111113]'
                          : 'bg-white text-zinc-700 border-zinc-300 hover:border-[#111113]'
                      }`}
                    >
                      Mark {st}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => handleStatusUpdate(selected.id, selected.status, notesDraft)}
                  className="px-5 py-2 bg-[#111113] text-white font-bold uppercase tracking-wider"
                >
                  Save Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

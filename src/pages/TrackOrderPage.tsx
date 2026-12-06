import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { apiRequest, formatQar } from '../lib/api';
import type { Order, OrderSnapshotItem } from '../types';

export const TrackOrderPage: React.FC = () => {
  const { lang, t } = useApp();
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const steps = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest<{ order: Order }>(
        `/api/orders/track?orderNumber=${encodeURIComponent(
          orderNumber.trim()
        )}&email=${encodeURIComponent(email.trim())}`
      );
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Order not found.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <div className="bg-white border border-zinc-200 p-8">
        <h1 className="text-2xl font-extrabold text-[#111113]">{t.order.trackTitle}</h1>
        <p className="text-sm text-zinc-600 mt-1">{t.order.trackSubtitle}</p>

        <form onSubmit={handleTrack} className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="ATX-2026-XXXXXX"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="px-3.5 py-2.5 text-sm border border-zinc-300 font-mono uppercase focus:outline-none focus:border-[#111113]"
          />
          <input
            type="email"
            required
            placeholder={t.checkout.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-3.5 py-2.5 text-sm border border-zinc-300 focus:outline-none focus:border-[#111113]"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-[#111113] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#9B1C31]"
          >
            {t.order.trackButton}
          </button>
        </form>

        {error && <p className="mt-4 text-sm text-[#9B1C31] font-medium">{error}</p>}

        {order && (
          <div className="mt-8 pt-8 border-t border-zinc-200 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-mono text-zinc-500">{order.order_number}</p>
                <p className="text-lg font-bold text-[#111113]">{order.order_status}</p>
              </div>
              <div className="text-end tabular-nums">
                <p className="text-xs text-zinc-500">{order.payment_method.toUpperCase()}</p>
                <p className="text-lg font-bold text-[#111113]">
                  {formatQar(order.total_qar, lang)}
                </p>
              </div>
            </div>

            {order.order_status !== 'Cancelled' && order.order_status !== 'Refunded' && (
              <div className="grid grid-cols-5 gap-2 text-center text-[11px]">
                {steps.map((s, idx) => {
                  const activeIdx = steps.indexOf(order.order_status);
                  const reached = idx <= activeIdx;
                  return (
                    <div key={s} className="space-y-1.5">
                      <div
                        className={`h-1.5 ${reached ? 'bg-[#111113]' : 'bg-zinc-200'}`}
                      />
                      <span className={reached ? 'font-bold text-[#111113]' : 'text-zinc-400'}>
                        {s}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="divide-y divide-zinc-200 border border-zinc-200">
              {(JSON.parse(order.items_snapshot_json || '[]') as OrderSnapshotItem[]).map(
                (item, idx) => (
                  <div key={idx} className="p-3.5 flex justify-between text-sm">
                    <span>
                      {lang === 'ar' ? item.nameAr : item.nameEn} × {item.quantity}
                    </span>
                    <span className="font-bold tabular-nums">
                      {formatQar(item.priceQar * item.quantity, lang)}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

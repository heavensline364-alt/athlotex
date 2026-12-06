import React from 'react';
import { AlertCircle, CheckCircle2, MessageCircle } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatQar } from '../lib/api';
import type { Order, OrderSnapshotItem } from '../types';

export const OrderConfirmationPage: React.FC = () => {
  const { lang, t, settings } = useApp();
  const location = useLocation();
  const state = location.state as {
    order?: Order;
    gatewayConfigured?: boolean;
    requiredGatewayCredentials?: string[];
  } | null;

  const order = state?.order;

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#111113]">{t.order.trackTitle}</h1>
        <p className="text-sm text-zinc-600 mt-2">{t.order.trackSubtitle}</p>
        <Link
          to="/track-order"
          className="mt-6 inline-block px-6 py-3 bg-[#111113] text-white text-xs font-bold uppercase tracking-widest"
        >
          {t.order.trackButton}
        </Link>
      </div>
    );
  }

  const items = JSON.parse(order.items_snapshot_json || '[]') as OrderSnapshotItem[];
  const awaitingGateway = order.payment_status === 'awaiting_gateway';
  const waLink = settings?.whatsappLink || 'https://wa.me/97455491690';
  const waMsg = `Hello ATHLOTEX, inquiring regarding Order ${order.order_number} (${formatQar(
    order.total_qar,
    'en'
  )}).`;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <div className="bg-white border border-zinc-200 p-8 sm:p-10 space-y-8">
        <div className="flex items-start gap-4 border-b border-zinc-200 pb-6">
          {awaitingGateway ? (
            <AlertCircle className="w-8 h-8 text-amber-600 shrink-0" />
          ) : (
            <CheckCircle2 className="w-8 h-8 text-emerald-700 shrink-0" />
          )}
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              {t.order.orderNumber}: {order.order_number}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111113] mt-1">
              {t.order.confirmedTitle}
            </h1>
            <p className="text-sm text-zinc-600 mt-2">
              {t.order.orderStatus}: <strong>{order.order_status}</strong> ·{' '}
              {t.order.paymentStatus}: <strong>{order.payment_status}</strong>
            </p>
          </div>
        </div>

        {awaitingGateway && (
          <div className="p-5 bg-amber-50 border border-amber-200 text-sm text-amber-900 space-y-2">
            <p className="font-bold">{t.order.awaitingGatewayTitle}</p>
            <p>{t.order.awaitingGatewayDesc}</p>
            {state?.requiredGatewayCredentials && state.requiredGatewayCredentials.length > 0 && (
              <p className="text-xs font-mono text-amber-800 pt-1">
                Required Server Env: {state.requiredGatewayCredentials.join(', ')}
              </p>
            )}
          </div>
        )}

        <div className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#111113]">
            {t.checkout.reviewOrder}
          </h2>
          <div className="divide-y divide-zinc-200 border border-zinc-200">
            {items.map((item, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-[#111113]">
                    {lang === 'ar' ? item.nameAr : item.nameEn}
                  </p>
                  <p className="text-xs text-zinc-500">
                    Qty {item.quantity}{' '}
                    {[item.selectedSize, item.selectedColor, item.selectedFlavor]
                      .filter(Boolean)
                      .map((v) => `· ${v}`)
                      .join(' ')}
                  </p>
                </div>
                <span className="font-bold tabular-nums">
                  {formatQar(item.priceQar * item.quantity, lang)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm border-t border-zinc-200 pt-6">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
              {t.checkout.shippingDetails}
            </h3>
            <p className="font-semibold text-[#111113]">{order.customer_name}</p>
            <p className="text-zinc-600">
              {order.street_address}, Bldg {order.building_number}
              {order.apartment_number ? `, Apt ${order.apartment_number}` : ''}
            </p>
            <p className="text-zinc-600">
              {order.area}, {order.city}, {order.country}
            </p>
            <p className="text-zinc-600 mt-1" dir="ltr">
              {order.phone}
            </p>
          </div>

          <div className="space-y-1.5 tabular-nums">
            <div className="flex justify-between">
              <span className="text-zinc-600">{t.cart.subtotal}</span>
              <span>{formatQar(order.subtotal_qar, lang)}</span>
            </div>
            {order.discount_qar > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>{t.cart.discount}</span>
                <span>-{formatQar(order.discount_qar, lang)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-zinc-600">{t.cart.shipping}</span>
              <span>{formatQar(order.shipping_qar, lang)}</span>
            </div>
            <div className="flex justify-between font-bold text-base pt-2 border-t border-zinc-200">
              <span>{t.cart.total}</span>
              <span>{formatQar(order.total_qar, lang)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-4 border-t border-zinc-200">
          <a
            href={`${waLink}?text=${encodeURIComponent(waMsg)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-[#1E7F43] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Order Support</span>
          </a>
          <Link
            to="/shop"
            className="px-6 py-3 border border-zinc-300 text-xs font-bold uppercase tracking-wider text-[#111113]"
          >
            {t.cart.continueShopping}
          </Link>
        </div>
      </div>
    </div>
  );
};

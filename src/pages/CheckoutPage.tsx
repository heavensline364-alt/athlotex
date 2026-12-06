import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { apiRequest, formatQar } from '../lib/api';
import type { Order } from '../types';

export const CheckoutPage: React.FC = () => {
  const { lang, t, cart, cartSubtotalQar, settings, customer, clearCart, showToast } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const initialCoupon =
    (location.state as { couponCode?: string } | null)?.couponCode || '';

  const [form, setForm] = useState({
    customerName: customer?.fullName || '',
    email: customer?.email || '',
    phone: customer?.phone || '+974 ',
    whatsapp: customer?.whatsapp || '+974 ',
    country: 'Qatar',
    city: 'Doha',
    area: '',
    streetAddress: '',
    buildingNumber: '',
    apartmentNumber: '',
    deliveryInstructions: '',
  });

  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [discountQar, setDiscountQar] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'apple_pay' | 'visa' | 'mastercard'>(
    'cod'
  );
  const [submitting, setSubmitting] = useState(false);

  const threshold = settings?.freeShippingThresholdQar ?? 350;
  const baseShipping = settings?.shippingFeeQar ?? 25;
  const shippingQar = cartSubtotalQar - discountQar >= threshold ? 0 : baseShipping;
  const totalQar = Math.max(0, cartSubtotalQar - discountQar + shippingQar);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await apiRequest<{ code: string; discountQar: number }>(
        '/api/coupons/validate',
        {
          method: 'POST',
          body: JSON.stringify({ code: couponCode.trim(), subtotalQar: cartSubtotalQar }),
        }
      );
      setDiscountQar(res.discountQar);
      setCouponCode(res.code);
      showToast(`${res.code} (-${formatQar(res.discountQar, lang)})`);
    } catch (err) {
      setDiscountQar(0);
      showToast(err instanceof Error ? err.message : 'Invalid coupon', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const res = await apiRequest<{
        order: Order;
        gatewayConfigured: boolean;
        requiredGatewayCredentials: string[];
      }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          couponCode,
          paymentMethod,
          items: cart.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            selectedSize: i.selectedSize,
            selectedColor: i.selectedColor,
            selectedFlavor: i.selectedFlavor,
          })),
        }),
      });
      clearCart();
      navigate('/order-confirmation', { state: res });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to place order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#111113]">{t.cart.emptyTitle}</h1>
        <Link
          to="/shop"
          className="mt-6 inline-block px-7 py-3.5 bg-[#111113] text-white text-xs font-bold uppercase tracking-widest"
        >
          {t.cart.continueShopping}
        </Link>
      </div>
    );
  }

  const pmConfig = settings?.paymentMethods || {
    apple_pay: true,
    visa: true,
    mastercard: true,
    cod: true,
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-zinc-200">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#111113]">
          {t.checkout.title}
        </h1>
        <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-wider">
          <Link to="/cart" className="text-zinc-500 hover:text-[#111113]">
            01 · {t.checkout.stepCart}
          </Link>
          <span className="text-zinc-300">/</span>
          <span className="text-[#111113] font-bold border-b border-[#111113] pb-0.5">
            02 · {t.checkout.stepDelivery}
          </span>
          <span className="text-zinc-300">/</span>
          <span className="text-zinc-400">03 · {t.checkout.stepConfirm}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          {/* Qatar Shipping Details */}
          <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-5">
            <h2 className="text-base font-bold uppercase tracking-wider text-[#111113] border-b border-zinc-200 pb-3">
              {t.checkout.shippingDetails}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t.checkout.fullName} *
                </label>
                <input
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t.checkout.email} *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t.checkout.phone} *
                </label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t.checkout.whatsapp} *
                </label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={form.whatsapp}
                  onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t.checkout.country} *
                </label>
                <input
                  type="text"
                  required
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 bg-zinc-50 focus:border-[#111113] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t.checkout.city} *
                </label>
                <select
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 bg-white focus:border-[#111113] focus:outline-none"
                >
                  {['Doha', 'Lusail', 'Al Wakrah', 'Al Rayyan', 'Al Khor', 'Umm Salal', 'Dukhan'].map(
                    (c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t.checkout.area} *
                </label>
                <input
                  type="text"
                  required
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                  placeholder="West Bay / The Pearl"
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t.checkout.streetAddress} *
                </label>
                <input
                  type="text"
                  required
                  value={form.streetAddress}
                  onChange={(e) => setForm({ ...form, streetAddress: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t.checkout.buildingNumber} *
                </label>
                <input
                  type="text"
                  required
                  value={form.buildingNumber}
                  onChange={(e) => setForm({ ...form, buildingNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t.checkout.apartmentNumber}
                </label>
                <input
                  type="text"
                  value={form.apartmentNumber}
                  onChange={(e) => setForm({ ...form, apartmentNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  {t.checkout.deliveryInstructions}
                </label>
                <input
                  type="text"
                  value={form.deliveryInstructions}
                  onChange={(e) => setForm({ ...form, deliveryInstructions: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <h2 className="text-base font-bold uppercase tracking-wider text-[#111113]">
                {t.checkout.paymentMethod}
              </h2>
              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>QAR Verified Checkout</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pmConfig.apple_pay && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('apple_pay')}
                  className={`p-4 border text-start flex items-center justify-between transition-colors ${
                    paymentMethod === 'apple_pay'
                      ? 'border-[#111113] bg-zinc-50 ring-1 ring-[#111113]'
                      : 'border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <span className="text-sm font-bold text-[#111113]">{t.checkout.applePay}</span>
                  <span className="px-2.5 py-1 bg-[#111113] text-white text-[11px] font-bold tracking-tight">
                     Pay
                  </span>
                </button>
              )}

              {pmConfig.visa && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('visa')}
                  className={`p-4 border text-start flex items-center justify-between transition-colors ${
                    paymentMethod === 'visa'
                      ? 'border-[#111113] bg-zinc-50 ring-1 ring-[#111113]'
                      : 'border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <span className="text-sm font-bold text-[#111113]">{t.checkout.visa}</span>
                  <span className="font-mono text-xs font-extrabold italic text-[#1A1F71] tracking-wider">
                    VISA
                  </span>
                </button>
              )}

              {pmConfig.mastercard && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('mastercard')}
                  className={`p-4 border text-start flex items-center justify-between transition-colors ${
                    paymentMethod === 'mastercard'
                      ? 'border-[#111113] bg-zinc-50 ring-1 ring-[#111113]'
                      : 'border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <span className="text-sm font-bold text-[#111113]">{t.checkout.mastercard}</span>
                  <span className="inline-flex items-center" aria-hidden="true">
                    <span className="w-4 h-4 rounded-full bg-[#EB001B] inline-block" />
                    <span className="w-4 h-4 rounded-full bg-[#F79E1B] -ms-1.5 inline-block opacity-90" />
                  </span>
                </button>
              )}

              {pmConfig.cod && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 border text-start flex items-center justify-between transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-[#111113] bg-zinc-50 ring-1 ring-[#111113]'
                      : 'border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <span className="text-sm font-bold text-[#111113]">{t.checkout.cod}</span>
                  <span className="text-[11px] font-mono font-bold text-zinc-700 border border-zinc-300 px-2 py-0.5">
                    QAR COD
                  </span>
                </button>
              )}
            </div>

            <p className="text-xs text-zinc-500 pt-1">
              {paymentMethod === 'cod' ? t.checkout.codNote : t.checkout.gatewayNote}
            </p>
          </div>
        </div>

        {/* Order Review Summary Right */}
        <div className="lg:col-span-5 bg-white border border-zinc-200 p-6 sm:p-8 space-y-5 lg:sticky lg:top-24">
          <h2 className="text-base font-bold uppercase tracking-wider text-[#111113] border-b border-zinc-200 pb-3">
            {t.checkout.reviewOrder}
          </h2>

          <div className="divide-y divide-zinc-100 max-h-72 overflow-y-auto">
            {cart.map((item) => (
              <div key={item.key} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold text-[#111113] truncate">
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
                <span className="font-bold tabular-nums shrink-0">
                  {formatQar(item.priceQar * item.quantity, lang)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-2 border-t border-zinc-200">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder={t.cart.couponPlaceholder}
              className="flex-1 px-3 py-2 text-xs border border-zinc-300 uppercase"
            />
            <button
              type="button"
              onClick={applyCoupon}
              className="px-4 py-2 bg-zinc-900 text-white text-xs font-bold uppercase"
            >
              {t.cart.applyCoupon}
            </button>
          </div>

          <div className="space-y-2 text-sm border-t border-zinc-200 pt-4 tabular-nums">
            <div className="flex justify-between">
              <span className="text-zinc-600">{t.cart.subtotal}</span>
              <span>{formatQar(cartSubtotalQar, lang)}</span>
            </div>
            {discountQar > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>{t.cart.discount}</span>
                <span>-{formatQar(discountQar, lang)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-zinc-600">{t.cart.shipping}</span>
              <span>{shippingQar === 0 ? t.cart.freeShipping : formatQar(shippingQar, lang)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-zinc-200 text-lg font-extrabold text-[#111113]">
              <span>{t.cart.total}</span>
              <span>{formatQar(totalQar, lang)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-[#111113] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#9B1C31] transition-colors disabled:opacity-50"
          >
            {submitting ? t.checkout.processing : t.checkout.placeOrder}
          </button>
        </div>
      </form>
    </div>
  );
};

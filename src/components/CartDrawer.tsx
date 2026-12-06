import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatQar } from '../lib/api';
import { ProductMediaVisual } from './ProductMediaVisual';

export const CartDrawer: React.FC = () => {
  const {
    lang,
    t,
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    cartSubtotalQar,
    settings,
  } = useApp();

  const threshold = settings?.freeShippingThresholdQar ?? 350;
  const remaining = Math.max(0, threshold - cartSubtotalQar);
  const progressPct = Math.min(100, Math.round((cartSubtotalQar / threshold) * 100));

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-black/50"
          />

          <motion.aside
            initial={{ x: lang === 'ar' ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: lang === 'ar' ? '-100%' : '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
          >
            <div className="px-6 py-5 border-b border-zinc-200 flex items-center justify-between">
              <h2 className="text-base font-bold tracking-tight text-[#111113]">
                {t.cart.title} ({cart.reduce((s, i) => s + i.quantity, 0)})
              </h2>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close bag"
                className="p-2 text-zinc-500 hover:text-[#111113]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {cart.length > 0 && (
              <div className="px-6 py-3 bg-[#FAFAFA] border-b border-zinc-200">
                <p className="text-xs text-zinc-700 mb-2">
                  {remaining > 0
                    ? t.cart.freeShippingProgress.replace('{amount}', formatQar(remaining, lang))
                    : t.cart.freeShippingUnlocked}
                </p>
                <div className="w-full h-1 bg-zinc-200 overflow-hidden">
                  <div
                    className="h-full bg-[#111113] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-zinc-200">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <p className="text-base font-semibold text-[#111113]">{t.cart.emptyTitle}</p>
                  <p className="text-sm text-zinc-500 mt-2 max-w-xs">{t.cart.emptySubtitle}</p>
                  <Link
                    to="/shop"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-6 px-6 py-3 bg-[#111113] text-white text-xs font-semibold uppercase tracking-wider"
                  >
                    {t.cart.continueShopping}
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.key} className="py-4 flex gap-4">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={() => setIsCartOpen(false)}
                      className="w-20 h-24 bg-[#F4F4F5] shrink-0 overflow-hidden border border-zinc-200"
                    >
                      <ProductMediaVisual
                        product={{
                          type: item.type,
                          categorySlug: item.type === 'apparel' ? 't-shirts' : 'whey-protein',
                          nameEn: item.nameEn,
                          nameAr: item.nameAr,
                          sku: item.sku,
                          images: item.imageUrl ? [item.imageUrl] : [],
                          colors: item.availableColors,
                          weightLabel: '',
                        }}
                        showPendingNotice={false}
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${item.slug}`}
                            onClick={() => setIsCartOpen(false)}
                            className="text-sm font-semibold text-[#111113] line-clamp-1"
                          >
                            {lang === 'ar' ? item.nameAr : item.nameEn}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            aria-label={t.cart.remove}
                            className="text-zinc-400 hover:text-[#9B1C31] p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-zinc-500 mt-1">
                          {[item.selectedSize, item.selectedColor, item.selectedFlavor]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-zinc-200">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-[#111113] tabular-nums">
                          {formatQar(item.priceQar * item.quantity, lang)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-zinc-200 bg-[#FAFAFA] flex flex-col gap-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-600">{t.cart.subtotal}</span>
                  <span className="font-bold text-[#111113] tabular-nums">
                    {formatQar(cartSubtotalQar, lang)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <Link
                    to="/cart"
                    onClick={() => setIsCartOpen(false)}
                    className="py-3 px-4 border border-zinc-300 bg-white text-[#111113] text-xs font-semibold uppercase tracking-wider text-center hover:border-[#111113]"
                  >
                    {t.cart.viewBag}
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="py-3 px-4 bg-[#111113] text-white text-xs font-semibold uppercase tracking-wider text-center hover:bg-[#9B1C31] transition-colors"
                  >
                    {t.cart.checkout}
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Eye, Heart, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatQar } from '../lib/api';
import type { Product } from '../types';
import { ProductMediaVisual } from './ProductMediaVisual';

interface ProductCardProps {
  product: Product;
  dark?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, dark = false }) => {
  const { lang, t, addToCart, wishlistIds, toggleWishlist, openQuickView } = useApp();
  const [addedFeedback, setAddedFeedback] = useState(false);

  const isWished = wishlistIds.includes(product.id);
  const name = lang === 'ar' ? product.nameAr : product.nameEn;
  const hasSecondaryImage = Boolean(product.images?.[1]);

  const discountPct =
    product.originalPriceQar && product.originalPriceQar > product.priceQar
      ? Math.round(
          ((product.originalPriceQar - product.priceQar) / product.originalPriceQar) * 100
        )
      : 0;

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    addToCart(product, { quantity: 1, sourceRect: rect, openDrawer: false });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1100);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <Link
      to={`/product/${product.slug}`}
      className={`group block border transition-all duration-300 ${
        dark
          ? 'bg-[#141418] border-zinc-800 hover:border-zinc-500'
          : 'bg-white border-zinc-200/90 hover:border-[#111113]'
      }`}
    >
      <div
        className={`relative aspect-[4/5] w-full overflow-hidden ${
          dark ? 'bg-[#1B1B20]' : 'bg-[#F3F3F1]'
        }`}
      >
        <ProductMediaVisual
          product={product}
          imageIndex={0}
          className={`transition-all duration-500 ${
            hasSecondaryImage
              ? 'group-hover:opacity-0 group-hover:scale-105'
              : 'group-hover:scale-105'
          }`}
        />

        {hasSecondaryImage && (
          <img
            src={product.images[1]}
            alt=""
            referrerPolicy="no-referrer"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500"
          />
        )}

        {/* Sharp Editorial Marker */}
        {(discountPct > 0 || product.isNewArrival || product.isBestSeller || product.stock <= 0) && (
          <div className="absolute top-3 start-3 flex flex-col gap-1 pointer-events-none">
            {product.stock <= 0 ? (
              <span className="px-2 py-1 bg-[#111113] text-white text-[10px] font-mono font-semibold uppercase tracking-[0.14em]">
                {t.catalog.outOfStock}
              </span>
            ) : discountPct > 0 ? (
              <span className="px-2 py-1 bg-[#9B1C31] text-white text-[10px] font-mono font-semibold uppercase tracking-[0.14em] tabular-nums">
                -{discountPct}%
              </span>
            ) : product.isNewArrival ? (
              <span className="px-2 py-1 bg-[#111113] text-white text-[10px] font-mono font-semibold uppercase tracking-[0.14em]">
                {t.catalog.newTag}
              </span>
            ) : (
              <span className="px-2 py-1 bg-white/95 text-[#111113] border border-zinc-200 text-[10px] font-mono font-semibold uppercase tracking-[0.14em]">
                {t.catalog.bestSellerTag}
              </span>
            )}
          </div>
        )}

        {/* Top Corner Actions */}
        <div className="absolute top-3 end-3 flex flex-col gap-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={handleWishlist}
            aria-label={isWished ? t.product.inWishlist : t.product.addToWishlist}
            className="w-9 h-9 bg-white/95 border border-zinc-200 flex items-center justify-center text-zinc-700 hover:text-[#9B1C31] hover:border-[#111113] transition-colors"
          >
            <Heart className={`w-4 h-4 ${isWished ? 'fill-[#9B1C31] text-[#9B1C31]' : ''}`} />
          </motion.button>

          <button
            type="button"
            onClick={handleQuickView}
            aria-label={t.catalog.quickView}
            className="w-9 h-9 bg-white/95 border border-zinc-200 flex items-center justify-center text-zinc-700 hover:text-[#111113] hover:border-[#111113] opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom Action Bar */}
        {product.stock > 0 && (
          <div className="absolute bottom-3 inset-x-3 flex items-center gap-2 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleQuickAdd}
              className={`flex-1 py-2.5 px-3 text-white text-[11px] font-mono font-semibold tracking-[0.14em] uppercase flex items-center justify-center gap-1.5 transition-colors ${
                addedFeedback ? 'bg-emerald-700' : 'bg-[#111113]/95 hover:bg-[#9B1C31]'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'تمت الإضافة' : 'ADDED'}</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.catalog.quickAdd}</span>
                </>
              )}
            </motion.button>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-1.5">
        <div
          className={`flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.14em] ${
            dark ? 'text-zinc-400' : 'text-zinc-500'
          }`}
        >
          <span className="truncate">
            {product.type === 'apparel' ? t.nav.apparel : t.nav.supplements} · {product.brand}
          </span>
          {product.stock > 0 && product.stock <= 8 && (
            <span className="text-[#9B1C31] font-semibold shrink-0">{t.catalog.lowStock}</span>
          )}
        </div>

        <h3
          className={`text-sm font-semibold leading-snug line-clamp-2 min-h-[2.5rem] ${
            dark ? 'text-white' : 'text-[#111113]'
          }`}
        >
          {name}
        </h3>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-2.5 tabular-nums">
            <span className={`text-sm font-bold ${dark ? 'text-white' : 'text-[#111113]'}`}>
              {formatQar(product.priceQar, lang)}
            </span>
            {product.originalPriceQar && product.originalPriceQar > product.priceQar && (
              <span className="text-xs text-zinc-400 line-through">
                {formatQar(product.originalPriceQar, lang)}
              </span>
            )}
          </div>

          {product.colors.length > 0 && (
            <div className="flex items-center gap-1" aria-hidden="true">
              {product.colors.slice(0, 3).map((c) => (
                <span
                  key={c.nameEn}
                  className="w-2.5 h-2.5 border border-zinc-400/60"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

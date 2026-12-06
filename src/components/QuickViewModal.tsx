import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Heart, Minus, Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatQar } from '../lib/api';
import { ProductMediaVisual } from './ProductMediaVisual';

export const QuickViewModal: React.FC = () => {
  const {
    lang,
    t,
    quickViewProduct,
    openQuickView,
    addToCart,
    wishlistIds,
    toggleWishlist,
  } = useApp();

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedFlavor, setSelectedFlavor] = useState('');
  const [activeImg, setActiveImg] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!quickViewProduct) return;
    setSelectedSize(quickViewProduct.sizes[0] || '');
    setSelectedColor(quickViewProduct.colors[0]?.nameEn || '');
    setSelectedFlavor(quickViewProduct.flavors[0]?.nameEn || '');
    setActiveImg(0);
    setQuantity(1);
    setJustAdded(false);
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const isWished = wishlistIds.includes(quickViewProduct.id);
  const name = lang === 'ar' ? quickViewProduct.nameAr : quickViewProduct.nameEn;
  const desc = lang === 'ar' ? quickViewProduct.descriptionAr : quickViewProduct.descriptionEn;

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (quickViewProduct.stock <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    addToCart(quickViewProduct, {
      quantity,
      size: selectedSize,
      color: selectedColor,
      flavor: selectedFlavor,
      sourceRect: rect,
      openDrawer: false,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => openQuickView(null)}
          className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-4xl bg-white border border-zinc-200 shadow-2xl grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto"
        >
          <button
            type="button"
            onClick={() => openQuickView(null)}
            aria-label="Close quick view"
            className="absolute top-3 end-3 z-20 w-9 h-9 bg-white/95 border border-zinc-200 flex items-center justify-center text-zinc-700 hover:text-[#111113]"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Visual Column */}
          <div className="bg-[#F4F4F5] p-5 flex flex-col gap-3">
            <div className="aspect-[4/5] w-full overflow-hidden bg-white border border-zinc-200">
              <ProductMediaVisual
                product={quickViewProduct}
                imageIndex={activeImg}
                className="transition-transform duration-300 hover:scale-105"
              />
            </div>
            {quickViewProduct.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {quickViewProduct.images.slice(0, 4).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImg(idx)}
                    className={`aspect-square border overflow-hidden ${
                      activeImg === idx ? 'border-[#111113]' : 'border-zinc-200 opacity-75'
                    }`}
                  >
                    <ProductMediaVisual product={quickViewProduct} imageIndex={idx} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info Column */}
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.16em] text-zinc-500">
                <span>
                  {quickViewProduct.brand} · {quickViewProduct.sku}
                </span>
                <span className={quickViewProduct.stock > 0 ? 'text-emerald-700' : 'text-[#9B1C31]'}>
                  {quickViewProduct.stock > 0 ? t.catalog.inStock : t.catalog.outOfStock}
                </span>
              </div>

              <h2 className="font-display text-2xl font-bold tracking-tight text-[#111113]">
                {name}
              </h2>

              <div className="flex items-baseline gap-3 tabular-nums">
                <span className="text-xl font-bold text-[#111113]">
                  {formatQar(quickViewProduct.priceQar, lang)}
                </span>
                {quickViewProduct.originalPriceQar &&
                  quickViewProduct.originalPriceQar > quickViewProduct.priceQar && (
                    <span className="text-sm text-zinc-400 line-through">
                      {formatQar(quickViewProduct.originalPriceQar, lang)}
                    </span>
                  )}
              </div>

              <p className="text-sm text-zinc-600 leading-relaxed line-clamp-3">{desc}</p>

              {/* Size Selector */}
              {quickViewProduct.sizes.length > 0 && (
                <div>
                  <span className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
                    {t.product.selectSize}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${
                          selectedSize === sz
                            ? 'bg-[#111113] text-white border-[#111113]'
                            : 'bg-white text-zinc-700 border-zinc-300 hover:border-[#111113]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Selector */}
              {quickViewProduct.colors.length > 0 && (
                <div>
                  <span className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
                    {t.product.selectColor}: <strong className="text-[#111113]">{selectedColor}</strong>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.colors.map((col) => (
                      <button
                        key={col.nameEn}
                        type="button"
                        onClick={() => setSelectedColor(col.nameEn)}
                        title={lang === 'ar' ? col.nameAr : col.nameEn}
                        className={`w-7 h-7 border transition-transform ${
                          selectedColor === col.nameEn
                            ? 'border-[#111113] scale-110 ring-1 ring-[#111113]'
                            : 'border-zinc-300'
                        }`}
                        style={{ backgroundColor: col.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Flavor Selector */}
              {quickViewProduct.flavors.length > 0 && (
                <div>
                  <span className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
                    {t.product.selectFlavor}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.flavors.map((fl) => (
                      <button
                        key={fl.nameEn}
                        type="button"
                        onClick={() => setSelectedFlavor(fl.nameEn)}
                        className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${
                          selectedFlavor === fl.nameEn
                            ? 'bg-[#111113] text-white border-[#111113]'
                            : 'bg-white text-zinc-700 border-zinc-300 hover:border-[#111113]'
                        }`}
                      >
                        {lang === 'ar' ? fl.nameAr : fl.nameEn}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 pt-4 border-t border-zinc-200">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-zinc-300">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-11 flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-xs font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(quickViewProduct.stock || 50, q + 1))
                    }
                    className="w-10 h-11 flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={quickViewProduct.stock <= 0}
                  onClick={handleAdd}
                  className="flex-1 h-11 px-5 bg-[#111113] text-white text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#9B1C31] transition-colors disabled:opacity-40"
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t.product.addedToast}</span>
                    </>
                  ) : (
                    <span>
                      {quickViewProduct.stock > 0 ? t.product.addToCart : t.catalog.outOfStock}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(quickViewProduct.id)}
                  aria-label={isWished ? t.product.inWishlist : t.product.addToWishlist}
                  className="w-11 h-11 border border-zinc-300 flex items-center justify-center hover:border-[#9B1C31]"
                >
                  <Heart
                    className={`w-4 h-4 ${isWished ? 'fill-[#9B1C31] text-[#9B1C31]' : 'text-zinc-700'}`}
                  />
                </button>
              </div>

              <Link
                to={`/product/${quickViewProduct.slug}`}
                onClick={() => openQuickView(null)}
                className="w-full py-2.5 text-xs font-semibold uppercase tracking-widest text-zinc-700 hover:text-[#111113] flex items-center justify-center gap-2 border border-zinc-200 hover:border-[#111113] transition-colors"
              >
                <span>{t.product.viewFullDetails}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

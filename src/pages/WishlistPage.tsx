import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../lib/api';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import type { PaginationMeta, Product } from '../types';

export const WishlistPage: React.FC = () => {
  const { lang, t, wishlistIds } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const limit = 12;

  useEffect(() => {
    apiRequest<{ products: Product[] }>('/api/products?limit=all')
      .then((res) => {
        setProducts(res.products.filter((p) => wishlistIds.includes(p.id)));
      })
      .finally(() => setLoading(false));
  }, [wishlistIds]);

  const total = products.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const paged = products.slice((safePage - 1) * limit, safePage * limit);
  const pagination: PaginationMeta = { page: safePage, limit, total, totalPages };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
      <h1 className="font-display text-3xl font-bold text-[#111113] mb-8">
        {t.nav.wishlist} ({products.length})
      </h1>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[4/5] bg-zinc-200 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white border border-zinc-200 p-14 text-center">
          <p className="text-base font-semibold text-[#111113]">
            {lang === 'ar' ? 'قائمة المفضلة فارغة حالياً.' : 'Your wishlist is currently empty.'}
          </p>
          <Link
            to="/shop"
            className="mt-5 inline-block px-6 py-3 bg-[#111113] text-white text-xs font-bold uppercase tracking-widest"
          >
            {t.cart.continueShopping}
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {paged.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <Pagination
            pagination={pagination}
            onPageChange={(nextPage) => setSearchParams(nextPage > 1 ? { page: String(nextPage) } : {})}
          />
        </>
      )}
    </div>
  );
};

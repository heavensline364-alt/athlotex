import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

export const Navbar: React.FC = () => {
  const {
    lang,
    setLang,
    t,
    homepage,
    settings,
    cartCount,
    cartTargetRef,
    cartPulseKey,
    wishlistIds,
    setIsCartOpen,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setMobileOpen(false);
  };

  const navLinks = [
    { label: t.nav.home, to: '/' },
    { label: t.nav.apparel, to: '/apparel' },
    { label: t.nav.supplements, to: '/supplements' },
    { label: t.nav.newArrivals, to: '/new-arrivals' },
    { label: t.nav.gymPartnership, to: '/gym-collaboration' },
    { label: t.nav.about, to: '/about' },
    { label: t.nav.contact, to: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-zinc-200">
      {homepage?.promoBanner?.enabled && (
        <div className="bg-[#111113] text-white text-[11px] sm:text-xs py-2 px-4 text-center tracking-wide">
          {lang === 'ar' ? homepage.promoBanner.textAr : homepage.promoBanner.textEn}
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Brand Wordmark Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="lg:hidden p-2 -ms-2 text-[#111113] hover:text-zinc-600"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/" aria-label="ATHLOTEX Home" className="flex items-center">
            <BrandLogo variant="light" src={settings?.logoUrl} />
          </Link>
        </div>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-[12.5px] font-semibold tracking-wide text-zinc-600">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 transition-colors py-1 border-b ${
                  isActive
                    ? 'text-[#111113] border-[#111113]'
                    : 'border-transparent hover:text-[#111113] hover:border-zinc-400'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Essential Functional Storefront Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search"
            className="p-2 text-zinc-700 hover:text-[#111113] transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className="px-2.5 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 border border-zinc-200 transition-colors whitespace-nowrap shrink-0"
          >
            {lang === 'en' ? 'العربية' : 'EN'}
          </button>

          <Link
            to="/account"
            aria-label={t.nav.account}
            className="p-2 text-zinc-700 hover:text-[#111113] transition-colors hidden sm:inline-flex"
          >
            <User className="w-4 h-4" />
          </Link>

          <Link
            to="/wishlist"
            aria-label={t.nav.wishlist}
            className="relative p-2 text-zinc-700 hover:text-[#111113] transition-colors hidden sm:inline-flex"
          >
            <Heart className="w-4 h-4" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1 end-0.5 min-w-[14px] h-[14px] px-0.5 bg-[#9B1C31] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <motion.button
            ref={cartTargetRef}
            key={cartPulseKey}
            initial={cartPulseKey > 0 ? { scale: 1.18 } : false}
            animate={{ scale: 1 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={t.nav.cart}
            className="relative p-2 text-[#111113] hover:text-zinc-600 transition-colors flex items-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="text-xs font-bold tabular-nums">{cartCount}</span>
          </motion.button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 sm:px-6 lg:px-10 py-3">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-3xl mx-auto flex items-center gap-3"
          >
            <Search className="w-4 h-4 text-zinc-400 shrink-0" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full py-1.5 text-sm bg-transparent border-b border-zinc-300 focus:border-[#111113] focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#111113] text-white text-xs font-semibold uppercase tracking-wider shrink-0"
            >
              {lang === 'ar' ? 'بحث' : 'Search'}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="p-1.5 text-zinc-500 hover:text-zinc-900"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full flex flex-col justify-between p-6 overflow-y-auto z-10">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-zinc-200">
                <BrandLogo variant="light" src={settings?.logoUrl} className="w-28 h-8" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-2 text-zinc-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="mt-5 flex items-center gap-2">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.nav.searchPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 focus:border-[#111113] focus:outline-none"
                />
              </form>

              <div className="mt-6 flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="py-3 text-base font-medium text-[#111113] border-b border-zinc-100"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  to="/shop"
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-base font-medium text-[#111113] border-b border-zinc-100"
                >
                  {t.nav.shopAll}
                </Link>
                <Link
                  to="/best-sellers"
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-base font-medium text-[#111113] border-b border-zinc-100"
                >
                  {t.nav.bestSellers}
                </Link>
              </div>
            </div>

            <div className="pt-6 border-t border-zinc-200 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Link
                  to="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 py-2.5 px-3 border border-zinc-300 text-xs font-semibold text-center"
                >
                  {t.nav.account}
                </Link>
                <Link
                  to="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 py-2.5 px-3 border border-zinc-300 text-xs font-semibold text-center"
                >
                  {t.nav.wishlist} ({wishlistIds.length})
                </Link>
              </div>
              <Link
                to="/track-order"
                onClick={() => setMobileOpen(false)}
                className="py-2.5 px-3 bg-[#111113] text-white text-xs font-semibold text-center"
              >
                {t.nav.trackOrder}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

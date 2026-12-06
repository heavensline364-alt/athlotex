import React from 'react';
import { Instagram, Facebook, MapPin, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { lang, t, homepage, settings } = useApp();

  const brandDesc =
    lang === 'ar'
      ? homepage?.footer?.brandDescriptionAr ||
        'الصفحة الرسمية لعلامة ATHLOTEX — علامة أسلوب حياة رياضية فاخرة. ملابس | مكملات | أداء.'
      : homepage?.footer?.brandDescriptionEn ||
        'The official page of ATHLOTEX — a premium lifestyle brand. Apparel | Supplements | Performance.';

  const copyrightText =
    lang === 'ar'
      ? homepage?.footer?.copyrightAr || '© ATHLOTEX الدوحة، قطر. جميع الحقوق محفوظة.'
      : homepage?.footer?.copyrightEn || '© ATHLOTEX Doha, Qatar. All rights reserved.';

  return (
    <footer className="bg-[#09090B] text-zinc-300 border-t border-zinc-800">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-zinc-800">
          <div className="flex flex-col gap-4">
            <Link to="/" className="inline-flex">
              <BrandLogo variant="dark" src={settings?.logoUrl} className="w-36 h-10" />
            </Link>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-xs">{brandDesc}</p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={settings?.instagramUrl || 'https://www.instagram.com/athlotex/'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={
                  settings?.facebookUrl ||
                  'https://www.facebook.com/profile.php?id=61594997451363'
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={settings?.whatsappLink || 'https://wa.me/97455491690'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-9 h-9 border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {t.footer.shopTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li>
                <Link to="/shop" className="hover:text-white transition-colors">
                  {t.nav.shopAll}
                </Link>
              </li>
              <li>
                <Link to="/apparel" className="hover:text-white transition-colors">
                  {t.nav.apparel}
                </Link>
              </li>
              <li>
                <Link to="/supplements" className="hover:text-white transition-colors">
                  {t.nav.supplements}
                </Link>
              </li>
              <li>
                <Link to="/new-arrivals" className="hover:text-white transition-colors">
                  {t.nav.newArrivals}
                </Link>
              </li>
              <li>
                <Link to="/best-sellers" className="hover:text-white transition-colors">
                  {t.nav.bestSellers}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {t.footer.brandTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li>
                <Link to="/gym-collaboration" className="hover:text-white transition-colors">
                  {t.nav.gymPartnership}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-white transition-colors">
                  {t.nav.trackOrder}
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-white transition-colors">
                  {t.nav.account}
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  {t.footer.adminPortal}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {t.footer.connectTitle}
            </h3>
            <div className="space-y-3 text-sm text-zinc-400">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                <span>
                  {lang === 'ar'
                    ? settings?.businessAddressAr || 'الدوحة، قطر، 1000'
                    : settings?.businessAddressEn || 'Doha, Qatar, 1000'}
                </span>
              </p>
              <p>
                <a
                  href={settings?.whatsappLink || 'https://wa.me/97455491690'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors tabular-nums"
                  dir="ltr"
                >
                  {settings?.whatsappNumber || '+974 5549 1690'}
                </a>
              </p>
              <div className="pt-2 border-t border-zinc-800/80 space-y-1.5 text-xs">
                <Link to="/privacy-policy" className="block hover:text-white">
                  {t.footer.privacy}
                </Link>
                <Link to="/terms" className="block hover:text-white">
                  {t.footer.terms}
                </Link>
                <Link to="/shipping-returns" className="block hover:text-white">
                  {t.footer.shippingReturns}
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>{copyrightText}</p>
          <div className="flex items-center gap-3 text-[11px] font-mono tracking-wider text-zinc-400">
            <span className="px-2 py-1 border border-zinc-800">APPLE PAY</span>
            <span className="px-2 py-1 border border-zinc-800">VISA</span>
            <span className="px-2 py-1 border border-zinc-800">MASTERCARD</span>
            <span className="px-2 py-1 border border-zinc-800">COD · QAR</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

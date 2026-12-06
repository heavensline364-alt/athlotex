import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Facebook,
  Instagram,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../types';

const DEFAULT_HERO_IMG = '/src/assets/images/hero_athlotex_campaign_1796594688014.jpg';
const DEFAULT_APPAREL_VIDEO = '/assets/aistudio/clear_video_32c9c1bd.mp4';
const DEFAULT_SUPPLEMENTS_VIDEO = '/assets/aistudio/clean_cropped_1080p_e94bbb72.mp4';

export const HomePage: React.FC = () => {
  const { lang, t, homepage, settings, categories, showToast } = useApp();
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);

  const apparelVideoRef = useRef<HTMLVideoElement | null>(null);
  const [apparelPlaying, setApparelPlaying] = useState(true);
  const [apparelMuted, setApparelMuted] = useState(true);

  const suppVideoRef = useRef<HTMLVideoElement | null>(null);
  const [suppPlaying, setSuppPlaying] = useState(true);
  const [suppMuted, setSuppMuted] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [newRes, bestRes] = await Promise.all([
          apiRequest<{ products: Product[] }>('/api/products?isNew=true&limit=4'),
          apiRequest<{ products: Product[] }>('/api/products?isBestSeller=true&limit=4'),
        ]);
        if (active) {
          setNewArrivals(newRes.products.slice(0, 4));
          setBestSellers(bestRes.products.slice(0, 4));
        }
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const toggleVideoPlay = (
    ref: React.RefObject<HTMLVideoElement | null>,
    setPlaying: React.Dispatch<React.SetStateAction<boolean>>
  ) => {
    if (!ref.current) return;
    if (ref.current.paused) {
      ref.current.play().catch(() => {});
      setPlaying(true);
    } else {
      ref.current.pause();
      setPlaying(false);
    }
  };

  const toggleVideoMute = (
    ref: React.RefObject<HTMLVideoElement | null>,
    setMuted: React.Dispatch<React.SetStateAction<boolean>>
  ) => {
    if (!ref.current) return;
    ref.current.muted = !ref.current.muted;
    setMuted(ref.current.muted);
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      await apiRequest('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail.trim(), language: lang }),
      });
      setNewsletterEmail('');
      showToast(t.home.subscribedSuccess);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Subscription failed', 'error');
    } finally {
      setSubscribing(false);
    }
  };

  const hero = homepage?.hero;
  const apparelCamp = homepage?.apparelCampaign;
  const suppCamp = homepage?.supplementCampaign;
  const story = homepage?.story;
  const newsletter = homepage?.newsletter;
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const apparelCats = categories.filter((c) => c.parent_type === 'apparel').slice(0, 7);
  const supplementCats = categories.filter((c) => c.parent_type === 'supplements').slice(0, 8);

  const heroImageSrc = hero?.heroImageUrl || hero?.posterImageUrl || DEFAULT_HERO_IMG;
  const apparelVideoSrc = apparelCamp?.videoUrl || DEFAULT_APPAREL_VIDEO;
  const supplementVideoSrc = suppCamp?.videoUrl || DEFAULT_SUPPLEMENTS_VIDEO;

  return (
    <div className="bg-[#FAFAFA]">
      {/* 1. Full-Bleed Editorial Hero Campaign (Ultra-Realistic Photography + Parallax, NO Video) */}
      <section
        ref={heroSectionRef}
        className="relative bg-[#09090B] text-white overflow-hidden min-h-[620px] lg:min-h-[82vh] flex items-center"
      >
        <motion.div
          style={{ y: heroParallaxY, scale: heroScale }}
          className="absolute inset-0 pointer-events-none"
        >
          <img
            src={heroImageSrc}
            alt="ATHLOTEX Performance Apparel & Sports Nutrition Campaign"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center lg:object-[70%_center]"
          />
        </motion.div>

        {/* Directional readability scrim preserving right-side athlete & supplements */}
        <div
          className={`absolute inset-0 pointer-events-none ${
            lang === 'ar'
              ? 'bg-gradient-to-l from-[#09090B]/95 via-[#09090B]/70 to-[#09090B]/20'
              : 'bg-gradient-to-r from-[#09090B]/95 via-[#09090B]/70 to-[#09090B]/20'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/80 via-transparent to-[#09090B]/30 pointer-events-none" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="text-[11px] font-mono uppercase tracking-[0.26em] text-zinc-300 mb-5"
            >
              ATHLOTEX · DOHA, QATAR
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-bold tracking-tight text-white leading-[1.02]"
              style={{ fontSize: 'clamp(2.4rem, 4.8vw, 4.4rem)', textWrap: 'balance' }}
            >
              {lang === 'ar'
                ? hero?.headlineAr || 'صُممت للحركة. صُنعت للمزيد.'
                : hero?.headlineEn || 'BUILT FOR MOVEMENT. MADE FOR MORE.'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 text-base sm:text-lg text-zinc-200 leading-relaxed max-w-xl"
            >
              {lang === 'ar'
                ? hero?.subtitleAr ||
                  'الأداء يلتقي بأسلوب الحياة. اكتشف ملابس رياضية فاخرة ومكملات تغذية مصممة لمن لا يرضون بأقل من التميز.'
                : hero?.subtitleEn ||
                  'Performance meets lifestyle. Discover premium apparel and sports nutrition designed for those who never settle.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link
                to={hero?.primaryCtaLink || '/apparel'}
                className="px-7 py-4 bg-white text-[#111113] text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#9B1C31] hover:text-white transition-colors inline-flex items-center gap-2.5 whitespace-nowrap"
              >
                <span>
                  {lang === 'ar'
                    ? hero?.primaryCtaAr || 'استكشف الملابس'
                    : hero?.primaryCtaEn || 'EXPLORE APPAREL'}
                </span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <Link
                to={hero?.secondaryCtaLink || '/supplements'}
                className="px-7 py-4 border border-white/40 bg-black/30 backdrop-blur-[2px] text-white text-xs font-bold uppercase tracking-[0.16em] hover:border-white hover:bg-white hover:text-[#111113] transition-colors whitespace-nowrap"
              >
                {lang === 'ar'
                  ? hero?.secondaryCtaAr || 'تسوق المكملات'
                  : hero?.secondaryCtaEn || 'SHOP SUPPLEMENTS'}
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.32 }}
              className="mt-12 pt-6 border-t border-white/15 flex flex-wrap items-center gap-6 text-[11px] font-mono uppercase tracking-[0.16em] text-zinc-300"
            >
              <span>{lang === 'ar' ? 'توصيل لجميع مناطق قطر' : 'DOHA & QATAR DISPATCH'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'ar' ? 'الأسعار بالريال القطري' : 'OFFICIAL QAR PRICING'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'ar' ? 'ملابس + تغذية رياضية' : 'APPAREL & NUTRITION'}</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Apparel Campaign Video Section (Video 1 — Distinct Split Editorial Showcase) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-zinc-200 overflow-hidden items-stretch">
          <div className="lg:col-span-7 relative min-h-[420px] sm:min-h-[520px] bg-[#111113]">
            <video
              ref={apparelVideoRef}
              src={apparelVideoSrc}
              poster={apparelCamp?.posterImageUrl || undefined}
              autoPlay
              muted={apparelMuted}
              loop
              playsInline
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-4 inset-x-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-widest text-white/90 z-10">
              <span>{lang === 'ar' ? 'عرض الملابس الرسمي' : 'ATHLOTEX · APPAREL MOTION'}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleVideoPlay(apparelVideoRef, setApparelPlaying)}
                  aria-label={apparelPlaying ? t.home.pauseVideo : t.home.playVideo}
                  className="w-9 h-9 bg-black/70 border border-white/25 flex items-center justify-center hover:bg-black transition-colors"
                >
                  {apparelPlaying ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => toggleVideoMute(apparelVideoRef, setApparelMuted)}
                  aria-label={apparelMuted ? 'Unmute' : 'Mute'}
                  className="w-9 h-9 bg-black/70 border border-white/25 flex items-center justify-center hover:bg-black transition-colors"
                >
                  {apparelMuted ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 p-8 sm:p-12 lg:p-14 flex flex-col justify-between gap-8"
          >
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500">
                {lang === 'ar'
                  ? apparelCamp?.kickerAr || '01 · حملة الملابس الرياضية'
                  : apparelCamp?.kickerEn || '01 · APPAREL CAMPAIGN FILM'}
              </p>
              <h2
                className="font-display font-bold tracking-tight text-[#111113] leading-[1.06] mt-4"
                style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', textWrap: 'balance' }}
              >
                {lang === 'ar'
                  ? apparelCamp?.headlineAr || 'مصممة لكل حركة في يومك.'
                  : apparelCamp?.headlineEn || 'ENGINEERED FOR YOUR EVERY MOVE.'}
              </h2>
              <p className="mt-5 text-sm sm:text-base text-zinc-600 leading-relaxed">
                {lang === 'ar'
                  ? apparelCamp?.descriptionAr ||
                    'تيشيرتات قطنية ثقيلة بوزن 280 جم، شورتات مرنة رباعية الاتجاهات، وقصّات معمارية مصممة في الدوحة لترافقك من صالة التدريب إلى إطلالتك اليومية.'
                  : apparelCamp?.descriptionEn ||
                    'Heavyweight 280 GSM cotton crewnecks, four-way stretch shorts, and architectural silhouettes tailored in Doha to move cleanly from training floor to evening street.'}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {apparelCats.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/apparel?category=${cat.slug}`}
                    className="px-3 py-1.5 text-xs font-medium bg-[#F4F4F5] hover:bg-[#111113] hover:text-white text-zinc-800 transition-colors"
                  >
                    {lang === 'ar' ? cat.name_ar : cat.name_en}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-zinc-200 flex items-center justify-between gap-4">
              <Link
                to={apparelCamp?.ctaLink || '/apparel'}
                className="px-6 py-3.5 bg-[#111113] text-white text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#9B1C31] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>
                  {lang === 'ar'
                    ? apparelCamp?.ctaAr || 'استكشف الملابس'
                    : apparelCamp?.ctaEn || 'EXPLORE APPAREL'}
                </span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider">
                280 GSM
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. New Arrivals Product Showcase */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <div className="flex items-end justify-between mb-8 pb-4 border-b border-zinc-200">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500">
              {lang === 'ar' ? 'الإصدارات الأحدث' : 'LATEST DOHA DROPS'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111113] mt-1">
              {t.home.newArrivals}
            </h2>
          </div>
          <Link
            to="/new-arrivals"
            className="text-xs font-semibold uppercase tracking-wider text-[#111113] hover:text-[#9B1C31] inline-flex items-center gap-1.5"
          >
            <span>{t.home.viewAll}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[4/5] bg-zinc-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Supplement Campaign Video Section (Video 2 — Dark Obsidian Atmosphere, Distinct Layout) */}
      <section className="bg-[#0B0B0E] text-white border-y border-zinc-800 my-14">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 space-y-6 order-2 lg:order-1"
            >
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#E11D48]">
                {lang === 'ar'
                  ? suppCamp?.kickerAr || '02 · قسم التغذية الرياضية'
                  : suppCamp?.kickerEn || '02 · SPORTS NUTRITION DIVISION'}
              </p>

              <h2
                className="font-display font-bold tracking-tight text-white leading-[1.06]"
                style={{ fontSize: 'clamp(2rem, 3.3vw, 3rem)', textWrap: 'balance' }}
              >
                {lang === 'ar'
                  ? suppCamp?.headlineAr || 'زوّد أداءك بالطاقة النقية.'
                  : suppCamp?.headlineEn || 'FUEL YOUR PERFORMANCE.'}
              </h2>

              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                {lang === 'ar'
                  ? suppCamp?.descriptionAr ||
                    'بروتينات معزولة عالية النقاء، كرياتين مونوهيدرات نقي، تركيبات ما قبل التمرين، وإلكترولايت للترطيب مختارة للرياضيين في قطر.'
                  : suppCamp?.descriptionEn ||
                    'Certified whey isolates, micronized creatine monohydrate, pre-training blends, and desert hydration formulas curated for serious athletes across Qatar.'}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {supplementCats.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/supplements?category=${cat.slug}`}
                    className="px-3 py-1.5 text-xs font-medium bg-zinc-900 border border-zinc-800 hover:bg-white hover:text-[#111113] text-zinc-200 transition-colors"
                  >
                    {lang === 'ar' ? cat.name_ar : cat.name_en}
                  </Link>
                ))}
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-4">
                <Link
                  to={suppCamp?.ctaLink || '/supplements'}
                  className="px-7 py-4 bg-white text-[#111113] text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#9B1C31] hover:text-white transition-colors inline-flex items-center gap-2.5 whitespace-nowrap"
                >
                  <span>
                    {lang === 'ar'
                      ? suppCamp?.ctaAr || 'استكشف المكملات'
                      : suppCamp?.ctaEn || 'EXPLORE SUPPLEMENTS'}
                  </span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
                <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-400">
                  {lang === 'ar' ? 'نقاء مختبر · QAR' : 'LAB-VERIFIED · QAR'}
                </span>
              </div>
            </motion.div>

            <div className="lg:col-span-7 relative aspect-[16/10] sm:aspect-[16/9] bg-black border border-zinc-800 overflow-hidden order-1 lg:order-2">
              <video
                ref={suppVideoRef}
                src={supplementVideoSrc}
                poster={suppCamp?.posterImageUrl || undefined}
                autoPlay
                muted={suppMuted}
                loop
                playsInline
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20 pointer-events-none" />
              <div className="absolute bottom-4 inset-x-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-widest text-zinc-200 z-10">
                <span>{lang === 'ar' ? 'قسم المكملات الرياضية' : 'ATHLOTEX · NUTRITION LAB'}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleVideoPlay(suppVideoRef, setSuppPlaying)}
                    aria-label={suppPlaying ? t.home.pauseVideo : t.home.playVideo}
                    className="w-9 h-9 bg-black/75 border border-white/25 flex items-center justify-center hover:bg-black transition-colors"
                  >
                    {suppPlaying ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVideoMute(suppVideoRef, setSuppMuted)}
                    aria-label={suppMuted ? 'Unmute' : 'Mute'}
                    className="w-9 h-9 bg-black/75 border border-white/25 flex items-center justify-center hover:bg-black transition-colors"
                  >
                    {suppMuted ? (
                      <VolumeX className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Best Sellers Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <div className="flex items-end justify-between mb-8 pb-4 border-b border-zinc-200">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500">
              {lang === 'ar' ? 'الأكثر طلباً في قطر' : 'QATAR ATHLETE FAVORITES'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111113] mt-1">
              {t.home.bestSellers}
            </h2>
          </div>
          <Link
            to="/best-sellers"
            className="text-xs font-semibold uppercase tracking-wider text-[#111113] hover:text-[#9B1C31] inline-flex items-center gap-1.5"
          >
            <span>{t.home.viewAll}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 6. Editorial Brand Story (Genuine ATHLOTEX Product Photography) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-zinc-200 items-stretch">
          <div className="lg:col-span-6 relative min-h-[380px] bg-[#F4F4F5] overflow-hidden">
            <img
              src={
                story?.imageUrl ||
                '/assets/aistudio/728439166_1321158539595210_9029038165969064886_n_4a2872bf.jpg'
              }
              alt="ATHLOTEX Heavyweight Signature Tee"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
          </div>
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center gap-5">
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              {lang === 'ar'
                ? story?.kickerAr || 'الدوحة، قطر · العلامة الرسمية'
                : story?.kickerEn || 'DOHA, QATAR · EST. ATHLOTEX'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111113] leading-tight">
              {lang === 'ar'
                ? story?.titleAr || 'تصميم من الدوحة يجمع بين الانضباط اليومي والحركة المستمرة.'
                : story?.titleEn || 'Engineered in Doha for daily discipline and relentless movement.'}
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              {lang === 'ar' ? story?.bodyAr : story?.bodyEn}
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                to="/product/athlotex-signature-heavyweight-tee-ivory"
                className="px-6 py-3.5 bg-[#111113] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#9B1C31] transition-colors"
              >
                {lang === 'ar' ? 'تسوق التيشيرت الرسمي' : 'Shop Signature Tee'}
              </Link>
              <Link
                to="/about"
                className="px-6 py-3.5 border border-zinc-300 text-[#111113] text-xs font-bold uppercase tracking-widest hover:border-[#111113] transition-colors"
              >
                {t.nav.about}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Gym Partnership Invitation + Social Community + Newsletter */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-8">
        <div className="bg-[#111113] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 border border-zinc-800">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-mono tracking-[0.2em] text-zinc-400 uppercase flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5 text-[#E11D48]" />
              <span>{t.home.gymBannerKicker}</span>
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {t.home.gymBannerTitle}
            </h3>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              {t.home.gymBannerDesc}
            </p>
          </div>
          <Link
            to="/gym-collaboration"
            className="px-7 py-4 bg-white text-[#111113] text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#9B1C31] hover:text-white transition-colors whitespace-nowrap shrink-0 self-start lg:self-center inline-flex items-center gap-2"
          >
            <span>{t.home.gymBannerCta}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Social Community Block */}
          <div className="bg-white border border-zinc-200 p-8 flex flex-col justify-between gap-6">
            <div>
              <h3 className="font-display text-lg font-bold text-[#111113]">
                {t.home.socialTitle}
              </h3>
              <p className="text-sm text-zinc-600 mt-2">{t.home.socialSubtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={settings?.instagramUrl || 'https://www.instagram.com/athlotex/'}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 border border-zinc-300 text-xs font-bold uppercase tracking-wider text-[#111113] hover:border-[#111113] inline-flex items-center gap-2"
              >
                <Instagram className="w-4 h-4" />
                <span>Instagram @athlotex</span>
              </a>
              <a
                href={
                  settings?.facebookUrl ||
                  'https://www.facebook.com/profile.php?id=61594997451363'
                }
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 border border-zinc-300 text-xs font-bold uppercase tracking-wider text-[#111113] hover:border-[#111113] inline-flex items-center gap-2"
              >
                <Facebook className="w-4 h-4" />
                <span>Facebook ATHLOTEX</span>
              </a>
            </div>
          </div>

          {/* Newsletter Subscription */}
          <div className="bg-white border border-zinc-200 p-8 flex flex-col justify-between gap-6">
            <div>
              <h3 className="font-display text-lg font-bold text-[#111113]">
                {lang === 'ar'
                  ? newsletter?.titleAr || 'إصدارات حصرية وأخبار الدوحة'
                  : newsletter?.titleEn || 'Private Drops & Doha Releases'}
              </h3>
              <p className="text-sm text-zinc-600 mt-2">
                {lang === 'ar' ? newsletter?.subtitleAr : newsletter?.subtitleEn}
              </p>
            </div>
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder={t.home.emailPlaceholder}
                className="flex-1 px-4 py-3 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="px-6 py-3 bg-[#111113] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#9B1C31] transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                {t.home.subscribe}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

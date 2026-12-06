import React, { useState } from 'react';
import { Facebook, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../lib/api';

export const AboutPage: React.FC = () => {
  const { lang } = useApp();
  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-zinc-200 items-stretch">
        <div className="lg:col-span-6 p-8 sm:p-14 flex flex-col justify-center gap-6">
          <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">
            DOHA, QATAR · 1000
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113] leading-tight">
            {lang === 'ar'
              ? 'أثلوتيكس — ملابس | مكملات | أداء'
              : 'ATHLOTEX — Apparel, Supplements & Performance.'}
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
            {lang === 'ar'
              ? 'علامة أسلوب حياة وأداء دولية انطلقت من الدوحة، قطر. نصمم ملابس رياضية ثقيلة بمقاسات متوازنة ونقدم مكملات تغذية رياضية بشفافية كاملة في المكونات للرياضيين ومحبي الحركة اليومية.'
              : 'The official home of ATHLOTEX — an international lifestyle and performance brand rooted in Doha, Qatar. We engineer architectural heavyweight athletic clothing and transparent sports nutrition formulas built for those who demand clarity and durability.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/apparel"
              className="px-6 py-3 bg-[#111113] text-white text-xs font-bold uppercase tracking-widest"
            >
              {lang === 'ar' ? 'تسوق الملابس' : 'Shop Apparel'}
            </Link>
            <Link
              to="/supplements"
              className="px-6 py-3 border border-zinc-300 text-xs font-bold uppercase tracking-widest text-[#111113]"
            >
              {lang === 'ar' ? 'استكشف المكملات' : 'Explore Supplements'}
            </Link>
            <Link
              to="/gym-collaboration"
              className="px-6 py-3 border border-zinc-300 text-xs font-bold uppercase tracking-widest text-[#111113] hover:border-[#111113]"
            >
              {lang === 'ar' ? 'شراكة الأندية' : 'Gym Partnership'}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[380px] bg-[#F4F4F5]">
          <img
            src="/assets/aistudio/728439166_1321158539595210_9029038165969064886_n_4a2872bf.jpg"
            alt="ATHLOTEX Doha Flagship Apparel"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover lg:absolute lg:inset-0"
          />
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { lang, settings, showToast } = useApp();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await apiRequest('/api/contact', { method: 'POST', body: JSON.stringify(form) });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      showToast(
        lang === 'ar'
          ? 'تم إرسال رسالتك إلى فريق أثلوتيكس الدوحة.'
          : 'Your message has been sent to ATHLOTEX Doha.'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 bg-[#111113] text-white p-8 sm:p-10 space-y-6">
          <p className="text-xs font-mono uppercase tracking-widest text-zinc-400">
            ATHLOTEX · DOHA, QATAR
          </p>
          <h1 className="text-3xl font-extrabold">
            {lang === 'ar' ? 'تواصل مع أثلوتيكس' : 'Contact ATHLOTEX'}
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            {lang === 'ar'
              ? 'للاستفسار عن المقاسات، المكملات، أو طلبات التوصيل داخل قطر، تواصل معنا مباشرة.'
              : 'Reach our Doha client team directly via WhatsApp, Instagram, Facebook, or the contact form.'}
          </p>

          <div className="space-y-4 pt-4 border-t border-zinc-800 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" />
              <span>
                {lang === 'ar'
                  ? settings?.businessAddressAr || 'الدوحة، قطر، 1000'
                  : settings?.businessAddressEn || 'Doha, Qatar, 1000'}
              </span>
            </div>
            <a
              href={settings?.whatsappLink || 'https://wa.me/97455491690'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-white hover:text-zinc-300"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span dir="ltr">{settings?.whatsappNumber || '+974 5549 1690'}</span>
            </a>
            <a
              href={settings?.instagramUrl || 'https://www.instagram.com/athlotex/'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-zinc-300 hover:text-white"
            >
              <Instagram className="w-4 h-4 shrink-0" />
              <span>instagram.com/athlotex</span>
            </a>
            <a
              href={
                settings?.facebookUrl ||
                'https://www.facebook.com/profile.php?id=61594997451363'
              }
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-zinc-300 hover:text-white"
            >
              <Facebook className="w-4 h-4 shrink-0" />
              <span>Facebook Official Page</span>
            </a>
          </div>

          <div className="pt-4 border-t border-zinc-800">
            <iframe
              title="Doha Qatar Location Map"
              src="https://www.openstreetmap.org/export/embed.html?bbox=51.48%2C25.25%2C51.57%2C25.33&layer=mapnik"
              className="w-full h-48 border border-zinc-700 grayscale contrast-125"
              loading="lazy"
            />
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-zinc-200 p-8 sm:p-10 space-y-5"
        >
          <h2 className="text-xl font-bold text-[#111113]">
            {lang === 'ar' ? 'أرسل رسالة' : 'Send a Direct Message'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-4 py-3 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
            />
            <input
              type="email"
              required
              placeholder={lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="px-4 py-3 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="tel"
              dir="ltr"
              placeholder="+974"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="px-4 py-3 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
            />
            <input
              type="text"
              required
              placeholder={lang === 'ar' ? 'الموضوع' : 'Subject'}
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="px-4 py-3 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
            />
          </div>
          <textarea
            required
            rows={5}
            placeholder={lang === 'ar' ? 'رسالتك...' : 'How can our Doha team help?'}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full px-4 py-3 text-sm border border-zinc-300 focus:border-[#111113] focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending}
            className="px-8 py-4 bg-[#111113] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#9B1C31] transition-colors"
          >
            {lang === 'ar' ? 'إرسال الرسالة' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{ kind: 'privacy' | 'terms' | 'shipping' }> = ({ kind }) => {
  const { lang } = useApp();
  const titleMap = {
    privacy: lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy',
    terms: lang === 'ar' ? 'الشروط والأحكام' : 'Terms & Conditions',
    shipping: lang === 'ar' ? 'الشحن والاسترجاع' : 'Shipping & Returns',
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <div className="bg-white border border-zinc-200 p-8 sm:p-12 space-y-5">
        <p className="text-xs font-mono text-zinc-500 uppercase">ATHLOTEX · DOHA, QATAR</p>
        <h1 className="text-3xl font-extrabold text-[#111113]">{titleMap[kind]}</h1>
        {kind === 'shipping' && (
          <div className="space-y-4 text-sm text-zinc-600 leading-relaxed">
            <p>
              {lang === 'ar'
                ? 'نوفر التوصيل داخل الدوحة وجميع مناطق دولة قطر خلال 24-48 ساعة. التوصيل مجاني للطلبات التي تتجاوز 350 ر.ق، ورسوم التوصيل القياسية 25 ر.ق.'
                : 'ATHLOTEX delivers across Doha, Lusail, Al Wakrah, and all municipalities of Qatar within 24–48 hours. Complimentary delivery applies to orders over QAR 350; standard delivery fee is QAR 25.'}
            </p>
            <p>
              {lang === 'ar'
                ? 'يمكن استبدال أو إرجاع الملابس غير المستخدمة ببطاقاتها الأصلية خلال 14 يوماً. المكملات الغذائية غير قابلة للاسترجاع بعد فتح الختم حفاظاً على السلامة.'
                : 'Unworn apparel with original ATHLOTEX hangtags attached may be exchanged or returned within 14 days. Sealed nutrition supplements may be returned unopened within 7 days.'}
            </p>
          </div>
        )}
        {kind === 'privacy' && (
          <div className="space-y-4 text-sm text-zinc-600 leading-relaxed">
            <p>
              {lang === 'ar'
                ? 'نحترم خصوصيتك في أثلوتيكس. نجمع فقط البيانات الضرورية لتوصيل طلباتك في قطر وتأكيدها، ولا نقوم أبداً بتخزين أرقام البطاقات البنكية أو رموز التحقق CVV على خوادمنا.'
                : 'ATHLOTEX collects only the contact and delivery details needed to fulfill orders in Qatar. We never collect or store raw payment card numbers or CVV codes on our servers.'}
            </p>
          </div>
        )}
        {kind === 'terms' && (
          <div className="space-y-4 text-sm text-zinc-600 leading-relaxed">
            <p>
              {lang === 'ar'
                ? 'تُعرض جميع الأسعار بالريال القطري (QAR). تُباع المكملات الغذائية كمكملات غذائية ولا تهدف إلى تشخيص أو علاج أي حالة طبية.'
                : 'All storefront prices are listed in Qatari Riyal (QAR). Sports nutrition products are dietary supplements and are not intended to diagnose, treat, cure, or prevent any disease.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

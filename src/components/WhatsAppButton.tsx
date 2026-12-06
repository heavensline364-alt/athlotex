import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const WhatsAppButton: React.FC = () => {
  const { lang, settings } = useApp();
  const baseUrl = settings?.whatsappLink || 'https://wa.me/97455491690';
  const greeting =
    lang === 'ar'
      ? 'مرحباً أثلوتيكس، أود الاستفسار عن المنتجات والطلبات.'
      : 'Hello ATHLOTEX, I would like to inquire about your products.';

  return (
    <a
      href={`${baseUrl}?text=${encodeURIComponent(greeting)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp ATHLOTEX"
      className="fixed bottom-5 end-5 z-30 h-12 px-4 bg-[#111113] hover:bg-[#1E7F43] text-white shadow-lg border border-white/15 flex items-center gap-2 transition-colors duration-200"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="text-xs font-semibold tracking-wide hidden sm:inline whitespace-nowrap">
        {lang === 'ar' ? 'واتساب' : 'WhatsApp'}
      </span>
    </a>
  );
};

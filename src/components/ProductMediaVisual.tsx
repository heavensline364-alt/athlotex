import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Product } from '../types';

interface ProductMediaVisualProps {
  product: Pick<
    Product,
    'type' | 'categorySlug' | 'nameEn' | 'nameAr' | 'sku' | 'images' | 'colors' | 'weightLabel'
  >;
  imageIndex?: number;
  className?: string;
  showPendingNotice?: boolean;
}

export const ProductMediaVisual: React.FC<ProductMediaVisualProps> = ({
  product,
  imageIndex = 0,
  className = '',
  showPendingNotice = true,
}) => {
  const { lang } = useApp();
  const [imgError, setImgError] = useState(false);

  const imageUrl = product.images?.[imageIndex];
  const hasRealImage = Boolean(imageUrl) && !imgError;

  if (hasRealImage) {
    return (
      <img
        src={imageUrl}
        alt={lang === 'ar' ? product.nameAr : product.nameEn}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover object-center ${className}`}
      />
    );
  }

  const primaryColorHex = product.colors?.[0]?.hex || '#18181B';
  const isLightGarment =
    primaryColorHex.toLowerCase() === '#f3f1ec' ||
    primaryColorHex.toLowerCase() === '#f4f4f5' ||
    primaryColorHex.toLowerCase() === '#d6d3cd';

  return (
    <div
      className={`relative w-full h-full bg-[#F2F2F0] flex flex-col items-center justify-between p-5 select-none overflow-hidden ${className}`}
    >
      <div className="w-full flex items-center justify-between text-[10px] font-mono tracking-wider text-zinc-500 uppercase">
        <span>{product.sku}</span>
        <span>{product.type === 'apparel' ? 'APPAREL' : 'NUTRITION'}</span>
      </div>

      <div className="flex-1 flex items-center justify-center w-full py-2">
        {product.type === 'apparel' ? (
          <ApparelBlueprintSvg
            categorySlug={product.categorySlug}
            toneHex={primaryColorHex}
            isLight={isLightGarment}
          />
        ) : (
          <SupplementBlueprintSvg
            categorySlug={product.categorySlug}
            weightLabel={product.weightLabel}
          />
        )}
      </div>

      {showPendingNotice && (
        <div className="w-full flex items-center justify-between gap-2 pt-2 border-t border-zinc-200/80 text-[10px] text-zinc-500 tracking-wide">
          <span className="truncate">
            {lang === 'ar'
              ? 'تصوير الاستوديو قيد الإعداد · معاينة مؤقتة'
              : 'Studio Photography Pending · Temporary Visual'}
          </span>
        </div>
      )}
    </div>
  );
};

const ApparelBlueprintSvg: React.FC<{
  categorySlug: string;
  toneHex: string;
  isLight: boolean;
}> = ({ categorySlug, toneHex, isLight }) => {
  const strokeColor = isLight ? '#52525B' : '#18181B';
  const fillColor = toneHex;

  if (categorySlug === 'shorts') {
    return (
      <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" aria-hidden="true">
        <path
          d="M42 36 L138 36 L146 132 L100 132 L90 88 L80 132 L34 132 Z"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="2"
        />
        <line x1="42" y1="48" x2="138" y2="48" stroke={isLight ? '#A1A1AA' : '#52525B'} strokeWidth="1.5" />
        <text
          x="90"
          y="72"
          textAnchor="middle"
          fill={isLight ? '#18181B' : '#FAFAFA'}
          fontSize="8"
          fontWeight="700"
          letterSpacing="2"
        >
          ATHLOTEX
        </text>
      </svg>
    );
  }

  if (categorySlug === 'trousers' || categorySlug === 'pants') {
    return (
      <svg viewBox="0 0 180 200" className="w-36 h-40 drop-shadow-sm" aria-hidden="true">
        <path
          d="M48 22 L132 22 L138 176 L102 176 L90 82 L78 176 L42 176 Z"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="2"
        />
        <line x1="48" y1="36" x2="132" y2="36" stroke={isLight ? '#A1A1AA' : '#52525B'} strokeWidth="1.5" />
        <text
          x="114"
          y="64"
          textAnchor="middle"
          fill={isLight ? '#18181B' : '#E4E4E7'}
          fontSize="7"
          fontWeight="700"
          letterSpacing="1.5"
        >
          ATX
        </text>
      </svg>
    );
  }

  if (categorySlug === 'caps') {
    return (
      <svg viewBox="0 0 180 140" className="w-36 h-28 drop-shadow-sm" aria-hidden="true">
        <path
          d="M36 86 C36 44 62 30 90 30 C118 30 144 44 144 86 L158 98 C134 108 86 106 36 92 Z"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="2"
        />
        <text
          x="90"
          y="72"
          textAnchor="middle"
          fill={isLight ? '#18181B' : '#FAFAFA'}
          fontSize="9"
          fontWeight="700"
          letterSpacing="2"
        >
          ATHLOTEX
        </text>
      </svg>
    );
  }

  if (categorySlug === 'sleeveless-t-shirts') {
    return (
      <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" aria-hidden="true">
        <path
          d="M62 24 L74 24 C78 36 102 36 106 24 L118 24 L126 68 L130 156 L50 156 L54 68 Z"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="2"
        />
        <text
          x="90"
          y="82"
          textAnchor="middle"
          fill={isLight ? '#18181B' : '#FAFAFA'}
          fontSize="9"
          fontWeight="700"
          letterSpacing="2"
        >
          ATHLOTEX
        </text>
      </svg>
    );
  }

  // T-Shirts & Polo Shirts
  return (
    <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" aria-hidden="true">
      <path
        d="M58 26 L74 26 C78 38 102 38 106 26 L122 26 L154 52 L140 82 L126 74 L126 154 L54 154 L54 74 L40 82 L26 52 Z"
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="2"
      />
      {categorySlug === 'polo-shirts' && (
        <line x1="90" y1="36" x2="90" y2="62" stroke={isLight ? '#52525B' : '#A1A1AA'} strokeWidth="2" />
      )}
      <text
        x="90"
        y="86"
        textAnchor="middle"
        fill={isLight ? '#18181B' : '#FAFAFA'}
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="2"
      >
        ATHLOTEX
      </text>
    </svg>
  );
};

const SupplementBlueprintSvg: React.FC<{ categorySlug: string; weightLabel: string }> = ({
  categorySlug,
  weightLabel,
}) => {
  if (categorySlug === 'protein-bars-snacks') {
    return (
      <svg viewBox="0 0 180 140" className="w-36 h-28" aria-hidden="true">
        <rect x="26" y="42" width="128" height="58" rx="4" fill="#18181B" stroke="#09090B" strokeWidth="2" />
        <rect x="34" y="50" width="112" height="42" fill="none" stroke="#3F3F46" strokeWidth="1" />
        <text x="90" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700" letterSpacing="2">
          ATHLOTEX
        </text>
        <text x="90" y="84" textAnchor="middle" fill="#A1A1AA" fontSize="7" letterSpacing="1.5">
          {weightLabel || '20G PROTEIN BAR'}
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 160 180" className="w-32 h-36" aria-hidden="true">
      {/* Matte Obsidian Supplement Canister */}
      <rect x="44" y="20" width="72" height="18" rx="3" fill="#27272A" stroke="#111113" strokeWidth="1.5" />
      <rect x="36" y="38" width="88" height="122" rx="8" fill="#111113" stroke="#09090B" strokeWidth="2" />
      <rect x="36" y="64" width="88" height="68" fill="#1C1C20" />
      <line x1="46" y1="64" x2="114" y2="64" stroke="#9B1C31" strokeWidth="2" />
      <text x="80" y="88" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800" letterSpacing="2">
        ATHLOTEX
      </text>
      <text x="80" y="103" textAnchor="middle" fill="#D4D4D8" fontSize="6.5" letterSpacing="1.2">
        {categorySlug.replace(/-/g, ' ').toUpperCase()}
      </text>
      <text x="80" y="120" textAnchor="middle" fill="#A1A1AA" fontSize="6.5" fontFamily="monospace">
        {weightLabel || 'LAB SERIES'}
      </text>
    </svg>
  );
};

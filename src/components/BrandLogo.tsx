import React from 'react';
import { OFFICIAL_LOGO_SRC } from '../lib/api';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  src?: string;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  src = OFFICIAL_LOGO_SRC,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 select-none ${
        className || 'w-32 h-9 sm:w-36 sm:h-10'
      }`}
    >
      <img
        src={src || OFFICIAL_LOGO_SRC}
        alt="ATHLOTEX"
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover object-center transition-opacity duration-200 ${
          variant === 'dark' ? 'invert mix-blend-screen' : 'mix-blend-multiply'
        }`}
      />
    </span>
  );
};

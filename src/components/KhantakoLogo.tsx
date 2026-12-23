import React from 'react';

interface KhantakoLogoProps {
  className?: string;
  showText?: boolean;
  variant?: 'badge' | 'icon';
}

/**
 * Official high-resolution UMKM KHANTAKO logo.
 */
export const KhantakoLogo: React.FC<KhantakoLogoProps> = ({
  className = 'h-12 w-auto',
  variant = 'badge',
}) => {
  return (
    <img
      src="/images/khantako-logo.png"
      alt="Logo Resmi UMKM Khantako"
      className={`${className} ${
        variant === 'icon' ? 'object-contain' : 'object-contain'
      }`}
    />
  );
};

'use client';

import React from 'react';
import { useSiteSettings } from '@/components/SiteSettingsContext';

interface LogoProps {
  className?: string;
  size?: number;
  src?: string;
  alt?: string;
}

export default function CTCLogo({ className = '', size = 96, src, alt }: LogoProps) {
  const { settings } = useSiteSettings();
  const logoSrc = src || settings?.logo_url || '/ctc-logo.png';
  const altText = alt || `${settings?.company_name || 'SLMS'} Logo`;

  return (
    <img
      src={logoSrc}
      alt={altText}
      crossOrigin={logoSrc.startsWith('data:') ? undefined : 'anonymous'}
      width={size}
      height={size}
      className={`object-contain aspect-square shrink-0 ${className}`}
      style={{ width: `${size}px`, height: `${size}px`, objectFit: 'contain', aspectRatio: '1 / 1' }}
    />
  );
}

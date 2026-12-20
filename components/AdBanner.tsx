'use client';

import React from 'react';

interface AdBannerProps {
  slotId?: string;
  format?: 'horizontal' | 'rectangle';
  className?: string;
}

export default function AdBanner(_props: AdBannerProps) {
  // Hidden until real AdSense ad units are configured; Auto Ads script remains active in layout.tsx
  return null;
}

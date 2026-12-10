'use client';

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

export default function LinkedInQr({ url, size = 150 }: { url: string; size?: number }) {
  return (
    <QRCodeSVG
      value={url}
      size={size}
      level="M"
      fgColor="#0F172A"
      bgColor="#FFFFFF"
      title="Scan to connect on LinkedIn"
    />
  );
}

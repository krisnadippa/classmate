'use client';

import React from 'react';
import { encodeCode128B } from '@/lib/barcode';

export function BarcodeSvg({
  value,
  height = 46,
  className = '',
}: {
  value: string;
  height?: number;
  className?: string;
}) {
  const { totalWidth, bars } = encodeCode128B(value);

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <svg
        viewBox={`0 0 ${totalWidth} ${height}`}
        className="w-full h-11 bg-white"
        preserveAspectRatio="none"
        aria-label={`Barcode ${value}`}
      >
        <rect x="0" y="0" width={totalWidth} height={height} fill="#ffffff" />
        {bars.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y={0}
            width={bar.width}
            height={height}
            fill="#0f172a"
          />
        ))}
      </svg>
      <span className="font-mono text-[11px] font-bold tracking-[0.22em] text-slate-800 mt-1">
        {value}
      </span>
    </div>
  );
}

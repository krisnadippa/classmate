'use client';

import React from 'react';
import { encodeCode128B } from '@/lib/barcode';

export function BarcodeSvg({
  value,
  height = 42,
  compact = false,
  className = '',
}: {
  value: string;
  height?: number;
  compact?: boolean;
  className?: string;
}) {
  const { totalWidth, bars } = encodeCode128B(value);

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <svg
        viewBox={`0 0 ${totalWidth} ${height}`}
        style={{ height: `${height}px` }}
        className="w-full bg-white"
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
      <span
        className={`font-mono font-bold text-slate-800 leading-none ${
          compact ? 'text-[8px] tracking-[0.18em] mt-0.5' : 'text-[11px] tracking-[0.22em] mt-1'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

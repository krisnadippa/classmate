'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Smartphone } from 'lucide-react';
import { usePondok } from './PondokProvider';

export function WaliShell({ children }: { children: React.ReactNode }) {
  const { db } = usePondok();

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-[#F8FAFC] print:h-auto print:overflow-visible">
      {/* Fixed Topbar */}
      <header className="no-print h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between shrink-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-600/20 shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-[15px] leading-tight truncate">
                Portal Wali Santri
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-semibold border border-indigo-200/70">
                <ShieldCheck className="w-3 h-3" />
                Live Report
              </span>
            </div>
            <div
              suppressHydrationWarning
              className="text-[11px] text-slate-400 font-medium truncate"
            >
              {db?.settings.namaPondok ?? 'Memuat data pondok...'}
            </div>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 hover:text-slate-900 transition-colors shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Kembali ke Admin Pondok</span>
          <span className="sm:hidden">Admin</span>
        </Link>
      </header>

      {/* Scrollable Content */}
      <main className="flex-1 overflow-y-auto print:overflow-visible">
        <div className="p-4 sm:p-6 max-w-6xl w-full mx-auto">{children}</div>
      </main>
    </div>
  );
}

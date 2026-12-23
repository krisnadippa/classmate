'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Store,
  ScanBarcode,
  Package,
  ReceiptText,
  Menu,
  ArrowLeft,
} from 'lucide-react';
import { usePondok } from './PondokProvider';

const KANTIN_NAV_ITEMS = [
  {
    label: 'Kasir Scan Barcode',
    href: '/kantin',
    icon: ScanBarcode,
  },
  {
    label: 'Produk & Stok',
    href: '/kantin/produk',
    icon: Package,
  },
  {
    label: 'Riwayat Transaksi',
    href: '/kantin/riwayat',
    icon: ReceiptText,
  },
];

export function KantinShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { db } = usePondok();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="h-dvh overflow-hidden flex bg-[#F8FAFC] print:h-auto print:overflow-visible">
      {/* Fixed Kantin Sidebar */}
      <aside
        className={`no-print h-full bg-white border-r border-slate-200/80 flex flex-col justify-between transition-all duration-200 shrink-0 ${
          sidebarOpen ? 'w-64' : 'w-0 overflow-hidden border-r-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Kantin Brand */}
          <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-100 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shadow-emerald-600/20 shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-[15px] leading-tight truncate">
                Kantin POS
              </div>
              <div className="text-[11px] text-emerald-600 font-semibold truncate">
                Sistem Khusus Kantin
              </div>
            </div>
          </div>

          {/* Kantin-only Menu */}
          <div className="flex-1 overflow-y-auto no-scrollbar px-3 py-4">
            <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              MENU KANTIN
            </div>
            <nav className="space-y-1">
              {KANTIN_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors ${
                      active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        active ? 'text-emerald-600' : 'text-slate-400'
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Back to Pondok Admin */}
          <div className="p-3 border-t border-slate-100 shrink-0">
            <Link
              href="/"
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Kembali ke Admin Pondok</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area (only main scrolls) */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden print:h-auto print:overflow-visible">
        <header className="no-print h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
              title="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200/70">
                <Store className="w-3 h-3" />
                Mode Kantin
              </span>
              <span className="hidden sm:inline text-xs text-slate-400 font-medium">
                {db?.settings.namaPondok ?? 'Memuat...'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Admin Pondok
            </Link>
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 font-bold text-xs flex items-center justify-center">
                K
              </div>
              <div className="leading-tight hidden sm:block">
                <div className="text-[13px] font-semibold text-slate-800">Kasir Kantin</div>
                <div className="text-[11px] text-slate-400">Petugas POS</div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto print:overflow-visible">
          <div className="p-6 max-w-[1440px] w-full mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

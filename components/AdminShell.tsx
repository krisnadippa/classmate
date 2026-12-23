'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  Users,
  UserPlus,
  CalendarCheck2,
  IdCard,
  Wallet,
  Store,
  FileText,
  HeartPulse,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  Inbox,
  Smartphone,
  Settings,
  ChevronDown,
  ChevronRight,
  Menu,
  RotateCcw,
  Building2,
} from 'lucide-react';
import { usePondok } from './PondokProvider';
import { KantinShell } from './KantinShell';
import { WaliShell } from './WaliShell';

interface NavChild {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  key: string;
  label: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  children?: NavChild[];
}

const NAV_ITEMS: NavGroup[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    href: '/',
    icon: LayoutGrid,
  },
  {
    key: 'santri',
    label: 'Santri & Kartu',
    icon: Users,
    children: [
      { label: 'List Santri', href: '/santri', icon: Users },
      { label: 'Tambah Santri', href: '/santri/tambah', icon: UserPlus },
      { label: 'Absensi Santri', href: '/santri/absensi', icon: CalendarCheck2 },
      { label: 'Kartu Barcode', href: '/santri/kartu', icon: IdCard },
      { label: 'Top Up Saldo', href: '/santri/topup', icon: Wallet },
    ],
  },
  {
    key: 'syahriah',
    label: 'Tagihan Syahriah',
    href: '/syahriah',
    icon: FileText,
  },
  {
    key: 'kabar',
    label: 'Kabar Santri',
    href: '/kabar',
    icon: HeartPulse,
  },
  {
    key: 'sambang',
    label: 'Jadwal Sambang',
    icon: CalendarClock,
    children: [
      { label: 'Kalender Sambang', href: '/sambang', icon: CalendarDays },
      { label: 'Buat Sesi Sambang', href: '/sambang/buat', icon: CalendarPlus },
      { label: 'Permintaan Wali', href: '/sambang/permintaan', icon: Inbox },
    ],
  },
  {
    key: 'pengaturan',
    label: 'Pengaturan',
    href: '/pengaturan',
    icon: Settings,
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { db, runAction } = usePondok();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    santri: true,
    sambang: true,
  });

  if (pathname.startsWith('/kantin')) {
    return <KantinShell>{children}</KantinShell>;
  }
  if (pathname.startsWith('/wali')) {
    return <WaliShell>{children}</WaliShell>;
  }

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isRouteActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href;
  };

  const isGroupActive = (group: NavGroup) => {
    if (group.href) return isRouteActive(group.href);
    return group.children?.some((c) => isRouteActive(c.href)) ?? false;
  };

  return (
    <div className="h-dvh overflow-hidden flex bg-[#F8FAFC] print:h-auto print:overflow-visible">
      {/* Fixed Sidebar */}
      <aside
        className={`no-print h-full bg-white border-r border-slate-200/80 flex flex-col justify-between transition-all duration-200 shrink-0 ${
          sidebarOpen ? 'w-64' : 'w-0 overflow-hidden border-r-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Brand */}
          <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-100 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-600/20 shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-[15px] leading-tight truncate">
                PondokDigital
              </div>
              <div className="text-[11px] text-slate-400 font-medium truncate">
                Admin Panel
              </div>
            </div>
          </div>

          {/* Menu list */}
          <div className="flex-1 overflow-y-auto no-scrollbar px-3 py-4">
            <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              MENU
            </div>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const activeGroup = isGroupActive(item);

                if (item.href && !item.children) {
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors ${
                        activeGroup
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 ${
                          activeGroup ? 'text-blue-600' : 'text-slate-400'
                        }`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                }

                const isOpen = !!openGroups[item.key];
                return (
                  <div key={item.key} className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => toggleGroup(item.key)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors ${
                        activeGroup
                          ? 'bg-blue-50/70 text-blue-600'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon
                          className={`w-[18px] h-[18px] shrink-0 ${
                            activeGroup ? 'text-blue-600' : 'text-slate-400'
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      )}
                    </button>

                    {isOpen && item.children && (
                      <div className="ml-4 pl-3 border-l border-slate-200/80 space-y-0.5 py-1">
                        {item.children.map((child) => {
                          const ChildIcon = child.icon;
                          const childActive = isRouteActive(child.href);
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                                childActive
                                  ? 'bg-blue-50 text-blue-600'
                                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                              }`}
                            >
                              <ChildIcon
                                className={`w-4 h-4 shrink-0 ${
                                  childActive ? 'text-blue-600' : 'text-slate-400'
                                }`}
                              />
                              <span>{child.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Footer action */}
          <div className="p-3 border-t border-slate-100 space-y-1.5 shrink-0">
            <Link
              href="/kantin"
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors"
            >
              <Store className="w-4 h-4 shrink-0" />
              <span>Buka Sistem Kantin</span>
            </Link>
            <Link
              href="/wali"
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors"
            >
              <Smartphone className="w-4 h-4 shrink-0" />
              <span>Buka Portal Wali</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                if (confirm('Reset data ke kondisi awal (3 santri contoh)?')) {
                  await runAction('resetDemo');
                }
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Data Awal</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden print:h-auto print:overflow-visible">
        {/* Topbar */}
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
            <div className="hidden sm:block text-xs text-slate-400 font-medium">
              {db?.settings.namaPondok ?? 'Memuat...'}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/kantin"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition-colors"
            >
              <Store className="w-3.5 h-3.5" />
              Sistem Kantin POS
            </Link>
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center">
                A
              </div>
              <div className="leading-tight hidden sm:block">
                <div className="text-[13px] font-semibold text-slate-800">Admin Pondok</div>
                <div className="text-[11px] text-slate-400">Administrator</div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Body (only this scrolls) */}
        <main className="flex-1 overflow-y-auto print:overflow-visible">
          <div className="p-6 max-w-[1440px] w-full mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

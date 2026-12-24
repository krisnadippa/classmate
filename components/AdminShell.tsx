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
  BarChart3,
  Smartphone,
  Settings,
  ChevronDown,
  ChevronRight,
  Menu,
  RotateCcw,
  Building2,
  X,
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
      { label: 'Tambah Santri', href: '/santri/tambah', icon: UserPlus },
      { label: 'List Santri', href: '/santri', icon: Users },
      { label: 'Kartu Barcode', href: '/santri/kartu', icon: IdCard },
      { label: 'Top Up Saldo', href: '/santri/topup', icon: Wallet },
    ],
  },
  {
    key: 'absensi',
    label: 'Absensi Santri',
    href: '/santri/absensi',
    icon: CalendarCheck2,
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
    key: 'laporan',
    label: 'Report Keuangan',
    href: '/laporan',
    icon: BarChart3,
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
      {/* Fixed Desktop Sidebar (Full or Mini Icon Mode) */}
      <aside
        className={`no-print hidden md:flex h-full bg-white border-r border-slate-200/80 flex-col justify-between transition-all duration-200 shrink-0 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Brand */}
          <div
            className={`h-16 flex items-center border-b border-slate-100 shrink-0 ${
              sidebarOpen ? 'px-5 gap-3' : 'justify-center px-2'
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-600/20 shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <div className="font-bold text-slate-900 text-[15px] leading-tight truncate">
                  PondokDigital
                </div>
                <div className="text-[11px] text-slate-400 font-medium truncate">
                  Admin Panel
                </div>
              </div>
            )}
          </div>

          {/* Menu list */}
          <div className="flex-1 overflow-y-auto no-scrollbar px-3 py-4">
            {sidebarOpen && (
              <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                MENU
              </div>
            )}
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const activeGroup = isGroupActive(item);

                // Collapsed mini icon mode
                if (!sidebarOpen) {
                  const targetHref = item.href || item.children?.[0]?.href || '/';
                  return (
                    <Link
                      key={item.key}
                      href={targetHref}
                      title={item.label}
                      className={`flex items-center justify-center p-2.5 rounded-xl transition-colors ${
                        activeGroup
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 shrink-0 ${
                          activeGroup ? 'text-blue-600' : 'text-slate-400'
                        }`}
                      />
                    </Link>
                  );
                }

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
              title="Buka Sistem Kantin"
              className={`w-full flex items-center rounded-xl text-[13px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors ${
                sidebarOpen ? 'gap-2.5 px-3 py-2.5' : 'justify-center p-2.5'
              }`}
            >
              <Store className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Buka Sistem Kantin</span>}
            </Link>
            <Link
              href="/wali"
              title="Buka Portal Wali"
              className={`w-full flex items-center rounded-xl text-[13px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors ${
                sidebarOpen ? 'gap-2.5 px-3 py-2.5' : 'justify-center p-2.5'
              }`}
            >
              <Smartphone className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Buka Portal Wali</span>}
            </Link>
            <button
              type="button"
              title="Reset Data Awal"
              onClick={async () => {
                if (confirm('Reset data ke kondisi awal (3 santri contoh)?')) {
                  await runAction('resetDemo');
                }
              }}
              className={`w-full flex items-center rounded-xl text-[13px] font-medium text-rose-600 hover:bg-rose-50 transition-colors ${
                sidebarOpen ? 'gap-2.5 px-3 py-2.5' : 'justify-center p-2.5'
              }`}
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Reset Data Awal</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden print:h-auto print:overflow-visible">
        {/* Topbar */}
        <header className="no-print h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="hidden md:inline-flex p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
              title="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 md:hidden">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-900 text-sm">PondokDigital</span>
            </div>
            <div
              suppressHydrationWarning
              className="hidden md:block text-xs text-slate-400 font-medium"
            >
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
          <div className="p-4 sm:p-6 pb-24 md:pb-6 max-w-[1440px] w-full mx-auto print:p-0">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navbar */}
      <nav className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200/90 px-2 py-1.5 grid grid-cols-5 gap-1">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-semibold ${
            isRouteActive('/') ? 'text-blue-600 bg-blue-50/70' : 'text-slate-500'
          }`}
        >
          <LayoutGrid className="w-4 h-4 mb-0.5" />
          <span>Home</span>
        </Link>
        <Link
          href="/santri"
          className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-semibold ${
            pathname.startsWith('/santri') && pathname !== '/santri/absensi'
              ? 'text-blue-600 bg-blue-50/70'
              : 'text-slate-500'
          }`}
        >
          <Users className="w-4 h-4 mb-0.5" />
          <span>Santri</span>
        </Link>
        <Link
          href="/santri/absensi"
          className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-semibold ${
            isRouteActive('/santri/absensi') ? 'text-blue-600 bg-blue-50/70' : 'text-slate-500'
          }`}
        >
          <CalendarCheck2 className="w-4 h-4 mb-0.5" />
          <span>Absensi</span>
        </Link>
        <Link
          href="/laporan"
          className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-semibold ${
            pathname.startsWith('/laporan') ? 'text-blue-600 bg-blue-50/70' : 'text-slate-500'
          }`}
        >
          <BarChart3 className="w-4 h-4 mb-0.5" />
          <span>Report</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-semibold text-slate-500"
        >
          <Menu className="w-4 h-4 mb-0.5" />
          <span>Menu</span>
        </button>
      </nav>

      {/* Mobile Full Menu Drawer */}
      {mobileMenuOpen && (
        <div className="no-print md:hidden fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex items-end">
          <div className="bg-white w-full rounded-t-3xl max-h-[82dvh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <span className="font-bold text-slate-900 text-sm">Semua Menu Admin</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto p-4 space-y-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                if (item.href) {
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 text-slate-800 text-xs font-semibold"
                    >
                      <Icon className="w-4 h-4 text-blue-600" />
                      <span>{item.label}</span>
                    </Link>
                  );
                }
                return (
                  <div key={item.key} className="space-y-1 pt-1">
                    <div className="px-2 text-[11px] font-bold uppercase text-slate-400">
                      {item.label}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {item.children?.map((c) => {
                        const CIcon = c.icon;
                        return (
                          <Link
                            key={c.href}
                            href={c.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 text-slate-700 text-xs font-medium"
                          >
                            <CIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            <span className="truncate">{c.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
                <Link
                  href="/kantin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold"
                >
                  <Store className="w-4 h-4" />
                  Sistem Kantin
                </Link>
                <Link
                  href="/wali"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold"
                >
                  <Smartphone className="w-4 h-4" />
                  Portal Wali
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

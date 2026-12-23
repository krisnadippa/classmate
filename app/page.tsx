'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users,
  Wallet,
  ShoppingBag,
  CheckCircle2,
  Clock,
  CalendarClock,
  ArrowUpRight,
} from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatDateTimeID, formatRupiah } from '@/lib/format';

export default function DashboardPage() {
  const { db, loading } = usePondok();

  if (loading || !db) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 bg-slate-200 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 bg-white rounded-2xl border border-slate-200/80" />
          ))}
        </div>
      </div>
    );
  }

  const totalSantri = db.santri.length;
  const totalSaldo = db.santri.reduce((acc, s) => acc + s.saldo, 0);
  const totalBelanjaKantin = db.transaksiKantin.reduce((acc, t) => acc + t.total, 0);
  const syahriahLunasList = db.tagihanSyahriah.filter((t) => t.status === 'Lunas');
  const syahriahPendingList = db.tagihanSyahriah.filter((t) => t.status !== 'Lunas');
  const totalSyahriahLunas = syahriahLunasList.reduce((acc, t) => acc + t.totalTagihan, 0);
  const totalSyahriahPending = syahriahPendingList.reduce((acc, t) => acc + t.totalTagihan, 0);
  const totalBookingAktif = db.bookingSambang.filter((b) => b.status === 'Terjadwal' || b.status === 'Check-In').length;

  const target = db.settings.targetSyahriahBulanan || 1;
  const targetPct = Math.min(100, Math.round((totalSyahriahLunas / target) * 100));
  const sisaTarget = Math.max(0, target - totalSyahriahLunas);

  const todayFormatted = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Bar comparison metrics for visual chart
  const totalTopUp = db.topUpSaldo.reduce((acc, t) => acc + t.nominal, 0);
  const maxBar = Math.max(totalSyahriahLunas, totalSyahriahPending, totalTopUp, totalBelanjaKantin, 1);

  const bars = [
    { label: 'Syahriah Lunas', value: totalSyahriahLunas, color: 'bg-blue-600' },
    { label: 'Syahriah Pending', value: totalSyahriahPending, color: 'bg-amber-400' },
    { label: 'Top-Up Saldo', value: totalTopUp, color: 'bg-emerald-500' },
    { label: 'Belanja Kantin', value: totalBelanjaKantin, color: 'bg-rose-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-500">
            Selamat datang kembali, Admin {db.settings.namaPondok}
          </p>
        </div>
        <div className="text-xs font-medium text-slate-400">{todayFormatted}</div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
              Aktif
            </span>
          </div>
          <div className="text-xs text-slate-500">Total Santri</div>
          <div className="text-xl font-bold text-slate-900 mt-0.5">{totalSantri}</div>
          <div className="text-[11px] text-slate-400 mt-1">Terdaftar kartu</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
              Live
            </span>
          </div>
          <div className="text-xs text-slate-500">Total Saldo Santri</div>
          <div className="text-lg font-bold text-slate-900 mt-0.5">{formatRupiah(totalSaldo)}</div>
          <div className="text-[11px] text-slate-400 mt-1">Dompet uang saku</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600">
              {db.transaksiKantin.length} trx
            </span>
          </div>
          <div className="text-xs text-slate-500">Belanja Kantin</div>
          <div className="text-lg font-bold text-slate-900 mt-0.5">{formatRupiah(totalBelanjaKantin)}</div>
          <div className="text-[11px] text-slate-400 mt-1">Via scan barcode</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
              {syahriahLunasList.length} lunas
            </span>
          </div>
          <div className="text-xs text-slate-500">Syahriah Masuk</div>
          <div className="text-lg font-bold text-slate-900 mt-0.5">{formatRupiah(totalSyahriahLunas)}</div>
          <div className="text-[11px] text-slate-400 mt-1">Terbayar</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xs text-slate-500">Tagihan Pending</div>
          <div className="text-xl font-bold text-slate-900 mt-0.5">{syahriahPendingList.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">{formatRupiah(totalSyahriahPending)}</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
              <CalendarClock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xs text-slate-500">Jadwal Sambang</div>
          <div className="text-xl font-bold text-slate-900 mt-0.5">{totalBookingAktif}</div>
          <div className="text-[11px] text-slate-400 mt-1">Kunjungan terjadwal</div>
        </div>
      </div>

      {/* Middle Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">Ringkasan Arus Dana Pondok</h2>
              <p className="text-xs text-slate-400">
                Data real-time terhubung antar modul Syahriah, Top-Up, dan Kantin
              </p>
            </div>
            <Link
              href="/kantin"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Buka Kasir Kantin <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-52 flex items-end justify-around gap-6 pt-6 pb-2 border-b border-slate-100">
            {bars.map((b) => {
              const heightPct = Math.max(8, Math.round((b.value / maxBar) * 100));
              return (
                <div key={b.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div className="text-[11px] font-semibold text-slate-600 text-center">
                    {formatRupiah(b.value)}
                  </div>
                  <div className="w-full max-w-[64px] bg-slate-100 rounded-t-xl h-36 flex items-end overflow-hidden">
                    <div
                      className={`w-full ${b.color} rounded-t-xl transition-all duration-500`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-4 gap-6 pt-3">
            {bars.map((b) => (
              <div key={b.label} className="text-center text-xs font-medium text-slate-500">
                {b.label}
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Target Gauge */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Target Syahriah</h2>
              <p className="text-xs text-slate-400">Capaian bulan berjalan</p>
            </div>
            <Link
              href="/pengaturan"
              className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              Atur Target
            </Link>
          </div>

          <div className="my-6 flex flex-col items-center justify-center">
            <div className="relative w-44 h-24 overflow-hidden flex items-end justify-center">
              <div className="w-44 h-44 rounded-full border-[14px] border-slate-100 border-b-transparent border-r-transparent -rotate-45" />
              <svg viewBox="0 0 100 55" className="absolute inset-0 w-full h-full">
                <path
                  d="M 10 50 A 40 40 0 0 1 90 50"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path
                  d="M 10 50 A 40 40 0 0 1 90 50"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray="125.6"
                  strokeDashoffset={125.6 - (125.6 * targetPct) / 100}
                />
              </svg>
              <div className="relative z-10 text-center pb-1">
                <div className="text-2xl font-bold text-slate-900">{targetPct}%</div>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-2 text-center">
              Terkumpul <span className="font-semibold text-slate-700">{formatRupiah(totalSyahriahLunas)}</span> dari target{' '}
              <span className="font-semibold text-slate-700">{formatRupiah(target)}</span>
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center">
            <div>
              <div className="text-[11px] text-slate-400">Target</div>
              <div className="text-xs font-bold text-slate-800 mt-0.5">{formatRupiah(target)}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Terkumpul</div>
              <div className="text-xs font-bold text-emerald-600 mt-0.5">
                {formatRupiah(totalSyahriahLunas)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Sisa</div>
              <div className="text-xs font-bold text-blue-600 mt-0.5">{formatRupiah(sisaTarget)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Kantin Transactions */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Transaksi Kantin Terbaru</h2>
            <Link href="/kantin/riwayat" className="text-xs font-semibold text-blue-600 hover:underline">
              Lihat semua
            </Link>
          </div>
          {db.transaksiKantin.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">Belum ada transaksi kantin.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px]">
                    <th className="py-2 font-semibold">Kode</th>
                    <th className="py-2 font-semibold">Santri</th>
                    <th className="py-2 font-semibold">Total</th>
                    <th className="py-2 font-semibold">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {db.transaksiKantin.slice(0, 5).map((trx) => (
                    <tr key={trx.id}>
                      <td className="py-3 font-mono font-semibold text-slate-700">
                        {trx.kodeTransaksi}
                      </td>
                      <td className="py-3">
                        <div className="font-semibold text-slate-800">{trx.santriNama}</div>
                        <div className="text-[11px] text-slate-400">{trx.santriBarcode}</div>
                      </td>
                      <td className="py-3 font-bold text-rose-600">-{formatRupiah(trx.total)}</td>
                      <td className="py-3 text-slate-500">{formatDateTimeID(trx.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Syahriah Invoices */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Tagihan Syahriah Terbaru</h2>
            <Link href="/syahriah" className="text-xs font-semibold text-blue-600 hover:underline">
              Lihat semua
            </Link>
          </div>
          {db.tagihanSyahriah.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">Belum ada tagihan syahriah.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px]">
                    <th className="py-2 font-semibold">Invoice</th>
                    <th className="py-2 font-semibold">Santri</th>
                    <th className="py-2 font-semibold">Total</th>
                    <th className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {db.tagihanSyahriah.slice(0, 5).map((inv) => (
                    <tr key={inv.id}>
                      <td className="py-3 font-mono font-semibold text-slate-700">
                        {inv.kodeInvoice}
                      </td>
                      <td className="py-3">
                        <div className="font-semibold text-slate-800">{inv.santriNama}</div>
                        <div className="text-[11px] text-slate-400">{inv.bulan}</div>
                      </td>
                      <td className="py-3 font-bold text-slate-800">
                        {formatRupiah(inv.totalTagihan)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            inv.status === 'Lunas'
                              ? 'bg-emerald-50 text-emerald-700'
                              : inv.status === 'Terkirim'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

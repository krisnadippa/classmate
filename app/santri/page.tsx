'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { IdCard, Wallet, Eye, Search, UserPlus, CalendarCheck2 } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatRupiah } from '@/lib/format';

export default function SantriPage() {
  const { db, loading } = usePondok();
  const [searchSantri, setSearchSantri] = useState('');

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat list santri...</div>;
  }

  const filteredSantri = db.santri.filter((s) => {
    const q = searchSantri.trim().toLowerCase();
    if (!q) return true;
    return (
      s.nama.toLowerCase().includes(q) ||
      s.nis.toLowerCase().includes(q) ||
      s.barcode.toLowerCase().includes(q) ||
      s.kamar.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">List Santri</h1>
          <p className="text-sm text-slate-500">
            Daftar seluruh santri, ringkasan kehadiran, saldo uang saku, dan akses kartu barcode
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/santri/absensi"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
          >
            <CalendarCheck2 className="w-4 h-4 text-emerald-600" />
            Absensi Santri
          </Link>
          <Link
            href="/santri/topup"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
          >
            <Wallet className="w-4 h-4 text-blue-600" />
            Top Up Saldo
          </Link>
          <Link
            href="/santri/tambah"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <UserPlus className="w-4 h-4" />
            Tambah Santri
          </Link>
        </div>
      </div>

      {/* Tabel List Santri */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Daftar Santri Terdaftar ({filteredSantri.length})
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchSantri}
              onChange={(e) => setSearchSantri(e.target.value)}
              placeholder="Cari nama, NIS, barcode..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px]">
                <th className="py-2.5 font-semibold">Santri</th>
                <th className="py-2.5 font-semibold">Barcode Kartu</th>
                <th className="py-2.5 font-semibold">Asrama / Kelas</th>
                <th className="py-2.5 font-semibold">Kehadiran</th>
                <th className="py-2.5 font-semibold">Saldo Aktif</th>
                <th className="py-2.5 font-semibold">Limit/Hari</th>
                <th className="py-2.5 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSantri.map((s) => {
                const absenList = (db.absensiSantri || []).filter((a) => a.santriId === s.id);
                const hadirCount = absenList.filter((a) => a.status === 'Hadir').length;
                return (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5">
                      <Link
                        href={`/santri/${s.id}`}
                        className="font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                      >
                        {s.nama}
                      </Link>
                      <div className="text-[11px] text-slate-400">NIS: {s.nis}</div>
                    </td>
                    <td className="py-3.5 font-mono font-bold text-blue-600">{s.barcode}</td>
                    <td className="py-3.5">
                      <div className="text-slate-700">{s.asrama}</div>
                      <div className="text-[11px] text-slate-400">
                        {s.kamar} · Kelas {s.kelas}
                      </div>
                    </td>
                    <td className="py-3.5">
                      <span className="inline-flex px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                        {hadirCount}× Hadir
                      </span>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        dari {absenList.length} catatan
                      </div>
                    </td>
                    <td className="py-3.5 font-bold text-emerald-600">{formatRupiah(s.saldo)}</td>
                    <td className="py-3.5 text-slate-600">{formatRupiah(s.limitHarian)}</td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/santri/${s.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Detail
                        </Link>
                        <Link
                          href={`/santri/kartu?id=${s.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 font-semibold hover:bg-blue-100"
                        >
                          <IdCard className="w-3.5 h-3.5" />
                          Kartu
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

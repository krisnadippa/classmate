'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  IdCard,
  Wallet,
  Eye,
  Search,
  UserPlus,
  CalendarCheck2,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { formatRupiah } from '@/lib/format';
import { Santri } from '@/lib/types';

export default function SantriPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [searchSantri, setSearchSantri] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Santri | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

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

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setFeedback(null);
    const res = await runAction('deleteSantri', { santriId: deleteTarget.id });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Gagal menghapus data santri.' });
    } else {
      setFeedback({ type: 'ok', text: `Data santri "${deleteTarget.nama}" berhasil dihapus.` });
    }
    setDeleteTarget(null);
  };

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

      {feedback && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-medium ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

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
        {/* Mobile Card List */}
        <div className="md:hidden space-y-3">
          {filteredSantri.map((s) => {
            const absenList = (db.absensiSantri || []).filter((a) => a.santriId === s.id);
            const hadirCount = absenList.filter((a) => a.status === 'Hadir').length;
            return (
              <div
                key={s.id}
                className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/santri/${s.id}`}
                      className="text-sm font-bold text-slate-900 hover:text-blue-600"
                    >
                      {s.nama}
                    </Link>
                    <div className="text-[11px] font-mono text-slate-500">
                      NIS {s.nis} · {s.barcode}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {s.asrama} · {s.kamar} · Kelas {s.kelas}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold shrink-0">
                    {hadirCount}× Hadir
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-y border-slate-200/70">
                  <div>
                    <div className="text-[10px] text-slate-400">Saldo Aktif</div>
                    <div className="font-bold text-emerald-600 text-sm">
                      {formatRupiah(s.saldo)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400">Limit / Hari</div>
                    <div className="font-semibold text-slate-700">
                      {formatRupiah(s.limitHarian)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  <Link
                    href={`/santri/${s.id}`}
                    className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Detail
                  </Link>
                  <Link
                    href={`/santri/${s.id}/edit`}
                    className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 font-semibold"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <Link
                    href={`/santri/kartu?id=${s.id}`}
                    className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 font-semibold"
                  >
                    <IdCard className="w-3.5 h-3.5" />
                    Kartu
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(s)}
                    className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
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
                          href={`/santri/${s.id}/edit`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 font-semibold hover:bg-amber-100"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </Link>
                        <Link
                          href={`/santri/kartu?id=${s.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 font-semibold hover:bg-blue-100"
                        >
                          <IdCard className="w-3.5 h-3.5" />
                          Kartu
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 font-semibold hover:bg-rose-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        variant="danger"
        title="Hapus Data Santri?"
        message={`Apakah Anda yakin ingin menghapus data santri "${deleteTarget?.nama}" (NIS ${deleteTarget?.nis})? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Ya, Hapus Santri"
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

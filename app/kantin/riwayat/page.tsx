'use client';

import React from 'react';
import { ReceiptText } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatDateTimeID, formatRupiah } from '@/lib/format';

export default function RiwayatKantinPage() {
  const { db, loading } = usePondok();

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat riwayat transaksi...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Riwayat Transaksi Kantin</h1>
        <p className="text-sm text-slate-500">
          Semua transaksi scan barcode kartu santri tercatat otomatis di sini dan di Portal Wali
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <ReceiptText className="w-4 h-4 text-blue-600" />
          <h2 className="text-base font-bold text-slate-900">
            Log Transaksi ({db.transaksiKantin.length})
          </h2>
        </div>

        {/* Mobile Card List */}
        <div className="md:hidden space-y-3">
          {db.transaksiKantin.map((t) => (
            <div
              key={t.id}
              className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-2.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-slate-700">{t.kodeTransaksi}</span>
                <span className="text-[11px] text-slate-400">{formatDateTimeID(t.createdAt)}</span>
              </div>
              <div>
                <div className="font-bold text-slate-900 text-sm">{t.santriNama}</div>
                <div className="text-[11px] font-mono text-slate-400">{t.santriBarcode}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-slate-100 text-slate-600">
                {t.items.map((i) => `${i.nama} (${i.qty}×)`).join(', ')}
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-500">
                  Saldo: {formatRupiah(t.saldoSebelum)} →{' '}
                  <strong className="text-emerald-600">{formatRupiah(t.saldoSesudah)}</strong>
                </span>
                <span className="font-bold text-rose-600 text-sm">-{formatRupiah(t.total)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px]">
                <th className="py-2 font-semibold">Kode</th>
                <th className="py-2 font-semibold">Santri & Kartu</th>
                <th className="py-2 font-semibold">Detail Item</th>
                <th className="py-2 font-semibold">Total</th>
                <th className="py-2 font-semibold">Saldo Sebelum → Sesudah</th>
                <th className="py-2 font-semibold">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.transaksiKantin.map((t) => (
                <tr key={t.id}>
                  <td className="py-3 font-mono font-semibold text-slate-700">
                    {t.kodeTransaksi}
                  </td>
                  <td className="py-3">
                    <div className="font-semibold text-slate-900">{t.santriNama}</div>
                    <div className="text-[11px] font-mono text-slate-400">{t.santriBarcode}</div>
                  </td>
                  <td className="py-3 text-slate-600">
                    {t.items.map((i) => `${i.nama} (${i.qty}x)`).join(', ')}
                  </td>
                  <td className="py-3 font-bold text-rose-600">-{formatRupiah(t.total)}</td>
                  <td className="py-3 text-slate-600">
                    {formatRupiah(t.saldoSebelum)} →{' '}
                    <span className="font-bold text-emerald-600">
                      {formatRupiah(t.saldoSesudah)}
                    </span>
                  </td>
                  <td className="py-3 text-slate-500">{formatDateTimeID(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

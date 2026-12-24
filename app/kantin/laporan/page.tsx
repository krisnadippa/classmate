'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  Send,
  CheckCircle2,
  AlertCircle,
  Wallet,
  ReceiptText,
  Clock,
} from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { formatDateID, formatDateTimeID, formatRupiah } from '@/lib/format';

export default function LaporanKantinPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [catatan, setCatatan] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat laporan kantin...</div>;
  }

  const tagihanKantin = db.tagihanKantin || [];
  const totalPenjualan = db.transaksiKantin.reduce((acc, t) => acc + t.total, 0);
  const totalSudahDitagih = tagihanKantin.reduce((acc, k) => acc + k.nominal, 0);
  const totalSudahDibayar = tagihanKantin
    .filter((k) => k.status === 'Dibayar')
    .reduce((acc, k) => acc + k.nominal, 0);
  const sisaBelumDitagih = Math.max(0, totalPenjualan - totalSudahDitagih);

  const handleConfirmClaim = async () => {
    setFeedback(null);
    const res = await runAction('createTagihanKantin', { catatan });
    setConfirmOpen(false);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Gagal mengajukan penagihan.' });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Penagihan sebesar ${formatRupiah(
        sisaBelumDitagih
      )} berhasil dikirim ke Admin Pondok!`,
    });
    setCatatan('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Laporan &amp; Penagihan ke Admin</h1>
        <p className="text-sm text-slate-500">
          Rekap penjualan kartu santri dan ajukan pencairan dana penjualan kantin ke Bendahara/Admin Pondok
        </p>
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

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">Total Penjualan POS</span>
            <BarChart3 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-xl font-bold text-slate-900">{formatRupiah(totalPenjualan)}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Dari {db.transaksiKantin.length} transaksi barcode
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">Sudah Dicairkan Admin</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-bold text-emerald-600">
            {formatRupiah(totalSudahDibayar)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Diterima dari bendahara</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">Menunggu Pencairan</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl font-bold text-amber-600">
            {formatRupiah(Math.max(0, totalSudahDitagih - totalSudahDibayar))}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Tagihan berstatus Diajukan</div>
        </div>

        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-emerald-100">Siap Ditagih ke Admin</span>
            <Wallet className="w-4 h-4 text-emerald-100" />
          </div>
          <div className="text-xl font-bold">{formatRupiah(sisaBelumDitagih)}</div>
          <div className="text-[11px] text-emerald-100 mt-1">Saldo penjualan belum diklaim</div>
        </div>
      </div>

      {/* Claim Action Box */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex-1 space-y-1.5">
          <h2 className="text-base font-bold text-slate-900">
            Ajukan Penagihan Dana ke Admin Pondok
          </h2>
          <p className="text-xs text-slate-500">
            Karena santri membayar menggunakan saldo kartu, seluruh uang tunai berada di Admin/Bendahara. Klik tombol di kanan untuk menagih sisa dana{' '}
            <strong className="text-emerald-700">{formatRupiah(sisaBelumDitagih)}</strong>.
          </p>
          <input
            type="text"
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Catatan penagihan (opsional, misal: Setoran penjualan minggu ke-4)"
            className="w-full mt-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
          />
        </div>
        <button
          type="button"
          disabled={busy || sisaBelumDitagih <= 0}
          onClick={() => setConfirmOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 shrink-0"
        >
          <Send className="w-4 h-4" />
          Tagih {formatRupiah(sisaBelumDitagih)} ke Admin
        </button>
      </div>

      {/* Claim History */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <ReceiptText className="w-4 h-4 text-emerald-600" />
          <h2 className="text-base font-bold text-slate-900">
            Riwayat Penagihan ke Admin ({tagihanKantin.length})
          </h2>
        </div>

        {tagihanKantin.length === 0 ? (
          <div className="py-8 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-400">
            Belum ada riwayat penagihan ke Admin Pondok.
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden space-y-3">
              {tagihanKantin.map((k) => (
                <div
                  key={k.id}
                  className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-slate-700">{k.kodeKlaim}</span>
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        k.status === 'Dibayar'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {k.status}
                    </span>
                  </div>
                  <div className="text-slate-700 font-medium">{k.catatan}</div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/70">
                    <span className="text-[11px] text-slate-400">
                      {formatDateID(k.tanggal)}
                      {k.paidAt ? ` · Dibayar ${formatDateTimeID(k.paidAt)}` : ''}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {formatRupiah(k.nominal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px]">
                  <th className="py-2.5 font-semibold">Kode Klaim</th>
                  <th className="py-2.5 font-semibold">Tanggal</th>
                  <th className="py-2.5 font-semibold">Catatan</th>
                  <th className="py-2.5 font-semibold">Nominal</th>
                  <th className="py-2.5 font-semibold">Status</th>
                  <th className="py-2.5 font-semibold">Waktu Dibayar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tagihanKantin.map((k) => (
                  <tr key={k.id}>
                    <td className="py-3 font-mono font-semibold text-slate-700">{k.kodeKlaim}</td>
                    <td className="py-3 text-slate-600">{formatDateID(k.tanggal)}</td>
                    <td className="py-3 text-slate-700">{k.catatan}</td>
                    <td className="py-3 font-bold text-slate-900">{formatRupiah(k.nominal)}</td>
                    <td className="py-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          k.status === 'Dibayar'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {k.status}
                      </span>
                    </td>
                    <td className="py-3 text-slate-500">
                      {k.paidAt ? formatDateTimeID(k.paidAt) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Ajukan Penagihan ke Admin?"
        message={`Ajukan penagihan pencairan dana penjualan kantin sebesar ${formatRupiah(
          sisaBelumDitagih
        )} ke Admin Pondok?`}
        confirmLabel="Ya, Kirim Tagihan"
        busy={busy}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmClaim}
      />
    </div>
  );
}

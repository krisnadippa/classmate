'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Store,
  Wallet,
  Download,
  Receipt,
  X,
} from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { formatDateID, formatDateTimeID, formatRupiah } from '@/lib/format';
import { PengeluaranPondok, TagihanKantin } from '@/lib/types';

export default function ReportKeuanganPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PengeluaranPondok | null>(null);
  const [payClaimTarget, setPayClaimTarget] = useState<TagihanKantin | null>(null);
  const [notaPreview, setNotaPreview] = useState<PengeluaranPondok | null>(null);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat report keuangan...</div>;
  }

  const syahriahLunas = db.tagihanSyahriah.filter((t) => t.status === 'Lunas');
  const totalSyahriah = syahriahLunas.reduce((acc, t) => acc + t.totalTagihan, 0);
  const totalTopUp = db.topUpSaldo.reduce((acc, t) => acc + t.nominal, 0);
  const totalPemasukan = totalSyahriah + totalTopUp;

  const pengeluaranList = db.pengeluaran || [];
  const totalPengeluaran = pengeluaranList.reduce((acc, e) => acc + e.nominal, 0);
  const kasBersih = totalPemasukan - totalPengeluaran;

  const tagihanKantinList = db.tagihanKantin || [];
  const pendingKantin = tagihanKantinList.filter((k) => k.status === 'Diajukan');
  const totalPendingKantin = pendingKantin.reduce((acc, k) => acc + k.nominal, 0);

  const handleConfirmDeletePengeluaran = async () => {
    if (!deleteTarget) return;
    setFeedback(null);
    const res = await runAction('deletePengeluaran', { pengeluaranId: deleteTarget.id });
    setDeleteTarget(null);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Gagal menghapus pengeluaran.' });
      return;
    }
    setFeedback({ type: 'ok', text: `Pengeluaran "${deleteTarget.keterangan}" dihapus.` });
  };

  const handleConfirmPayKantin = async () => {
    if (!payClaimTarget) return;
    setFeedback(null);
    const res = await runAction('payTagihanKantin', { klaimId: payClaimTarget.id });
    setPayClaimTarget(null);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Gagal mencairkan tagihan kantin.' });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Tagihan kantin ${payClaimTarget.kodeKlaim} (${formatRupiah(
        payClaimTarget.nominal
      )}) dibayar & otomatis tercatat di Pengeluaran.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Screen UI (hidden on print/PDF) */}
      <div className="no-print space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Report Keuangan Pondok</h1>
          <p className="text-sm text-slate-500">
            Rekap terpusat pemasukan (Syahriah &amp; Top Up), pengeluaran pondok, dan penagihan pencairan dari Kantin POS
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
          >
            <Download className="w-4 h-4 text-blue-600" />
            Download Laporan (PDF)
          </button>
          <Link
            href="/laporan/pengeluaran/tambah"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
          >
            <Plus className="w-4 h-4" />
            Input Pengeluaran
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

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">Total Pemasukan</span>
            <ArrowDownCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-bold text-emerald-600">{formatRupiah(totalPemasukan)}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Syahriah ({formatRupiah(totalSyahriah)}) + Top Up ({formatRupiah(totalTopUp)})
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">Total Pengeluaran</span>
            <ArrowUpCircle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-xl font-bold text-rose-600">{formatRupiah(totalPengeluaran)}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            {pengeluaranList.length} catatan pengeluaran
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">Kas Bersih Pondok</span>
            <Wallet className="w-4 h-4 text-blue-600" />
          </div>
          <div
            className={`text-xl font-bold ${kasBersih < 0 ? 'text-rose-600' : 'text-slate-900'}`}
          >
            {formatRupiah(kasBersih)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Pemasukan dikurangi pengeluaran</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">Tagihan Kantin Pending</span>
            <Store className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl font-bold text-amber-600">
            {formatRupiah(totalPendingKantin)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {pendingKantin.length} pengajuan dari Kantin POS
          </div>
        </div>
      </div>

      {/* Kantin Settlement Claims */}
      <div className="bg-white rounded-2xl border border-amber-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-amber-600" />
            <h2 className="text-base font-bold text-slate-900">
              Tagihan Pencairan Dana dari Kantin ({tagihanKantinList.length})
            </h2>
          </div>
        </div>

        {tagihanKantinList.length === 0 ? (
          <div className="py-6 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-400">
            Belum ada penagihan dana dari Kantin POS.
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden space-y-3">
              {tagihanKantinList.map((k) => (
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
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                    <div>
                      <div className="font-bold text-slate-900 text-sm">
                        {formatRupiah(k.nominal)}
                      </div>
                      <div className="text-[11px] text-slate-400">{formatDateID(k.tanggal)}</div>
                    </div>
                    {k.status === 'Diajukan' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setPayClaimTarget(k)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Cairkan
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px]">
                  <th className="py-2 font-semibold">Kode Klaim</th>
                  <th className="py-2 font-semibold">Tanggal</th>
                  <th className="py-2 font-semibold">Catatan Kantin</th>
                  <th className="py-2 font-semibold">Nominal</th>
                  <th className="py-2 font-semibold">Status</th>
                  <th className="py-2 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tagihanKantinList.map((k) => (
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
                    <td className="py-3 text-right">
                      {k.status === 'Diajukan' ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setPayClaimTarget(k)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Bayar &amp; Cairkan
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          Dibayar {k.paidAt ? formatDateTimeID(k.paidAt) : ''}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {/* List Pengeluaran (khusus laporan) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900">
            Riwayat Pengeluaran ({pengeluaranList.length})
          </h2>
          <Link
            href="/laporan/pengeluaran/tambah"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Pengeluaran
          </Link>
        </div>

        {pengeluaranList.length === 0 ? (
          <div className="py-8 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-400">
            Belum ada data pengeluaran tercatat.
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden space-y-3">
              {pengeluaranList.map((e) => (
                <div
                  key={e.id}
                  className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-slate-600">{e.kode}</span>
                    <span className="text-[11px] text-slate-400">{formatDateID(e.tanggal)}</span>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{e.keterangan}</div>
                    <div className="text-[11px] text-slate-500">{e.kategori}</div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                    <span className="font-bold text-rose-600 text-sm">
                      -{formatRupiah(e.nominal)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {e.buktiNotaUrl && (
                        <button
                          type="button"
                          onClick={() => setNotaPreview(e)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 font-semibold"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          Nota
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(e)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px]">
                  <th className="py-2 font-semibold">Tanggal</th>
                  <th className="py-2 font-semibold">Kategori &amp; Keterangan</th>
                  <th className="py-2 font-semibold">Bukti Nota</th>
                  <th className="py-2 font-semibold">Nominal</th>
                  <th className="py-2 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pengeluaranList.map((e) => (
                  <tr key={e.id}>
                    <td className="py-3 text-slate-600">{formatDateID(e.tanggal)}</td>
                    <td className="py-3">
                      <div className="font-semibold text-slate-900">{e.keterangan}</div>
                      <div className="text-[11px] text-slate-400">
                        {e.kode} · {e.kategori}
                      </div>
                    </td>
                    <td className="py-3">
                      {e.buktiNotaUrl ? (
                        <button
                          type="button"
                          onClick={() => setNotaPreview(e)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 font-semibold hover:bg-blue-100"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          Lihat Nota
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Tanpa nota</span>
                      )}
                    </td>
                    <td className="py-3 font-bold text-rose-600">-{formatRupiah(e.nominal)}</td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(e)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 font-semibold hover:bg-rose-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {/* Pemasukan Detail: Syahriah Lunas & Top Up */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900">
            Pemasukan Pembayaran Syahriah ({syahriahLunas.length})
          </h3>
          {syahriahLunas.length === 0 ? (
            <p className="text-xs text-slate-400">Belum ada pembayaran syahriah lunas.</p>
          ) : (
            <div className="space-y-2">
              {syahriahLunas.slice(0, 8).map((inv) => (
                <div
                  key={inv.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-900">{inv.santriNama}</div>
                    <div className="text-[11px] text-slate-400">
                      {inv.kodeInvoice} · {inv.bulan}
                    </div>
                  </div>
                  <span className="font-bold text-emerald-600">
                    +{formatRupiah(inv.totalTagihan)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900">
            Pemasukan Top Up Saldo ({db.topUpSaldo.length})
          </h3>
          {db.topUpSaldo.length === 0 ? (
            <p className="text-xs text-slate-400">Belum ada top up saldo.</p>
          ) : (
            <div className="space-y-2">
              {db.topUpSaldo.slice(0, 8).map((top) => (
                <div
                  key={top.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-900">{top.santriNama}</div>
                    <div className="text-[11px] text-slate-400">
                      {top.kodeTopUp} · {top.metode}
                    </div>
                  </div>
                  <span className="font-bold text-emerald-600">+{formatRupiah(top.nominal)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        variant="danger"
        title="Hapus Data Pengeluaran?"
        message={`Apakah Anda yakin ingin menghapus catatan pengeluaran "${deleteTarget?.keterangan}" (${formatRupiah(
          deleteTarget?.nominal || 0
        )})?`}
        confirmLabel="Ya, Hapus"
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDeletePengeluaran}
      />

      <ConfirmDialog
        open={payClaimTarget !== null}
        title="Bayar & Cairkan Tagihan Kantin?"
        message={`Konfirmasi pencairan dana sebesar ${formatRupiah(
          payClaimTarget?.nominal || 0
        )} untuk ${payClaimTarget?.kodeKlaim}. Nominal ini otomatis tercatat di Pengeluaran Pondok.`}
        confirmLabel="Ya, Cairkan Dana"
        busy={busy}
        onCancel={() => setPayClaimTarget(null)}
        onConfirm={handleConfirmPayKantin}
      />

      {/* Modal Preview Bukti Nota */}
      {notaPreview && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Bukti Nota Pengeluaran ({notaPreview.kode})
                </h3>
                <p className="text-[11px] text-slate-500">
                  {notaPreview.keterangan} · {formatRupiah(notaPreview.nominal)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNotaPreview(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 bg-slate-50 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={notaPreview.buktiNotaUrl}
                alt={`Nota ${notaPreview.kode}`}
                className="max-h-[65vh] w-auto rounded-xl border border-slate-200 bg-white"
              />
            </div>
          </div>
        </div>
      )}
      </div>

      {/* Formal 2-Page Print/PDF Template (Page 1: Pemasukan, Page 2: Pengeluaran) */}
      <div className="print-only text-slate-900 text-xs">
        {/* HALAMAN 1: KHUSUS PEMASUKAN */}
        <section className="print-page space-y-5">
          <div className="border-b-2 border-slate-900 pb-3 flex items-start justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
                Laporan Keuangan Resmi — Halaman 1 / 2
              </div>
              <h1 className="text-xl font-bold text-slate-900 mt-0.5">
                {db.settings.namaPondok}
              </h1>
              <p className="text-[11px] text-slate-600">{db.settings.alamatPondok}</p>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold uppercase text-emerald-700">
                Laporan Pemasukan
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Dicetak: {formatDateID(new Date().toISOString())}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-lg border border-slate-300">
              <div className="text-[10px] uppercase text-slate-500 font-semibold">
                Pemasukan Syahriah
              </div>
              <div className="text-sm font-bold mt-0.5">{formatRupiah(totalSyahriah)}</div>
            </div>
            <div className="p-3 rounded-lg border border-slate-300">
              <div className="text-[10px] uppercase text-slate-500 font-semibold">
                Pemasukan Top Up Saldo
              </div>
              <div className="text-sm font-bold mt-0.5">{formatRupiah(totalTopUp)}</div>
            </div>
            <div className="p-3 rounded-lg border border-emerald-600 bg-emerald-50">
              <div className="text-[10px] uppercase text-emerald-800 font-semibold">
                Total Pemasukan
              </div>
              <div className="text-sm font-bold text-emerald-800 mt-0.5">
                {formatRupiah(totalPemasukan)}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              A. Rincian Pembayaran Syahriah Lunas ({syahriahLunas.length})
            </h2>
            <table className="w-full border-collapse border border-slate-300 text-[11px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">No</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Kode Invoice</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Nama Santri</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Periode</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Metode</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody>
                {syahriahLunas.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="border border-slate-300 px-2.5 py-3 text-center text-slate-400">
                      Belum ada pembayaran syahriah lunas.
                    </td>
                  </tr>
                ) : (
                  syahriahLunas.map((inv, idx) => (
                    <tr key={inv.id}>
                      <td className="border border-slate-300 px-2.5 py-1.5">{idx + 1}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{inv.kodeInvoice}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5 font-semibold">{inv.santriNama}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{inv.bulan}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{inv.metodeBayar || 'QRIS'}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5 text-right font-semibold">
                        {formatRupiah(inv.totalTagihan)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              B. Rincian Top Up Saldo Santri ({db.topUpSaldo.length})
            </h2>
            <table className="w-full border-collapse border border-slate-300 text-[11px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">No</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Kode Top Up</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Nama Santri</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Metode</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Tanggal</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody>
                {db.topUpSaldo.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="border border-slate-300 px-2.5 py-3 text-center text-slate-400">
                      Belum ada transaksi top up saldo.
                    </td>
                  </tr>
                ) : (
                  db.topUpSaldo.map((top, idx) => (
                    <tr key={top.id}>
                      <td className="border border-slate-300 px-2.5 py-1.5">{idx + 1}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{top.kodeTopUp}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5 font-semibold">{top.santriNama}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{top.metode}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{formatDateID(top.createdAt)}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5 text-right font-semibold">
                        {formatRupiah(top.nominal)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* HALAMAN 2: KHUSUS PENGELUARAN */}
        <section className="print-page space-y-5">
          <div className="border-b-2 border-slate-900 pb-3 flex items-start justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
                Laporan Keuangan Resmi — Halaman 2 / 2
              </div>
              <h1 className="text-xl font-bold text-slate-900 mt-0.5">
                {db.settings.namaPondok}
              </h1>
              <p className="text-[11px] text-slate-600">{db.settings.alamatPondok}</p>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold uppercase text-rose-700">
                Laporan Pengeluaran
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Dicetak: {formatDateID(new Date().toISOString())}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-lg border border-slate-300">
              <div className="text-[10px] uppercase text-slate-500 font-semibold">
                Total Pemasukan
              </div>
              <div className="text-sm font-bold mt-0.5">{formatRupiah(totalPemasukan)}</div>
            </div>
            <div className="p-3 rounded-lg border border-rose-600 bg-rose-50">
              <div className="text-[10px] uppercase text-rose-800 font-semibold">
                Total Pengeluaran
              </div>
              <div className="text-sm font-bold text-rose-800 mt-0.5">
                {formatRupiah(totalPengeluaran)}
              </div>
            </div>
            <div className="p-3 rounded-lg border border-slate-800 bg-slate-50">
              <div className="text-[10px] uppercase text-slate-700 font-semibold">
                Saldo Kas Bersih
              </div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">
                {formatRupiah(kasBersih)}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Rincian Pengeluaran Pondok ({pengeluaranList.length})
            </h2>
            <table className="w-full border-collapse border border-slate-300 text-[11px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">No</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Kode</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Tanggal</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Kategori</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Keterangan</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody>
                {pengeluaranList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="border border-slate-300 px-2.5 py-3 text-center text-slate-400">
                      Belum ada catatan pengeluaran pondok.
                    </td>
                  </tr>
                ) : (
                  pengeluaranList.map((e, idx) => (
                    <tr key={e.id}>
                      <td className="border border-slate-300 px-2.5 py-1.5">{idx + 1}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5 font-mono">{e.kode}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{formatDateID(e.tanggal)}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{e.kategori}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5 font-semibold">{e.keterangan}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5 text-right font-semibold">
                        {formatRupiah(e.nominal)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 font-bold">
                  <td colSpan={5} className="border border-slate-300 px-2.5 py-2 text-right">
                    TOTAL PENGELUARAN
                  </td>
                  <td className="border border-slate-300 px-2.5 py-2 text-right">
                    {formatRupiah(totalPengeluaran)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="pt-8 grid grid-cols-2 gap-12 text-center text-[11px]">
            <div>
              <div>Mengetahui,</div>
              <div className="font-bold mt-0.5">Pimpinan Pondok</div>
              <div className="h-14" />
              <div className="border-t border-slate-400 mx-8 pt-1">( ______________________ )</div>
            </div>
            <div>
              <div>Dicatat oleh,</div>
              <div className="font-bold mt-0.5">Bendahara Pondok</div>
              <div className="h-14" />
              <div className="border-t border-slate-400 mx-8 pt-1">( ______________________ )</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

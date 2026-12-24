'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Plus,
  AlertCircle,
  BarChart3,
  Upload,
  Trash2,
  Receipt,
} from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatDateID, formatRibuan, formatRupiah, parseRibuan } from '@/lib/format';

export default function TambahPengeluaranPage() {
  const router = useRouter();
  const { db, loading, busy, runAction } = usePondok();
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [kategori, setKategori] = useState('Operasional Pondok');
  const [keterangan, setKeterangan] = useState('');
  const [nominal, setNominal] = useState('');
  const [buktiNotaUrl, setBuktiNotaUrl] = useState('');
  const [errMsg, setErrMsg] = useState<string | null>(null);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat form pengeluaran...</div>;
  }

  const handleNotaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setErrMsg('Ukuran foto bukti nota maksimal 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setBuktiNotaUrl(reader.result as string);
      setErrMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    const nom = Number(nominal || 0);
    if (!keterangan.trim()) {
      setErrMsg('Keterangan pengeluaran wajib diisi.');
      return;
    }
    if (nom <= 0) {
      setErrMsg('Nominal pengeluaran harus lebih dari Rp 0.');
      return;
    }
    if (!buktiNotaUrl) {
      setErrMsg('Bukti nota / struk wajib diupload agar pengeluaran valid.');
      return;
    }
    const res = await runAction('addPengeluaran', {
      tanggal,
      kategori,
      keterangan: keterangan.trim(),
      nominal: nom,
      buktiNotaUrl,
    });
    if (!res.ok) {
      setErrMsg(res.error || 'Gagal mencatat pengeluaran.');
      return;
    }
    router.push('/laporan');
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Input Pengeluaran Pondok</h1>
          <p className="text-sm text-slate-500">
            Catat pengeluaran operasional pondok beserta bukti nota/struk resmi untuk rekap Report Keuangan
          </p>
        </div>
        <Link
          href="/laporan"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Report
        </Link>
      </div>

      {errMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Upload Bukti Nota */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Bukti Nota / Struk *</h2>
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-bold">
                Wajib
              </span>
            </div>

            <div className="flex flex-col items-center gap-4 p-5 rounded-2xl bg-slate-50 border border-dashed border-slate-200">
              {buktiNotaUrl ? (
                <div className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={buktiNotaUrl}
                    alt="Preview bukti nota"
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-full aspect-[4/3] rounded-xl bg-white border border-slate-200/80 flex flex-col items-center justify-center gap-2 text-slate-400">
                  <Receipt className="w-8 h-8 text-slate-300" />
                  <span className="text-xs font-medium">Belum ada foto nota</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{buktiNotaUrl ? 'Ganti Nota' : 'Upload Bukti Nota'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleNotaChange}
                    className="hidden"
                  />
                </label>
                {buktiNotaUrl && (
                  <button
                    type="button"
                    onClick={() => setBuktiNotaUrl('')}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-400 text-center">
                Format JPG/PNG, maksimal 2 MB. Nota tersimpan sebagai bukti validasi laporan.
              </p>
            </div>
          </div>

          {/* Live Summary */}
          <div className="bg-gradient-to-br from-slate-900 to-rose-950 text-white rounded-2xl p-5 space-y-2 shadow-xs">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-rose-200">
              Ringkasan Pengeluaran
            </div>
            <div className="text-sm font-bold truncate">
              {keterangan || 'Keterangan belum diisi'}
            </div>
            <div className="text-xs text-slate-300">
              {kategori} · {formatDateID(tanggal)}
            </div>
            <div className="pt-2 border-t border-white/10 text-lg font-bold text-rose-300">
              {formatRupiah(Number(nominal || 0))}
            </div>
          </div>
        </div>

        {/* Right Column: Form Details */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <BarChart3 className="w-4 h-4 text-rose-600" />
            <h2 className="text-sm font-bold text-slate-900">Detail Pengeluaran Pondok</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Tanggal *</label>
              <input
                type="date"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Kategori *
              </label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="Operasional Pondok">Operasional Pondok</option>
                <option value="Konsumsi & Dapur">Konsumsi &amp; Dapur</option>
                <option value="Listrik & Air">Listrik &amp; Air</option>
                <option value="Gaji / Honor">Gaji / Honor</option>
                <option value="Perawatan Gedung">Perawatan Gedung</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Keterangan Pengeluaran *
            </label>
            <input
              type="text"
              required
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Contoh: Pembelian beras dapur pondok 50 kg"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Nominal Pengeluaran (Rp) *
            </label>
            <input
              type="text"
              inputMode="numeric"
              required
              value={nominal ? formatRibuan(nominal) : ''}
              onChange={(e) => setNominal(parseRibuan(e.target.value))}
              placeholder="250.000"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
            <Link
              href="/laporan"
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {busy ? 'Menyimpan...' : 'Simpan Pengeluaran & Bukti Nota'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

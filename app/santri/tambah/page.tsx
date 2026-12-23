'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Users, CheckCircle2, AlertCircle, IdCard } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatRibuan, parseRibuan } from '@/lib/format';

export default function TambahSantriPage() {
  const { db, loading, busy, runAction } = usePondok();
  const [nama, setNama] = useState('');
  const [nis, setNis] = useState('');
  const [kelas, setKelas] = useState('VII A');
  const [asrama, setAsrama] = useState('Asrama Putra Al-Farabi');
  const [kamar, setKamar] = useState('Kamar 01');
  const [namaWali, setNamaWali] = useState('');
  const [noWaWali, setNoWaWali] = useState('');
  const [saldoAwal, setSaldoAwal] = useState('50000');
  const [limitHarian, setLimitHarian] = useState('25000');
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
    createdId?: string;
  } | null>(null);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat form tambah santri...</div>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await runAction<{ created?: { id: string; barcode: string } }>('addSantri', {
      nama,
      nis,
      kelas,
      asrama,
      kamar,
      namaWali,
      noWaWali,
      saldo: Number(saldoAwal || 0),
      limitHarian: Number(limitHarian || 25000),
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Gagal menambah santri' });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Santri "${nama}" berhasil didaftarkan! Barcode & tagihan syahriah bulan berjalan dibuat otomatis.`,
      createdId: res.data?.created?.id,
    });
    setNama('');
    setNis('');
    setNamaWali('');
    setNoWaWali('');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tambah Santri Baru</h1>
          <p className="text-sm text-slate-500">
            Daftarkan santri baru — barcode kartu dan tagihan syahriah otomatis dibuat
          </p>
        </div>
        <Link
          href="/santri"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 shrink-0"
        >
          <Users className="w-4 h-4 text-blue-600" />
          Lihat List Santri
        </Link>
      </div>

      {feedback && (
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-xl text-xs font-medium ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          {feedback.createdId && (
            <Link
              href={`/santri/kartu?id=${feedback.createdId}`}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-700 font-semibold hover:bg-emerald-100 shrink-0"
            >
              <IdCard className="w-3.5 h-3.5" />
              Cetak Kartu
            </Link>
          )}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4"
      >
        <h2 className="text-base font-bold text-slate-900">Biodata &amp; Pengaturan Kartu Santri</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Nama Lengkap Santri *
            </label>
            <input
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Ahmad Zaki"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">NIS *</label>
            <input
              type="text"
              required
              value={nis}
              onChange={(e) => setNis(e.target.value)}
              placeholder="2026004"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Kelas</label>
            <input
              type="text"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Asrama</label>
            <input
              type="text"
              value={asrama}
              onChange={(e) => setAsrama(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Kamar</label>
            <input
              type="text"
              value={kamar}
              onChange={(e) => setKamar(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Nama Wali</label>
            <input
              type="text"
              value={namaWali}
              onChange={(e) => setNamaWali(e.target.value)}
              placeholder="Bpk. Abdullah"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              No. WA Wali
            </label>
            <input
              type="text"
              value={noWaWali}
              onChange={(e) => setNoWaWali(e.target.value)}
              placeholder="628123456789"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Saldo Awal (Rp)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={saldoAwal ? formatRibuan(saldoAwal) : '0'}
              onChange={(e) => setSaldoAwal(parseRibuan(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Limit Jajan Harian (Rp)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={limitHarian ? formatRibuan(limitHarian) : '0'}
              onChange={(e) => setLimitHarian(parseRibuan(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <Link
            href="/santri"
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            Simpan Santri &amp; Generate Barcode
          </button>
        </div>
      </form>
    </div>
  );
}

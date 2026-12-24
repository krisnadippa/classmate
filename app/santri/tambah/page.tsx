'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Users,
  CheckCircle2,
  AlertCircle,
  IdCard,
  Upload,
  Trash2,
  User,
  Wallet,
  Building2,
} from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { formatRibuan, formatRupiah, parseRibuan } from '@/lib/format';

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
  const [fotoUrl, setFotoUrl] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
    createdId?: string;
  } | null>(null);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat form tambah santri...</div>;
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setFeedback({ type: 'err', text: 'Ukuran foto maksimal 2 MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFotoUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!nama.trim() || !nis.trim()) {
      setFeedback({ type: 'err', text: 'Nama lengkap dan NIS wajib diisi.' });
      return;
    }
    const res = await runAction<{ created?: { id: string; barcode: string } }>('addSantri', {
      nama: nama.trim(),
      nis: nis.trim(),
      kelas: kelas.trim(),
      asrama: asrama.trim(),
      kamar: kamar.trim(),
      namaWali: namaWali.trim(),
      noWaWali: noWaWali.trim(),
      saldo: Number(saldoAwal || 0),
      limitHarian: Number(limitHarian || 25000),
      fotoUrl,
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
    setFotoUrl('');
  };

  const initials = (nama || 'SN')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6 w-full">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tambah Santri Baru</h1>
          <p className="text-sm text-slate-500">
            Lengkapi biodata, foto profil, dan pengaturan kartu — barcode serta tagihan syahriah otomatis dibuat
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

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Photo Upload & Live Preview */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Foto Profil Santri</h2>

            <div className="flex flex-col items-center gap-4 p-5 rounded-2xl bg-slate-50 border border-dashed border-slate-200">
              <div className="w-28 h-32 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center overflow-hidden shadow-xs">
                {fotoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={fotoUrl}
                    alt="Preview foto santri"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-bold text-blue-600">{initials}</span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{fotoUrl ? 'Ganti Foto' : 'Upload Foto'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
                {fotoUrl && (
                  <button
                    type="button"
                    onClick={() => setFotoUrl('')}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-400 text-center">
                Format JPG/PNG, maksimal 2 MB. Foto akan tampil otomatis di Kartu Barcode &amp; Portal Wali.
              </p>
            </div>
          </div>

          {/* Live Summary Preview */}
          <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-2xl p-5 space-y-3 shadow-xs">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-blue-300">
              Pratinjau Kartu Santri
            </div>
            <div>
              <div className="text-base font-bold truncate">{nama || 'Nama Santri Baru'}</div>
              <div className="text-xs text-blue-200 font-mono mt-0.5">
                NIS: {nis || '2026XXX'} · Kelas {kelas || '-'}
              </div>
              <div className="text-[11px] text-slate-300 mt-1 truncate">
                {asrama} · {kamar}
              </div>
            </div>
            <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-xs">
              <div>
                <div className="text-[10px] text-slate-400">Saldo Awal</div>
                <div className="font-bold text-emerald-400">
                  {formatRupiah(Number(saldoAwal || 0))}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Limit / Hari</div>
                <div className="font-bold text-blue-300">
                  {formatRupiah(Number(limitHarian || 0))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Structured Form Sections */}
        <div className="lg:col-span-8 space-y-5">
          {/* Section 1: Biodata & Penempatan */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Building2 className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">
                1. Identitas &amp; Penempatan Santri
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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
            </div>
          </div>

          {/* Section 2: Wali */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <User className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">
                2. Informasi Orang Tua / Wali
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Nama Wali
                </label>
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
                  No. WhatsApp Wali
                </label>
                <input
                  type="text"
                  value={noWaWali}
                  onChange={(e) => setNoWaWali(e.target.value)}
                  placeholder="628123456789"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Keuangan & Kartu */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Wallet className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">
                3. Pengaturan Saldo &amp; Limit Kartu
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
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
                {busy ? 'Menyimpan...' : 'Simpan Santri & Generate Barcode'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

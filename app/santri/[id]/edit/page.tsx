'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Save,
  AlertCircle,
  Upload,
  Trash2,
  Building2,
  User,
  Wallet,
} from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { formatRibuan, formatRupiah, parseRibuan } from '@/lib/format';
import { SantriStatus } from '@/lib/types';

export default function EditSantriPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { db, loading, busy, runAction } = usePondok();

  const existing = db?.santri.find((s) => s.id === params.id);

  const [nama, setNama] = useState<string | null>(null);
  const [nis, setNis] = useState<string | null>(null);
  const [kelas, setKelas] = useState<string | null>(null);
  const [asrama, setAsrama] = useState<string | null>(null);
  const [kamar, setKamar] = useState<string | null>(null);
  const [namaWali, setNamaWali] = useState<string | null>(null);
  const [noWaWali, setNoWaWali] = useState<string | null>(null);
  const [limitHarian, setLimitHarian] = useState<string | null>(null);
  const [status, setStatus] = useState<SantriStatus | null>(null);
  const [fotoUrl, setFotoUrl] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (loading || !db) {
    return <div className="text-sm text-slate-500">Memuat data santri...</div>;
  }

  if (!existing) {
    return (
      <div className="space-y-4">
        <Link href="/santri" className="text-xs font-semibold text-blue-600 hover:underline">
          &larr; Kembali ke List Santri
        </Link>
        <div className="p-6 rounded-2xl bg-white border border-slate-200 text-sm text-slate-600">
          Data santri tidak ditemukan.
        </div>
      </div>
    );
  }

  const cNama = nama !== null ? nama : existing.nama;
  const cNis = nis !== null ? nis : existing.nis;
  const cKelas = kelas !== null ? kelas : existing.kelas;
  const cAsrama = asrama !== null ? asrama : existing.asrama;
  const cKamar = kamar !== null ? kamar : existing.kamar;
  const cNamaWali = namaWali !== null ? namaWali : existing.namaWali;
  const cNoWaWali = noWaWali !== null ? noWaWali : existing.noWaWali;
  const cLimit = limitHarian !== null ? limitHarian : String(existing.limitHarian);
  const cStatus = status !== null ? status : existing.status;
  const cFoto = fotoUrl !== null ? fotoUrl : existing.fotoUrl;

  const initials = (cNama || 'SN')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setErrMsg('Ukuran foto maksimal 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFotoUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleValidateAndAsk = (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    if (!cNama.trim()) {
      setErrMsg('Nama lengkap santri wajib diisi.');
      return;
    }
    if (!cNis.trim()) {
      setErrMsg('NIS wajib diisi.');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSave = async () => {
    const res = await runAction('updateSantri', {
      santriId: existing.id,
      nama: cNama.trim(),
      nis: cNis.trim(),
      kelas: cKelas.trim(),
      asrama: cAsrama.trim(),
      kamar: cKamar.trim(),
      namaWali: cNamaWali.trim(),
      noWaWali: cNoWaWali.trim(),
      limitHarian: Number(cLimit || 0),
      status: cStatus,
      fotoUrl: cFoto,
    });
    setConfirmOpen(false);
    if (!res.ok) {
      setErrMsg(res.error || 'Gagal menyimpan perubahan santri.');
      return;
    }
    router.push('/santri');
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Edit Data Santri</h1>
          <p className="text-sm text-slate-500">
            Barcode Kartu: <span className="font-mono font-semibold text-blue-600">{existing.barcode}</span>
          </p>
        </div>
        <Link
          href="/santri"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke List Santri
        </Link>
      </div>

      {errMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleValidateAndAsk}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left Column: Photo Upload & Card Info */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Foto Profil Santri</h2>

            <div className="flex flex-col items-center gap-4 p-5 rounded-2xl bg-slate-50 border border-dashed border-slate-200">
              <div className="w-28 h-32 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center overflow-hidden shadow-xs">
                {cFoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cFoto} alt={cNama} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-bold text-blue-600">{initials}</span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{cFoto ? 'Ganti Foto' : 'Upload Foto'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
                {cFoto && (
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
                Format JPG/PNG, maksimal 2 MB.
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-2xl p-5 space-y-3 shadow-xs">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-blue-300">
              Ringkasan Kartu
            </div>
            <div>
              <div className="text-base font-bold truncate">{cNama}</div>
              <div className="text-xs text-blue-200 font-mono mt-0.5">
                NIS: {cNis} · {existing.barcode}
              </div>
              <div className="text-[11px] text-slate-300 mt-1 truncate">
                {cAsrama} · {cKamar} · Kelas {cKelas}
              </div>
            </div>
            <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-xs">
              <div>
                <div className="text-[10px] text-slate-400">Saldo Saat Ini</div>
                <div className="font-bold text-emerald-400">{formatRupiah(existing.saldo)}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Limit / Hari</div>
                <div className="font-bold text-blue-300">
                  {formatRupiah(Number(cLimit || 0))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Structured Form Sections */}
        <div className="lg:col-span-8 space-y-5">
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
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={cNama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">NIS *</label>
                <input
                  type="text"
                  required
                  value={cNis}
                  onChange={(e) => setNis(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Status</label>
                <select
                  value={cStatus}
                  onChange={(e) => setStatus(e.target.value as SantriStatus)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Cuti">Cuti</option>
                  <option value="Boyong">Boyong</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Kelas</label>
                <input
                  type="text"
                  value={cKelas}
                  onChange={(e) => setKelas(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Asrama</label>
                <input
                  type="text"
                  value={cAsrama}
                  onChange={(e) => setAsrama(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Kamar</label>
                <input
                  type="text"
                  value={cKamar}
                  onChange={(e) => setKamar(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <User className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">2. Informasi Orang Tua / Wali</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Nama Wali
                </label>
                <input
                  type="text"
                  value={cNamaWali}
                  onChange={(e) => setNamaWali(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  No. WA Wali
                </label>
                <input
                  type="text"
                  value={cNoWaWali}
                  onChange={(e) => setNoWaWali(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Wallet className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">3. Pengaturan Limit Kartu</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Limit Jajan Harian (Rp)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={cLimit ? formatRibuan(cLimit) : '0'}
                onChange={(e) => setLimitHarian(parseRibuan(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              />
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
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Simpan Perubahan Data Santri?"
        message={`Apakah Anda yakin ingin menyimpan perubahan data untuk santri "${cNama}" (NIS ${cNis})?`}
        confirmLabel="Ya, Simpan"
        busy={busy}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmSave}
      />
    </div>
  );
}

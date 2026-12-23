'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { usePondok } from '@/components/PondokProvider';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { formatRibuan, parseRibuan } from '@/lib/format';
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
    });
    setConfirmOpen(false);
    if (!res.ok) {
      setErrMsg(res.error || 'Gagal menyimpan perubahan santri.');
      return;
    }
    router.push('/santri');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Edit Data Santri</h1>
          <p className="text-sm text-slate-500">
            Barcode Kartu: <span className="font-mono font-semibold">{existing.barcode}</span>
          </p>
        </div>
        <Link
          href="/santri"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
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
        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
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
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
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
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Kamar</label>
            <input
              type="text"
              value={cKamar}
              onChange={(e) => setKamar(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Nama Wali</label>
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
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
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
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            Simpan Perubahan
          </button>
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
